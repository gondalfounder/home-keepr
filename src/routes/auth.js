const crypto = require('crypto');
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
const {
  normalizeGender,
  resolveStickerAvatar,
  ensureAuthSchema,
  hashPassword,
  verifyPassword,
  hashOtp,
  generateOtpCode,
  getUserAuthExtras,
  setUserAuthExtras,
} = require('../lib/authSchema');
const { sendVerificationCodeEmail } = require('../lib/mailer');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function serializeUser(user, extras = {}) {
  const gender = extras.gender || user.gender || null;
  const sticker = resolveStickerAvatar(gender);
  const avatarUrl = sticker || (user.role === 'CUSTOMER' ? null : user.avatarUrl || null);
  return {
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
    gender,
    avatarUrl,
    hasPassword: extras.hasPassword !== undefined ? extras.hasPassword : Boolean(extras.passwordHash),
    emailVerified: extras.emailVerified !== false,
    createdAt: user.createdAt,
  };
}

function isUserAdmin(user) {
  return Boolean(
    user &&
      (user.role === 'ADMIN' || user.role === 'DISPATCHER' || isAdminEmail(user.email))
  );
}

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
    state,
    prompt: 'select_account',
  });

  res.redirect(authUrl);
});

// 2. Google OAuth 2.0 Callback
router.get('/google/callback', async (req, res) => {
  try {
    await ensureAuthSchema();
    const { code, state, error } = req.query;
    if (error || !code) {
      return res.redirect('/?authError=access_denied');
    }

    let returnTo = '/';
    if (state) {
      try {
        const decoded = jwt.verify(
          String(state),
          process.env.SESSION_SECRET || 'home-keepr-dev-fallback-secret-change-in-prod'
        );
        returnTo = sanitizeReturnTo(decoded.returnTo);
      } catch {
        returnTo = '/';
      }
    }

    const client = createGoogleOAuthClient(req);
    const { tokens } = await client.getToken(String(code));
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
      // Do not import Google profile picture — users select Male/Female sticker after login
      user = await prisma.user.create({
        data: {
          googleId: payload.sub,
          email,
          name: payload.name || email.split('@')[0],
          avatarUrl: null,
          role: shouldBeAdmin ? 'ADMIN' : 'CUSTOMER',
        },
      });
    } else {
      const extras = await getUserAuthExtras(user.id);
      const sticker = resolveStickerAvatar(extras.gender);
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          googleId: user.googleId || payload.sub,
          name: user.name || payload.name,
          avatarUrl: sticker || (user.role === 'CUSTOMER' ? null : user.avatarUrl),
          role: shouldBeAdmin ? 'ADMIN' : user.role,
        },
      });
    }

    const sessionJwt = signSessionToken(user);
    setSessionCookie(req, res, sessionJwt);

    if (isUserAdmin(user) && returnTo === '/account') {
      return res.redirect('/admin');
    }
    res.redirect(returnTo);
  } catch (err) {
    console.error('Google OAuth callback error:', err);
    res.redirect('/?authError=oauth_failed');
  }
});

