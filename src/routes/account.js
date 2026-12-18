const express = require('express');
const multer = require('multer');
const prisma = require('../lib/prisma');
const { requireAuth, requireCustomerOnly } = require('../middleware/auth');
const { isAdminEmail } = require('../lib/auth');
const { uploadBufferToBlob } = require('../lib/blob');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.use(requireAuth);

// Custom profile picture uploads are disabled for customer accounts (use Male/Female sticker avatars)
router.post('/avatar', upload.single('file'), async (req, res) => {
  try {
    const isAdmin =
      req.user.role === 'ADMIN' ||
      req.user.role === 'DISPATCHER' ||
      isAdminEmail(req.user.email);
    if (!isAdmin) {
      return res.status(403).json({
        error: 'Custom profile photos are disabled. Please select your Male or Female sticker avatar.',
      });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'Please select an image file.' });
    }
    const blob = await uploadBufferToBlob(req.file, 'avatars');
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: { avatarUrl: blob.url },
      select: { id: true, email: true, name: true, avatarUrl: true, phone: true, role: true },
    });
    res.json({ success: true, url: blob.url, user: updated });
  } catch (err) {
    console.error('POST /api/account/avatar error:', err);
    res.status(500).json({ error: 'Avatar upload failed: ' + err.message });
  }
});

// List Current User Reviews
router.get('/reviews', requireCustomerOnly, async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { userId: req.user.id },
      include: { booking: { select: { orderCode: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ reviews });
  } catch (err) {
    console.error('GET /api/account/reviews error:', err);
    res.status(500).json({ error: 'Failed to load reviews.' });
  }
});

// List Saved Addresses
router.get('/addresses', requireCustomerOnly, async (req, res) => {
  try {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user.id },
      include: { society: true },
      orderBy: [{ isDefault: 'desc' }, { createdAt: 'desc' }],
    });
    res.json({ addresses });
  } catch (err) {
    console.error('GET /api/account/addresses error:', err);
    res.status(500).json({ error: 'Failed to load addresses.' });
  }
});

// Add New Saved Address
router.post('/addresses', requireCustomerOnly, async (req, res) => {
  try {
    const { label = 'Home', societyId, houseStreet, landmark, isDefault = false } = req.body;
    if (!societyId || !houseStreet) {
      return res.status(400).json({ error: 'Please select a society and enter house/street details.' });
    }

    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: req.user.id },
        data: { isDefault: false },
      });
    }

    const created = await prisma.address.create({
      data: {
        userId: req.user.id,
        label: String(label).trim() || 'Home',
        societyId: String(societyId),
        houseStreet: String(houseStreet).trim(),
        landmark: landmark ? String(landmark).trim() : null,
        isDefault: Boolean(isDefault),
      },
      include: { society: true },
    });

    res.status(201).json({ success: true, address: created });
  } catch (err) {
    console.error('POST /api/account/addresses error:', err);
    res.status(500).json({ error: 'Failed to save address.' });
  }
});

// Delete Saved Address
router.delete('/addresses/:id', requireCustomerOnly, async (req, res) => {
  try {
    const existing = await prisma.address.findUnique({ where: { id: req.params.id } });
    if (!existing || existing.userId !== req.user.id) {
      return res.status(404).json({ error: 'Address not found.' });
    }
    await prisma.address.delete({ where: { id: existing.id } });
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/account/addresses/:id error:', err);
    res.status(500).json({ error: 'Failed to delete address.' });
  }
});

module.exports = router;
