const express = require('express');
const prisma = require('../lib/prisma');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(requireAuth);

// List Saved Addresses
router.get('/addresses', async (req, res) => {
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
router.post('/addresses', async (req, res) => {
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
router.delete('/addresses/:id', async (req, res) => {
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
