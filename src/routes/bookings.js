const express = require('express');
const prisma = require('../lib/prisma');
const { requireAuth, requireCustomerOnly, isAdminUser } = require('../middleware/auth');

const router = express.Router();

function generateOrderCode() {
  return 'HK-' + Math.floor(100000 + Math.random() * 900000);
}

function generateSafetyPin() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function countRecurringVisits(startDate, endDate, daysOfWeek) {
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) return 1;

  const dayNames = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
  const activeSet = new Set(
    Array.isArray(daysOfWeek) && daysOfWeek.length > 0
      ? daysOfWeek.map((d) => String(d).toUpperCase())
      : dayNames
  );

  let visits = 0;
  const cursor = new Date(start);
  let safety = 0;
  while (cursor <= end && safety < 180) {
    if (activeSet.has(dayNames[cursor.getDay()])) {
      visits++;
    }
    cursor.setDate(cursor.getDate() + 1);
    safety++;
  }
  return Math.max(1, visits);
}

// 1. Create Booking (Instant / Scheduled / Recurring) — COD
router.post('/bookings', async (req, res) => {
  try {
    if (req.user && isAdminUser(req.user)) {
      return res.status(403).json({
        error: 'Admin accounts cannot place customer bookings. Please sign out first to book as a customer.',
      });
    }
    const {
      durationCode = '1h',
      tasks = [],
      mode = 'INSTANT',
      scheduledFor,
      societyId,
      societySlug,
      addressSnapshot,
      customerName,
      customerPhone,
      couponCode,
      notes,
      recurring,
    } = req.body;

    const cleanName = String(customerName || req.user?.name || '').trim();
    const cleanPhone = String(customerPhone || req.user?.phone || '').trim();
    const cleanAddress = String(addressSnapshot || '').trim();

    if (!cleanName || cleanPhone.length < 10 || !cleanAddress) {
      return res.status(400).json({
        error: 'Please provide your name, valid phone number, and house/street address.',
      });
    }

    const plan = await prisma.durationPlan.findUnique({ where: { code: String(durationCode) } });
    if (!plan || !plan.isActive) {
      return res.status(400).json({ error: 'Selected duration plan is unavailable.' });
    }

    // Resolve Society
    let society = null;
    if (societyId) {
      society = await prisma.society.findUnique({ where: { id: String(societyId) } });
    } else if (societySlug) {
      society = await prisma.society.findUnique({ where: { slug: String(societySlug) } });
    }
    if (!society) {
      society = await prisma.society.findFirst({ where: { isLive: true }, orderBy: { sortOrder: 'asc' } });
    }
    if (!society) {
      return res.status(400).json({ error: 'Please select a Lahore society.' });
    }

    const normalizedMode = ['INSTANT', 'SCHEDULED', 'RECURRING'].includes(String(mode).toUpperCase())
      ? String(mode).toUpperCase()
      : 'INSTANT';

    // Recurring calculation
    let totalVisits = 1;
    let recStartDate = new Date();
    let recEndDate = new Date();
    let recDays = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    let recStartTime = '10:30';

    if (normalizedMode === 'RECURRING' && recurring) {
      recStartDate = recurring.startDate ? new Date(recurring.startDate) : new Date();
      recEndDate = recurring.endDate
        ? new Date(recurring.endDate)
        : new Date(recStartDate.getTime() + 29 * 24 * 60 * 60 * 1000);
      recDays = Array.isArray(recurring.daysOfWeek) && recurring.daysOfWeek.length > 0
        ? recurring.daysOfWeek
        : recDays;
      recStartTime = String(recurring.startTime || '10:30');
      totalVisits = countRecurringVisits(recStartDate, recEndDate, recDays);
    }

    const subtotalPkr = plan.pricePkr * totalVisits;

    // Validate Coupon if provided
    let discountPkr = 0;
    let appliedCouponCode = null;
    if (couponCode) {
      const codeUpper = String(couponCode).trim().toUpperCase();
      const coupon = await prisma.coupon.findUnique({ where: { code: codeUpper } });
      if (coupon && coupon.isActive && (!coupon.expiresAt || coupon.expiresAt > new Date()) && subtotalPkr >= coupon.minOrderPkr) {
        if (coupon.discountType === 'PERCENT') {
          discountPkr = Math.round((subtotalPkr * coupon.value) / 100);
          if (coupon.maxDiscountPkr) discountPkr = Math.min(discountPkr, coupon.maxDiscountPkr);
        } else {
          discountPkr = coupon.value;
        }
        discountPkr = Math.min(discountPkr, subtotalPkr);
        appliedCouponCode = coupon.code;
      }
    }

    const totalPkr = Math.max(0, subtotalPkr - discountPkr);

    // Match tasks with Services table & enforce duration time budget
    const requestedTaskNames = Array.isArray(tasks) && tasks.length > 0 ? tasks.map(String) : ['Hourly bookings'];
    const dbServices = await prisma.service.findMany({
      where: { name: { in: requestedTaskNames } },
    });
    const serviceByName = new Map(dbServices.map((s) => [s.name, s]));
    const totalEstimatedMins = requestedTaskNames.reduce((sum, tName) => {
      const svc = serviceByName.get(tName);
      return sum + (svc ? Number(svc.estimatedMinutes || 0) : 0);
    }, 0);
    if (totalEstimatedMins > plan.minutes) {
      return res.status(400).json({
        error: `Selected tasks (~${totalEstimatedMins} mins) exceed the ${plan.minutes}-minute slot budget. Choose a longer duration or fewer chores.`,
      });
    }

    // Auto-match nearest available Verified Pro (first in society, fallback across Lahore)
    let matchedPro = await prisma.professional.findFirst({
      where: { societyId: society.id, verificationStatus: 'VERIFIED', availability: 'ONLINE' },
      orderBy: { ratingAvg: 'desc' },
    });
    if (!matchedPro) {
      matchedPro = await prisma.professional.findFirst({
        where: { verificationStatus: 'VERIFIED', availability: 'ONLINE' },
        orderBy: { ratingAvg: 'desc' },
      });
    }

    const orderCode = generateOrderCode();
    const safetyPin = generateSafetyPin();

    if (req.user && !req.user.phone) {
      await prisma.user.update({
        where: { id: req.user.id },
        data: { phone: cleanPhone },
      });
    }

    const created = await prisma.booking.create({
      data: {
        orderCode,
        userId: req.user ? req.user.id : null,
        societyId: society.id,
        addressSnapshot: `${cleanAddress}, ${society.name}, Lahore`,
        customerName: cleanName,
        customerPhone: cleanPhone,
        proId: matchedPro ? matchedPro.id : null,
        mode: normalizedMode,
        durationCode: plan.code,
        durationMinutes: plan.minutes,
        scheduledFor: scheduledFor ? new Date(scheduledFor) : null,
        status: matchedPro ? 'ASSIGNED' : 'PENDING',
        safetyPin,
        subtotalPkr,
        discountPkr,
        platformFeePkr: 0,
        totalPkr,
        couponCode: appliedCouponCode,
        notes: notes ? String(notes).trim() : null,
        tasks: {
          create: requestedTaskNames.map((tName) => ({
            serviceId: serviceByName.get(tName)?.id || null,
            serviceName: tName,
          })),
        },
        payment: {
          create: {
            provider: 'COD',
            amountPkr: totalPkr,
            status: 'PENDING',
          },
        },
        ...(normalizedMode === 'RECURRING' && req.user
          ? {
              recurringPlan: {
                create: {
                  userId: req.user.id,
                  daysOfWeek: recDays,
                  startTime: recStartTime,
                  startDate: recStartDate,
                  endDate: recEndDate,
                  totalVisits,
                  planStatus: 'ACTIVE',
                },
              },
            }
          : {}),
      },
      include: {
        society: true,
        pro: true,
        tasks: true,
        payment: true,
        recurringPlan: true,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Booking confirmed! Cash on Delivery.',
      booking: created,
    });
  } catch (err) {
    console.error('POST /api/bookings error:', err);
    res.status(500).json({ error: 'Unable to create booking. Please try again.' });
  }
});

// 2. Get Current User Bookings (Customer only)
router.get('/bookings/my', requireCustomerOnly, async (req, res) => {
  try {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.user.id },
      include: {
        society: true,
        pro: true,
        tasks: true,
        payment: true,
        recurringPlan: true,
        review: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ bookings });
  } catch (err) {
    console.error('GET /api/bookings/my error:', err);
    res.status(500).json({ error: 'Failed to load your bookings.' });
  }
});

