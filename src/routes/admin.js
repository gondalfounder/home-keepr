const express = require('express');
const multer = require('multer');
const prisma = require('../lib/prisma');
const { requireAdmin } = require('../middleware/auth');
const { uploadBufferToBlob } = require('../lib/blob');

const router = express.Router();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
});

router.use(requireAdmin);

// 1. Dashboard Overview KPIs
router.get('/dashboard', async (req, res) => {
  try {
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const [
      totalBookings,
      todayBookings,
      activeDispatches,
      completedRevenue,
      pendingCodPayments,
      onlinePros,
      totalPros,
      newLocalityRequests,
      pendingReviews,
    ] = await Promise.all([
      prisma.booking.count(),
      prisma.booking.count({ where: { createdAt: { gte: startOfToday } } }),
      prisma.booking.count({
        where: { status: { in: ['PENDING', 'ASSIGNED', 'EN_ROUTE', 'IN_PROGRESS'] } },
      }),
      prisma.payment.aggregate({
        where: { status: 'PAID' },
        _sum: { amountPkr: true },
      }),
      prisma.payment.aggregate({
        where: { provider: 'COD', status: 'PENDING', booking: { status: { not: 'CANCELLED' } } },
        _sum: { amountPkr: true },
        _count: true,
      }),
      prisma.professional.count({ where: { availability: 'ONLINE', verificationStatus: 'VERIFIED' } }),
      prisma.professional.count(),
      prisma.localityRequest.count({ where: { status: 'NEW' } }),
      prisma.review.count({ where: { isApproved: false } }),
    ]);

    res.json({
      kpis: {
        totalBookings,
        todayBookings,
        activeDispatches,
        revenueCollectedPkr: completedRevenue._sum.amountPkr || 0,
        codPendingPkr: pendingCodPayments._sum.amountPkr || 0,
        codPendingCount: pendingCodPayments._count || 0,
        onlinePros,
        totalPros,
        newLocalityRequests,
        pendingReviews,
      },
    });
  } catch (err) {
    console.error('GET /api/admin/dashboard error:', err);
    res.status(500).json({ error: 'Failed to load dashboard metrics.' });
  }
});

