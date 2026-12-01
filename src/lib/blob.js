const fs = require('fs');
const path = require('path');
const { put, get } = require('@vercel/blob');

function getBlobToken() {
  const candidates = [
    process.env.BLOB1_READ_WRITE_TOKEN,
    process.env.BLOB_READ_WRITE_TOKEN,
  ];
  for (const raw of candidates) {
    const token = String(raw || '').trim();
    if (token.length > 20 && token !== '[SENSITIVE]' && token.startsWith('vercel_blob_rw_')) {
      return token;
    }
  }
  return null;
}

function hasUsableBlobToken() {
  return Boolean(getBlobToken());
}

async function saveLocalFallback(file, safeFolder, safeName) {
  const dir = path.join(process.cwd(), 'public', 'uploads', safeFolder);
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${Date.now()}-${safeName}`;
  fs.writeFileSync(path.join(dir, filename), file.buffer);
  return {
    url: `/uploads/${safeFolder}/${filename}`,
    pathname: `uploads/${safeFolder}/${filename}`,
  };
}

async function uploadBufferToBlob(file, folder = 'general') {
  if (!file) {
    throw new Error('Please select a file to upload.');
  }

  const safeFolder = String(folder || 'general').replace(/[^a-zA-Z0-9_-]/g, '') || 'general';
  const safeName = String(file.originalname || 'upload').replace(/[^a-zA-Z0-9._-]/g, '_');

  const token = getBlobToken();
  if (!token) {
    if (process.env.VERCEL) {
      throw new Error('Blob storage token is missing or invalid in Vercel environment.');
    }
    return saveLocalFallback(file, safeFolder, safeName);
  }

  const pathname = `${safeFolder}/${Date.now()}-${safeName}`;

  try {
    const blob = await put(pathname, file.buffer, {
      access: 'public',
      contentType: file.mimetype,
      token,
    });
    return { url: blob.url, pathname: blob.pathname };
  } catch (err) {
    const msg = String(err?.message || '').toLowerCase();
    if (!msg.includes('private')) {
      throw err;
    }
    const blob = await put(pathname, file.buffer, {
      access: 'private',
      contentType: file.mimetype,
      token,
    });
    return {
      url: `/api/blob?path=${encodeURIComponent(blob.pathname)}`,
      pathname: blob.pathname,
    };
  }
}

async function fetchBlobAsset(blobPath) {
  const cleanPath = String(blobPath || '').replace(/^\/+/, '');
  if (!cleanPath || cleanPath.includes('..')) {
    return null;
  }

  const token = getBlobToken();
  if (!token) {
    const diskPath = path.join(process.cwd(), 'public', cleanPath);
    if (!fs.existsSync(diskPath)) return null;
    const buffer = fs.readFileSync(diskPath);
    return { buffer, contentType: 'application/octet-stream' };
  }

  try {
    const result = await get(cleanPath, { access: 'private', token });
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    const buffer = Buffer.from(await new Response(result.stream).arrayBuffer());
    return {
      buffer,
      contentType: result.blob?.contentType || 'application/octet-stream',
    };
  } catch {
    const result = await get(cleanPath, { access: 'public', token }).catch(() => null);
    if (!result || result.statusCode !== 200 || !result.stream) return null;
    const buffer = Buffer.from(await new Response(result.stream).arrayBuffer());
    return {
      buffer,
      contentType: result.blob?.contentType || 'application/octet-stream',
    };
  }
}

module.exports = { getBlobToken, hasUsableBlobToken, uploadBufferToBlob, fetchBlobAsset };