// 3. Live Order Status Tracking (Polled every 5s)
router.get('/bookings/:orderCode', async (req, res) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { orderCode: String(req.params.orderCode).toUpperCase() },
      include: {
        society: true,
        pro: {
          select: {
            id: true,
            fullName: true,
            ratingAvg: true,
            jobsCompleted: true,
            verificationStatus: true,
            photoUrl: true,
            phone: true,
          },
        },
        tasks: true,
        payment: true,
        recurringPlan: true,
      },
    });
    if (!booking) {
      return res.status(404).json({ error: 'Booking not found.' });
    }
    res.json({ booking });
  } catch (err) {
    console.error('GET /api/bookings/:orderCode error:', err);
    res.status(500).json({ error: 'Failed to load booking status.' });
  }
});

// 4. Cancel Booking
router.patch('/bookings/:orderCode/cancel', requireCustomerOnly, async (req, res) => {
  try {
    const booking = await prisma.booking.findUnique({
      where: { orderCode: String(req.params.orderCode).toUpperCase() },
    });
    if (!booking || booking.userId !== req.user.id) {
      return res.status(404).json({ error: 'Booking not found.' });
    }
    if (['COMPLETED', 'CANCELLED'].includes(booking.status)) {
      return res.status(400).json({ error: `Cannot cancel a booking that is already ${booking.status}.` });
    }
    const updated = await prisma.booking.update({
      where: { id: booking.id },
      data: { status: 'CANCELLED' },
    });
    res.json({ success: true, booking: updated });
  } catch (err) {
    console.error('PATCH /api/bookings/:orderCode/cancel error:', err);
    res.status(500).json({ error: 'Failed to cancel booking.' });
  }
});