// 2. Bookings & Dispatch Management
router.get('/bookings', async (req, res) => {
  try {
    const { status, mode, q } = req.query;
    const where = {};
    if (status && status !== 'ALL') where.status = String(status).toUpperCase();
    if (mode && mode !== 'ALL') where.mode = String(mode).toUpperCase();
    if (q) {
      const term = String(q).trim();
      where.OR = [
        { orderCode: { contains: term, mode: 'insensitive' } },
        { customerName: { contains: term, mode: 'insensitive' } },
        { customerPhone: { contains: term, mode: 'insensitive' } },
        { addressSnapshot: { contains: term, mode: 'insensitive' } },
      ];
    }

    const bookings = await prisma.booking.findMany({
      where,
      include: {
        society: true,
        pro: true,
        tasks: true,
        payment: true,
        recurringPlan: true,
        user: { select: { id: true, email: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });

    res.json({ bookings });
  } catch (err) {
    console.error('GET /api/admin/bookings error:', err);
    res.status(500).json({ error: 'Failed to fetch bookings.' });
  }
});

router.patch('/bookings/:id/status', async (req, res) => {
  try {
    const status = String(req.body.status || '').toUpperCase();
    const validStatuses = ['PENDING', 'ASSIGNED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid booking status.' });
    }

    const existing = await prisma.booking.findUnique({ where: { id: req.params.id } });
    if (!existing) return res.status(404).json({ error: 'Booking not found.' });

    const updated = await prisma.booking.update({
      where: { id: existing.id },
      data: { status },
      include: { pro: true, payment: true, society: true, tasks: true },
    });

    if (status === 'COMPLETED' && existing.status !== 'COMPLETED' && existing.proId) {
      await prisma.professional.update({
        where: { id: existing.proId },
        data: { jobsCompleted: { increment: 1 } },
      });
    }

    res.json({ success: true, booking: updated });
  } catch (err) {
    console.error('PATCH /api/admin/bookings/:id/status error:', err);
    res.status(500).json({ error: 'Failed to update booking status.' });
  }
});

router.patch('/bookings/:id/assign-pro', async (req, res) => {
  try {
    const proId = req.body.proId ? String(req.body.proId) : null;
    const updated = await prisma.booking.update({
      where: { id: req.params.id },
      data: {
        proId,
        status: proId ? 'ASSIGNED' : 'PENDING',
      },
      include: { pro: true, society: true, payment: true, tasks: true },
    });
    res.json({ success: true, booking: updated });
  } catch (err) {
    console.error('PATCH /api/admin/bookings/:id/assign-pro error:', err);
    res.status(500).json({ error: 'Failed to assign professional.' });
  }
});

router.patch('/bookings/:id/collect-cod', async (req, res) => {
  try {
    const payment = await prisma.payment.update({
      where: { bookingId: req.params.id },
      data: {
        status: 'PAID',
        paidAt: new Date(),
        transactionRef: `COD-${Date.now()}`,
      },
    });
    res.json({ success: true, payment });
  } catch (err) {
    console.error('PATCH /api/admin/bookings/:id/collect-cod error:', err);
    res.status(500).json({ error: 'Failed to mark COD collected.' });
  }
});

// 3. Document & Photo Upload (Pro Photos, CNIC, Police Verification, Society Logos)
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    const blob = await uploadBufferToBlob(req.file, req.body.folder || 'professionals');
    res.json({ success: true, url: blob.url, pathname: blob.pathname });
  } catch (err) {
    console.error('POST /api/admin/upload error:', err);
    res.status(500).json({ error: 'Upload failed: ' + err.message });
  }
});

