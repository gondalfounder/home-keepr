const express = require('express');
const prisma = require('../lib/prisma');
const { fetchBlobAsset, hasUsableBlobToken } = require('../lib/blob');
const { isAdminEmail } = require('../lib/auth');

const router = express.Router();

// Serve Private Vercel Blob Assets (Pro Photos, Avatars, Society Logos, Admin-only Pro Docs)
router.get('/blob', async (req, res) => {
  try {
    const blobPath = String(req.query.path || '').trim();
    if (!blobPath || blobPath.includes('..') || blobPath.startsWith('/')) {
      return res.status(400).json({ error: 'Invalid asset path.' });
    }

    if (blobPath.startsWith('pro-docs/')) {
      const allowed =
        req.user &&
        (req.user.role === 'ADMIN' || req.user.role === 'DISPATCHER' || isAdminEmail(req.user.email));
      if (!allowed) {
        return res.status(403).json({ error: 'Admin access required to view verification documents.' });
      }
    }

    const asset = await fetchBlobAsset(blobPath);
    if (!asset) {
      return res.status(404).json({ error: 'File not found.' });
    }

    res.setHeader('Content-Type', asset.contentType);
    res.setHeader('Cache-Control', blobPath.startsWith('pro-docs/') ? 'private, max-age=300' : 'public, max-age=3600');
    res.send(asset.buffer);
  } catch (err) {
    console.error('GET /api/blob error:', err);
    res.status(500).json({ error: 'Failed to load file.' });
  }
});

// Health check (verifies Neon DB + Blob env)
router.get('/health', async (req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      ok: true,
      db: 'connected',
      blobConfigured: hasUsableBlobToken() || Boolean(process.env.BLOB1_READ_WRITE_TOKEN || process.env.BLOB_READ_WRITE_TOKEN),
      googleAuthConfigured: Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET),
    });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Catalog (Services, PKR Duration Plans, Lahore Societies, Public Coupons)
router.get('/catalog', async (req, res) => {
  try {
    const [services, durationPlans, societies, coupons] = await Promise.all([
      prisma.service.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
      prisma.durationPlan.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } }),
      prisma.society.findMany({ orderBy: { sortOrder: 'asc' } }),
      prisma.coupon.findMany({
        where: {
          isActive: true,
          OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
        },
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    res.json({ services, durationPlans, societies, coupons });
  } catch (err) {
    console.error('GET /api/catalog error:', err);
    res.status(500).json({ error: 'Failed to load catalog.' });
  }
});

// Featured Reviews for Homepage Slider
router.get('/reviews/featured', async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { isApproved: true, isFeatured: true },
      orderBy: { createdAt: 'desc' },
      take: 16,
    });
    res.json({ reviews });
  } catch (err) {
    console.error('GET /api/reviews/featured error:', err);
    res.status(500).json({ error: 'Failed to load reviews.' });
  }
});

// Validate Promo Coupon
router.post('/coupons/validate', async (req, res) => {
  try {
    const code = String(req.body.code || '').trim().toUpperCase();
    const subtotalPkr = Number(req.body.subtotalPkr || 0);

    if (!code) {
      return res.status(400).json({ error: 'Please enter a coupon code.' });
    }

    const coupon = await prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.isActive) {
      return res.status(404).json({ error: 'Invalid or inactive coupon code.' });
    }
    if (coupon.expiresAt && coupon.expiresAt < new Date()) {
      return res.status(400).json({ error: 'This coupon has expired.' });
    }
    if (subtotalPkr < coupon.minOrderPkr) {
      return res.status(400).json({ error: `Minimum order of Rs. ${coupon.minOrderPkr} required for ${code}.` });
    }

    let discountPkr = 0;
    if (coupon.discountType === 'PERCENT') {
      discountPkr = Math.round((subtotalPkr * coupon.value) / 100);
      if (coupon.maxDiscountPkr) {
        discountPkr = Math.min(discountPkr, coupon.maxDiscountPkr);
      }
    } else {
      discountPkr = coupon.value;
    }
    discountPkr = Math.min(discountPkr, subtotalPkr);

    res.json({
      valid: true,
      coupon: {
        code: coupon.code,
        title: coupon.title,
        discountType: coupon.discountType,
        value: coupon.value,
      },
      discountPkr,
    });
  } catch (err) {
    console.error('POST /api/coupons/validate error:', err);
    res.status(500).json({ error: 'Failed to validate coupon.' });
  }
});

// Save Locality Waitlist Request
router.post('/locality-request', async (req, res) => {
  try {
    const { city, areaName, societyName, customerName, phone, email } = req.body;
    if (!areaName || !phone) {
      return res.status(400).json({ error: 'Please provide your area/society name and phone number.' });
    }

    const entry = await prisma.localityRequest.create({
      data: {
        city: city || 'Lahore',
        areaName: String(areaName).trim(),
        societyName: societyName ? String(societyName).trim() : null,
        customerName: customerName ? String(customerName).trim() : null,
        phone: String(phone).trim(),
        email: email ? String(email).trim().toLowerCase() : null,
      },
    });

    res.json({
      success: true,
      message: `Thank you! We logged your request for ${entry.areaName}. We will notify you as soon as Home Keepr launches there.`,
      request: entry,
    });
  } catch (err) {
    console.error('POST /api/locality-request error:', err);
    res.status(500).json({ error: 'Failed to submit locality request.' });
  }
});

module.exports = router;
