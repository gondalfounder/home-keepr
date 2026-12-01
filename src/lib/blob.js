const { put } = require('@vercel/blob');

async function uploadBufferToBlob(file, folder = 'general') {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    throw new Error('Storage upload token is not configured.');
  }
  if (!file) {
    throw new Error('Please select a file to upload.');
  }

  const safeFolder = String(folder || 'general').replace(/[^a-zA-Z0-9_-]/g, '');
  const safeName = String(file.originalname || 'upload').replace(/[^a-zA-Z0-9._-]/g, '_');
  const pathname = `${safeFolder}/${Date.now()}-${safeName}`;

  const blob = await put(pathname, file.buffer, {
    access: 'public',
    contentType: file.mimetype,
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });

  return { url: blob.url, pathname: blob.pathname };
}

module.exports = { uploadBufferToBlob };