// 4. Professionals CRUD
router.get('/professionals', async (req, res) => {
  try {
    const pros = await prisma.professional.findMany({
      include: { society: true, _count: { select: { bookings: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ professionals: pros });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load professionals.' });
  }
});

router.get('/professionals/:id', async (req, res) => {
  try {
    const pro = await prisma.professional.findUnique({
      where: { id: req.params.id },
      include: {
        society: true,
        _count: { select: { bookings: true, reviews: true } },
        bookings: {
          orderBy: { createdAt: 'desc' },
          take: 10,
          include: { society: true, payment: true },
        },
      },
    });
    if (!pro) return res.status(404).json({ error: 'Professional not found.' });
    res.json({ professional: pro });
  } catch (err) {
    console.error('GET /api/admin/professionals/:id error:', err);
    res.status(500).json({ error: 'Failed to load professional details.' });
  }
});

router.post('/professionals', async (req, res) => {
  try {
    const { fullName, phone, cnicNumber, societyId, photoUrl, cnicDocUrl, policeDocUrl, verificationStatus } = req.body;
    if (!fullName || !phone) {
      return res.status(400).json({ error: 'Full name and phone number are required.' });
    }
    const pro = await prisma.professional.create({
      data: {
        fullName: String(fullName).trim(),
        phone: String(phone).trim(),
        cnicNumber: cnicNumber ? String(cnicNumber).trim() : null,
        societyId: societyId || null,
        photoUrl: photoUrl || '/brand/Character.png',
        cnicDocUrl: cnicDocUrl || null,
        policeDocUrl: policeDocUrl || null,
        verificationStatus: verificationStatus || 'VERIFIED',
        availability: 'ONLINE',
      },
      include: { society: true },
    });
    res.status(201).json({ success: true, professional: pro });
  } catch (err) {
    console.error('POST /api/admin/professionals error:', err);
    res.status(500).json({ error: 'Failed to create professional (phone may already exist).' });
  }
});

router.patch('/professionals/:id', async (req, res) => {
  try {
    const allowed = {};
    ['fullName', 'phone', 'cnicNumber', 'societyId', 'photoUrl', 'cnicDocUrl', 'policeDocUrl', 'verificationStatus', 'availability'].forEach((k) => {
      if (req.body[k] !== undefined) allowed[k] = req.body[k];
    });
    const pro = await prisma.professional.update({
      where: { id: req.params.id },
      data: allowed,
      include: { society: true },
    });
    res.json({ success: true, professional: pro });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update professional.' });
  }
});

// 5. Duration Plans & Services Management
router.get('/plans', async (req, res) => {
  const plans = await prisma.durationPlan.findMany({ orderBy: { sortOrder: 'asc' } });
  res.json({ plans });
});

router.patch('/plans/:id', async (req, res) => {
  try {
    const { originalPricePkr, pricePkr, isActive, label } = req.body;
    const plan = await prisma.durationPlan.update({
      where: { id: req.params.id },
      data: {
        ...(originalPricePkr !== undefined ? { originalPricePkr: Number(originalPricePkr) } : {}),
        ...(pricePkr !== undefined ? { pricePkr: Number(pricePkr) } : {}),
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
        ...(label !== undefined ? { label: String(label) } : {}),
      },
    });
    res.json({ success: true, plan });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update plan.' });
  }
});

router.get('/services', async (req, res) => {
  const services = await prisma.service.findMany({ orderBy: { sortOrder: 'asc' } });
  res.json({ services });
});

router.patch('/services/:id', async (req, res) => {
  try {
    const { isActive, estimatedMinutes, name, category } = req.body;
    const service = await prisma.service.update({
      where: { id: req.params.id },
      data: {
        ...(isActive !== undefined ? { isActive: Boolean(isActive) } : {}),
        ...(estimatedMinutes !== undefined ? { estimatedMinutes: Number(estimatedMinutes) } : {}),
        ...(name !== undefined ? { name: String(name) } : {}),
        ...(category !== undefined ? { category: String(category) } : {}),
      },
    });
    res.json({ success: true, service });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update service.' });
  }
});

// 6. Coupons Management
router.get('/coupons', async (req, res) => {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ coupons });
});

router.post('/coupons', async (req, res) => {
  try {
    const { code, title, discountType = 'FLAT', value, minOrderPkr = 0, maxDiscountPkr } = req.body;
    if (!code || !title || !value) {
      return res.status(400).json({ error: 'Code, title, and value are required.' });
    }
    const coupon = await prisma.coupon.create({
      data: {
        code: String(code).trim().toUpperCase(),
        title: String(title).trim(),
        discountType: discountType === 'PERCENT' ? 'PERCENT' : 'FLAT',
        value: Number(value),
        minOrderPkr: Number(minOrderPkr) || 0,
        maxDiscountPkr: maxDiscountPkr ? Number(maxDiscountPkr) : null,
        isActive: true,
      },
    });
    res.status(201).json({ success: true, coupon });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create coupon.' });
  }
});

router.patch('/coupons/:id', async (req, res) => {
  try {
    const coupon = await prisma.coupon.update({
      where: { id: req.params.id },
      data: { isActive: Boolean(req.body.isActive) },
    });
    res.json({ success: true, coupon });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update coupon.' });
  }
});

// 7. Societies & Locality Requests
router.get('/societies', async (req, res) => {
  const societies = await prisma.society.findMany({ orderBy: { sortOrder: 'asc' } });
  res.json({ societies });
});

router.patch('/societies/:id', async (req, res) => {
  try {
    const society = await prisma.society.update({
      where: { id: req.params.id },
      data: {
        ...(req.body.isLive !== undefined ? { isLive: Boolean(req.body.isLive) } : {}),
        ...(req.body.logoUrl !== undefined ? { logoUrl: req.body.logoUrl } : {}),
      },
    });
    res.json({ success: true, society });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update society.' });
  }
});

router.get('/locality-requests', async (req, res) => {
  const requests = await prisma.localityRequest.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ requests });
});

