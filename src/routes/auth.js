const express = require('express');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const {
  createGoogleOAuthClient,
  isAdminEmail,
  signSessionToken,
  setSessionCookie,
  clearSessionCookie,
  sanitizeReturnTo,
} = require('../lib/auth');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// 1. Initiate Google OAuth 2.0 Login (for both Customers & Admins)
router.get('/google', (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
    return res.status(500).json({ error: 'Google OAuth credentials are not configured.' });
  }

  const returnTo = sanitizeReturnTo(req.query.returnTo || '/');
  const state = jwt.sign(
    { returnTo },
    process.env.SESSION_SECRET || 'home-keepr-dev-fallback-secret-change-in-prod',
    { expiresIn: '10m' }
  );

  const client = createGoogleOAuthClient(req);
  const authUrl = client.generateAuthUrl({
    access_type: 'online',
    scope: ['openid', 'email', 'profile'],
    prompt: 'select_account',
    state,
  });

  res.redirect(authUrl);
});

// 2. Google OAuth Callback
router.get('/google/callback', async (req, res) => {
  try {
    const { code, state, error } = req.query;
    if (error || !code) {
      return res.redirect('/?authError=cancelled');
    }

    let returnTo = '/';
    if (state) {
      try {
        const parsed = jwt.verify(
          String(state),
          process.env.SESSION_SECRET || 'home-keepr-dev-fallback-secret-change-in-prod'
        );
        returnTo = sanitizeReturnTo(parsed.returnTo);
      } catch {
        returnTo = '/';
      }
    }

    const client = createGoogleOAuthClient(req);
    const { tokens } = await client.getToken(String(code));
    if (!tokens.id_token) {
      return res.redirect('/?authError=missing_token');
    }

    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const payload = ticket.getPayload();
    if (!payload || !payload.email) {
      return res.redirect('/?authError=no_email');
    }

    const email = payload.email.toLowerCase();
    const shouldBeAdmin = isAdminEmail(email);

    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          googleId: payload.sub,
          email,
          name: payload.name || email.split('@')[0],
          avatarUrl: payload.picture || null,
          role: shouldBeAdmin ? 'ADMIN' : 'CUSTOMER',
        },
      });
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: user.googleId || payload.sub,
          name: user.name || payload.name,
          avatarUrl: user.avatarUrl || payload.picture,
          role: shouldBeAdmin ? 'ADMIN' : user.role,
        },
      });
    }

    const sessionJwt = signSessionToken(user);
    setSessionCookie(req, res, sessionJwt);

    res.redirect(returnTo);
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    res.redirect('/?authError=oauth_failed');
  }
});

// 3. Get Current Logged-In User
router.get('/me', (req, res) => {
  if (!req.user) {
    return res.json({ authenticated: false, user: null, isAdmin: false });
  }
  const isAdmin =
    req.user.role === 'ADMIN' ||
    req.user.role === 'DISPATCHER' ||
    isAdminEmail(req.user.email);

  res.json({
    authenticated: true,
    user: req.user,
    isAdmin,
  });
});

// 4. Update User / Admin Profile (Name, Phone, Avatar URL)
router.patch('/profile', requireAuth, async (req, res) => {
  try {
    const data = {};
    if (req.body.name !== undefined) {
      const cleanName = String(req.body.name).trim();
      if (cleanName.length < 2 || cleanName.length > 80) {
        return res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
      }
      data.name = cleanName;
    }
    if (req.body.phone !== undefined) {
      const cleanPhone = String(req.body.phone || '').trim();
      if (cleanPhone && (cleanPhone.length < 10 || cleanPhone.length > 20)) {
        return res.status(400).json({ error: 'Please enter a valid Pakistani phone number.' });
      }
      data.phone = cleanPhone || null;
    }
    if (req.body.avatarUrl !== undefined) {
      const cleanAvatar = String(req.body.avatarUrl || '').trim();
      data.avatarUrl = cleanAvatar || null;
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({ error: 'No profile fields to update.' });
    }

    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data,
      select: { id: true, email: true, name: true, avatarUrl: true, phone: true, role: true },
    });
    res.json({ success: true, user: updated });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ error: 'Failed to update profile.' });
  }
});

// 4b. Update Phone Number (backwards compatible)
router.patch('/phone', requireAuth, async (req, res) => {
  try {
    const phone = String(req.body.phone || '').trim();
    if (phone.length < 10 || phone.length > 20) {
      return res.status(400).json({ error: 'Please enter a valid Pakistani phone number.' });
    }
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: { phone },
      select: { id: true, email: true, name: true, avatarUrl: true, phone: true, role: true },
    });
    res.json({ success: true, user: updated });
  } catch (err) {
    console.error('Update phone error:', err);
    res.status(500).json({ error: 'Failed to update phone number.' });
  }
});

// 5. Logout
router.post('/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ success: true });
});

module.exports = router;