// 2b. Email + Password Registration Step 1: Send 6-digit verification code to email
router.post('/register/start', async (req, res) => {
  try {
    await ensureAuthSchema();
    const portal = req.body.portal === 'admin' ? 'admin' : 'customer';
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const phone = String(req.body.phone || '').trim();
    const password = String(req.body.password || '');
    const gender = normalizeGender(req.body.gender);

    if (name.length < 2 || name.length > 80) {
      return res.status(400).json({ error: 'Please enter your full name (2–80 characters).' });
    }
    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (phone && (phone.length < 10 || phone.length > 20)) {
      return res.status(400).json({ error: 'Please enter a valid phone number (10–20 digits).' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }
    if (req.body.gender !== undefined && req.body.gender !== '' && !gender) {
      return res.status(400).json({ error: 'Please select Male or Female.' });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      const extras = await getUserAuthExtras(existing.id);
      if (extras.passwordHash) {
        return res.status(409).json({
          error: 'An account with this email already exists. Please sign in with your password.',
        });
      }
      if (portal === 'admin' && !isUserAdmin(existing)) {
        return res.status(403).json({
          error: 'This email is not authorized for Admin access. Ask an existing Admin to add your email first.',
        });
      }
    } else if (portal === 'admin' && !isAdminEmail(email)) {
      return res.status(403).json({
        error: 'This email is not authorized for Admin signup. Ask an existing Admin to add your email in the Admin Team tab.',
      });
    }

    const code = generateOtpCode();
    const codeHash = hashOtp(email, code);
    const passwordHash = hashPassword(password);
    const payloadJson = JSON.stringify({
      name,
      phone: phone || null,
      passwordHash,
      gender: gender || null,
      portal,
    });
    const verificationId = `ver_${crypto.randomBytes(12).toString('hex')}`;
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.$executeRaw`
      DELETE FROM "EmailVerification" WHERE "email" = ${email} AND "purpose" = 'REGISTER'
    `;
    await prisma.$executeRaw`
      INSERT INTO "EmailVerification" ("id", "email", "codeHash", "purpose", "payload", "attempts", "expiresAt")
      VALUES (${verificationId}, ${email}, ${codeHash}, 'REGISTER', ${payloadJson}::jsonb, 0, ${expiresAt})
    `;

    await sendVerificationCodeEmail({
      to: email,
      name,
      code,
      purposeLabel: portal === 'admin' ? 'Verify your Admin account' : 'Verify your Home Keepr account',
    });

    res.json({
      success: true,
      email,
      expiresInSeconds: 600,
      message: `We sent a 6-digit verification code to ${email}.`,
    });
  } catch (err) {
    console.error('POST /api/auth/register/start error:', err);
    if (err.code === 'MAILER_NOT_CONFIGURED') {
      return res.status(503).json({ error: err.message });
    }
    res.status(500).json({ error: 'Could not send verification code: ' + err.message });
  }
});

// 2c. Email + Password Registration Step 2: Verify 6-digit code & create/activate account
router.post('/register/verify', async (req, res) => {
  try {
    await ensureAuthSchema();
    const email = String(req.body.email || '').trim().toLowerCase();
    const code = String(req.body.code || '').replace(/\s+/g, '');

    if (!EMAIL_REGEX.test(email) || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ error: 'Enter your email and the 6-digit verification code.' });
    }

    const rows = await prisma.$queryRaw`
      SELECT "id", "email", "codeHash", "payload", "attempts", "expiresAt"
      FROM "EmailVerification"
      WHERE "email" = ${email} AND "purpose" = 'REGISTER'
      ORDER BY "createdAt" DESC
      LIMIT 1
    `;
    const record = rows[0];
    if (!record) {
      return res.status(400).json({ error: 'No pending verification code found. Please request a new code.' });
    }
    if (new Date(record.expiresAt).getTime() < Date.now()) {
      return res.status(400).json({ error: 'This verification code has expired. Please request a new code.' });
    }
    if (Number(record.attempts) >= 5) {
      return res.status(429).json({ error: 'Too many invalid attempts. Please request a new verification code.' });
    }

    const expectedHash = hashOtp(email, code);
    if (expectedHash !== record.codeHash) {
      await prisma.$executeRaw`
        UPDATE "EmailVerification" SET "attempts" = "attempts" + 1 WHERE "id" = ${record.id}
      `;
      return res.status(400).json({ error: 'Incorrect verification code. Please check your inbox and try again.' });
    }

    const payload = typeof record.payload === 'string' ? JSON.parse(record.payload) : record.payload || {};
    const gender = normalizeGender(payload.gender);
    const sticker = resolveStickerAvatar(gender);
    const shouldBeAdmin = isAdminEmail(email);

    let user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email,
          name: payload.name || email.split('@')[0],
          phone: payload.phone || null,
          avatarUrl: sticker || null,
          role: shouldBeAdmin ? 'ADMIN' : 'CUSTOMER',
        },
      });
    } else {
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          name: payload.name || user.name,
          phone: payload.phone || user.phone,
          ...(sticker ? { avatarUrl: sticker } : {}),
          ...(shouldBeAdmin ? { role: 'ADMIN' } : {}),
        },
      });
    }

    await setUserAuthExtras(user.id, {
      gender: gender || undefined,
      passwordHash: payload.passwordHash,
      emailVerified: true,
      ...(sticker ? { avatarUrl: sticker } : {}),
    });

    await prisma.$executeRaw`DELETE FROM "EmailVerification" WHERE "id" = ${record.id}`;

    const extras = await getUserAuthExtras(user.id);
    const serialized = serializeUser(user, extras);
    const sessionJwt = signSessionToken(user);
    setSessionCookie(req, res, sessionJwt);

    res.status(201).json({
      success: true,
      user: serialized,
      isAdmin: isUserAdmin(user),
    });
  } catch (err) {
    console.error('POST /api/auth/register/verify error:', err);
    res.status(500).json({ error: 'Verification failed: ' + err.message });
  }
});