router.patch('/locality-requests/:id', async (req, res) => {
  try {
    const updated = await prisma.localityRequest.update({
      where: { id: req.params.id },
      data: { status: String(req.body.status || 'CONTACTED') },
    });
    res.json({ success: true, request: updated });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update request.' });
  }
});

// 8. Reviews Moderation
router.get('/reviews', async (req, res) => {
  const reviews = await prisma.review.findMany({
    include: { booking: { select: { orderCode: true } } },
    orderBy: { createdAt: 'desc' },
  });
  res.json({ reviews });
});

router.patch('/reviews/:id', async (req, res) => {
  try {
    const review = await prisma.review.update({
      where: { id: req.params.id },
      data: {
        ...(req.body.isApproved !== undefined ? { isApproved: Boolean(req.body.isApproved) } : {}),
        ...(req.body.isFeatured !== undefined ? { isFeatured: Boolean(req.body.isFeatured) } : {}),
      },
    });
    res.json({ success: true, review });
  } catch (err) {
    res.status(500).json({ error: 'Failed to moderate review.' });
  }
});

// 9. Admin Team & Complete Profile Management
router.get('/admins', async (req, res) => {
  try {
    const admins = await prisma.user.findMany({
      where: { role: { in: ['ADMIN', 'DISPATCHER'] } },
      select: {
        id: true,
        email: true,
        name: true,
        phone: true,
        avatarUrl: true,
        role: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: { createdAt: 'asc' },
    });
    res.json({ admins });
  } catch (err) {
    console.error('GET /api/admin/admins error:', err);
    res.status(500).json({ error: 'Failed to load admin profiles.' });
  }
});

router.post('/admins', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const name = String(req.body.name || '').trim();
    const phone = String(req.body.phone || '').trim() || null;
    const avatarUrl = String(req.body.avatarUrl || '').trim() || null;
    const role = ['ADMIN', 'DISPATCHER'].includes(String(req.body.role || '').toUpperCase())
      ? String(req.body.role).toUpperCase()
      : 'ADMIN';

    if (!email || !email.includes('@') || name.length < 2) {
      return res.status(400).json({ error: 'Valid email and full name are required.' });
    }

    const admin = await prisma.user.upsert({
      where: { email },
      update: { name, phone, ...(avatarUrl ? { avatarUrl } : {}), role },
      create: { email, name, phone, avatarUrl, role },
      select: { id: true, email: true, name: true, phone: true, avatarUrl: true, role: true, createdAt: true },
    });
    res.status(201).json({ success: true, admin });
  } catch (err) {
    console.error('POST /api/admin/admins error:', err);
    res.status(500).json({ error: 'Failed to save admin profile.' });
  }
});

router.patch('/admins/:id', async (req, res) => {
  try {
    const data = {};
    if (req.body.name !== undefined) data.name = String(req.body.name).trim();
    if (req.body.phone !== undefined) data.phone = String(req.body.phone || '').trim() || null;
    if (req.body.email !== undefined) data.email = String(req.body.email).trim().toLowerCase();
    if (req.body.avatarUrl !== undefined) data.avatarUrl = String(req.body.avatarUrl || '').trim() || null;
    if (req.body.role !== undefined && ['ADMIN', 'DISPATCHER', 'CUSTOMER'].includes(String(req.body.role).toUpperCase())) {
      data.role = String(req.body.role).toUpperCase();
    }

    const admin = await prisma.user.update({
      where: { id: req.params.id },
      data,
      select: { id: true, email: true, name: true, phone: true, avatarUrl: true, role: true, createdAt: true },
    });
    res.json({ success: true, admin });
  } catch (err) {
    console.error('PATCH /api/admin/admins/:id error:', err);
    res.status(500).json({ error: 'Failed to update admin details.' });
  }
});

module.exports = router;