// 5. Manage Recurring Plan (Pause / Resume / Cancel)
router.patch('/recurring/:id', requireCustomerOnly, async (req, res) => {
  try {
    const planStatus = String(req.body.planStatus || '').toUpperCase();
    if (!['ACTIVE', 'PAUSED', 'CANCELLED'].includes(planStatus)) {
      return res.status(400).json({ error: 'Invalid recurring plan status.' });
    }
    const plan = await prisma.recurringPlan.findUnique({ where: { id: req.params.id } });
    if (!plan || plan.userId !== req.user.id) {
      return res.status(404).json({ error: 'Recurring plan not found.' });
    }
    const updated = await prisma.recurringPlan.update({
      where: { id: plan.id },
      data: { planStatus },
    });
    res.json({ success: true, recurringPlan: updated });
  } catch (err) {
    console.error('PATCH /api/recurring/:id error:', err);
    res.status(500).json({ error: 'Failed to update recurring plan.' });
  }
});

// 6. Submit User Review (for a booking or general service experience)
router.post('/reviews', requireCustomerOnly, async (req, res) => {
  try {
    const { bookingId, rating = 5, comment, cityLabel } = req.body;
    const cleanComment = String(comment || '').trim();
    if (cleanComment.length < 5) {
      return res.status(400).json({ error: 'Please write at least 5 characters for your review.' });
    }

    let linkedBooking = null;
    if (bookingId) {
      linkedBooking = await prisma.booking.findUnique({
        where: { id: String(bookingId) },
        include: { review: true, society: true },
      });
      if (!linkedBooking || linkedBooking.userId !== req.user.id) {
        return res.status(404).json({ error: 'Booking not found.' });
      }
      if (linkedBooking.status === 'CANCELLED') {
        return res.status(400).json({ error: 'Cancelled bookings cannot be reviewed.' });
      }
      if (linkedBooking.review) {
        return res.status(400).json({ error: 'You have already submitted a review for this booking.' });
      }
    }

    const stars = Math.min(5, Math.max(1, Number(rating) || 5));
    const resolvedCity = String(cityLabel || linkedBooking?.society?.name || 'Lahore').trim() || 'Lahore';

    const review = await prisma.review.create({
      data: {
        bookingId: linkedBooking ? linkedBooking.id : null,
        userId: req.user.id,
        proId: linkedBooking ? linkedBooking.proId : null,
        authorName: req.user.name,
        cityLabel: resolvedCity,
        rating: stars,
        comment: cleanComment,
        isApproved: false,
        isFeatured: false,
      },
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your review has been submitted for verification.',
      review,
    });
  } catch (err) {
    console.error('POST /api/reviews error:', err);
    res.status(500).json({ error: 'Failed to submit review.' });
  }
});

module.exports = router;