// 2d. Email + Password Login (both Customers and Admins)
router.post('/login', async (req, res) => {
  try {
    await ensureAuthSchema();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const portal = req.body.portal === 'admin' ? 'admin' : (req.body.portal === 'account' ? 'account' : 'customer');

    if (!EMAIL_REGEX.test(email) || !password) {
      return res.status(400).json({ error: 'Please enter both email and password.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'No account found with that email. Create an account first.' });
    }

    if (isAdminEmail(user.email) && user.role !== 'ADMIN') {
      user.role = 'ADMIN';
      await prisma.user.update({ where: { id: user.id }, data: { role: 'ADMIN' } });
    }

    if (portal === 'admin' && !isUserAdmin(user)) {
      return res.status(403).json({ error: 'This account does not have Admin permissions.' });
    }
    if (portal !== 'admin' && isUserAdmin(user)) {
      return res.status(403).json({
        error: 'This account is an Admin account and cannot be used as a customer user. Please sign in at the Admin Portal (/admin).',
      });
    }

    const extras = await getUserAuthExtras(user.id);
    if (!extras.passwordHash) {
      return res.status(400).json({
        error: 'This account uses Google Sign-In and does not have a password yet. Sign in with Google or use Create Account / Forgot Password to verify email and set a password.',
      });
    }

    if (!verifyPassword(password, extras.passwordHash)) {
      return res.status(401).json({ error: 'Incorrect email or password.' });
    }

    const serialized = serializeUser(user, extras);
    const sessionJwt = signSessionToken(user);
    setSessionCookie(req, res, sessionJwt);

    res.json({
      success: true,
      user: serialized,
      isAdmin: isUserAdmin(user),
    });
  } catch (err) {
    console.error('POST /api/auth/login error:', err);
    res.status(500).json({ error: 'Sign in failed: ' + err.message });
  }
});

// 2e. Password Reset / Set Password via Email Code Step 1
router.post('/forgot/start', async (req, res) => {
  try {
    await ensureAuthSchema();
    const email = String(req.body.email || '').trim().toLowerCase();
    const portal = req.body.portal === 'admin' ? 'admin' : 'customer';

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: 'No account found with that email address.' });
    }
    if (portal === 'admin' && !isUserAdmin(user)) {
      return res.status(403).json({ error: 'This email does not have Admin access.' });
    }
    if (portal !== 'admin' && isUserAdmin(user)) {
      return res.status(403).json({ error: 'This is an Admin account. Please reset your password from the Admin Portal (/admin).' });
    }

    const code = generateOtpCode();
    const codeHash = hashOtp(email, code);
    const verificationId = `rst_${crypto.randomBytes(12).toString('hex')}`;
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.$executeRaw`
      DELETE FROM "EmailVerification" WHERE "email" = ${email} AND "purpose" = 'RESET'
    `;
    await prisma.$executeRaw`
      INSERT INTO "EmailVerification" ("id", "email", "codeHash", "purpose", "payload", "attempts", "expiresAt")
      VALUES (${verificationId}, ${email}, ${codeHash}, 'RESET', '{}'::jsonb, 0, ${expiresAt})
    `;

    await sendVerificationCodeEmail({
      to: email,
      name: user.name,
      code,
      purposeLabel: 'Reset your Home Keepr password',
    });

    res.json({
      success: true,
      email,
      message: `We sent a 6-digit reset code to ${email}.`,
    });
  } catch (err) {
    console.error('POST /api/auth/forgot/start error:', err);
    if (err.code === 'MAILER_NOT_CONFIGURED') {
      return res.status(503).json({ error: err.message });
    }
    res.status(500).json({ error: 'Could not send reset code: ' + err.message });
  }
});

