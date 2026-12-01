const fs = require('fs');
const path = require('path');
const { put } = require('@vercel/blob');

function hasUsableBlobToken() {
  const token = String(process.env.BLOB_READ_WRITE_TOKEN || '').trim();
  return token.length > 20 && token !== '[SENSITIVE]' && token.startsWith('vercel_blob_rw_');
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

  if (!hasUsableBlobToken()) {
    // On Vercel serverless, filesystem is read-only; only fall back to disk in local dev
    if (process.env.VERCEL) {
      throw new Error('Blob storage token is missing or invalid in Vercel environment.');
    }
    return saveLocalFallback(file, safeFolder, safeName);
  }

  const pathname = `${safeFolder}/${Date.now()}-${safeName}`;
  const blob = await put(pathname, file.buffer, {
    access: 'public',
    contentType: file.mimetype,
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });

  return { url: blob.url, pathname: blob.pathname };
}

module.exports = { uploadBufferToBlob };