// 2f. Password Reset / Set Password Step 2
router.post('/forgot/verify', async (req, res) => {
  try {
    await ensureAuthSchema();
    const email = String(req.body.email || '').trim().toLowerCase();
    const code = String(req.body.code || '').replace(/\s+/g, '');
    const newPassword = String(req.body.password || '');

    if (!EMAIL_REGEX.test(email) || !/^\d{6}$/.test(code)) {
      return res.status(400).json({ error: 'Enter your email and the 6-digit code.' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'New password must be at least 8 characters.' });
    }

    const rows = await prisma.$queryRaw`
      SELECT "id", "codeHash", "attempts", "expiresAt"
      FROM "EmailVerification"
      WHERE "email" = ${email} AND "purpose" = 'RESET'
      ORDER BY "createdAt" DESC
      LIMIT 1
    `;
    const record = rows[0];
    if (!record) {
      return res.status(400).json({ error: 'No reset code found. Please request a new code.' });
    }
    if (new Date(record.expiresAt).getTime() < Date.now()) {
      return res.status(400).json({ error: 'Reset code expired. Please request a new one.' });
    }
    if (Number(record.attempts) >= 5) {
      return res.status(429).json({ error: 'Too many invalid attempts. Please request a new code.' });
    }
    if (hashOtp(email, code) !== record.codeHash) {
      await prisma.$executeRaw`
        UPDATE "EmailVerification" SET "attempts" = "attempts" + 1 WHERE "id" = ${record.id}
      `;
      return res.status(400).json({ error: 'Incorrect verification code.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(404).json({ error: 'Account not found.' });
    }

    await setUserAuthExtras(user.id, {
      passwordHash: hashPassword(newPassword),
      emailVerified: true,
    });
    await prisma.$executeRaw`DELETE FROM "EmailVerification" WHERE "id" = ${record.id}`;

    const extras = await getUserAuthExtras(user.id);
    const sessionJwt = signSessionToken(user);
    setSessionCookie(req, res, sessionJwt);

    res.json({
      success: true,
      user: serializeUser(user, extras),
      isAdmin: isUserAdmin(user),
    });
  } catch (err) {
    console.error('POST /api/auth/forgot/verify error:', err);
    res.status(500).json({ error: 'Password reset failed: ' + err.message });
  }
});

// 3. Get Current Logged-In User
router.get('/me', async (req, res) => {
  res.set('Cache-Control', 'no-store');
  await ensureAuthSchema().catch(() => {});
  if (!req.user) {
    return res.json({ authenticated: false, user: null, isAdmin: false });
  }
  const isAdmin = isUserAdmin(req.user);

  res.json({
    authenticated: true,
    user: req.user,
    isAdmin,
  });
});

// 4. Update User / Admin Profile (Name, Phone, Gender Sticker)
router.patch('/profile', requireAuth, async (req, res) => {
  try {
    await ensureAuthSchema();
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

    let nextGender;
    if (req.body.gender !== undefined) {
      nextGender = normalizeGender(req.body.gender);
      if (!nextGender) {
        return res.status(400).json({ error: 'Please choose Male or Female.' });
      }
      data.avatarUrl = resolveStickerAvatar(nextGender);
    } else if (req.body.avatarUrl !== undefined && isUserAdmin(req.user)) {
      // Only admins can optionally pass an explicit avatar URL; customers strictly use gender stickers
      const cleanAvatar = String(req.body.avatarUrl || '').trim();
      data.avatarUrl = cleanAvatar || null;
    }

    if (Object.keys(data).length === 0 && !nextGender) {
      return res.status(400).json({ error: 'No profile fields to update.' });
    }

    let updated = await prisma.user.update({
      where: { id: req.user.id },
      data,
      select: { id: true, email: true, name: true, avatarUrl: true, phone: true, role: true, createdAt: true },
    });

    if (nextGender) {
      await setUserAuthExtras(req.user.id, { gender: nextGender });
    }
    const extras = await getUserAuthExtras(req.user.id);
    updated = serializeUser(updated, extras);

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
      select: { id: true, email: true, name: true, avatarUrl: true, phone: true, role: true, createdAt: true },
    });
    const extras = await getUserAuthExtras(req.user.id);
    res.json({ success: true, user: serializeUser(updated, extras) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to save phone number.' });
  }
});

// 5. Logout
router.post('/logout', (req, res) => {
  clearSessionCookie(req, res);
  res.json({ success: true });
});

module.exports = router;
