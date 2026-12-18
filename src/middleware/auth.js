const prisma = require('../lib/prisma');
const { COOKIE_NAME, verifySessionToken, isAdminEmail } = require('../lib/auth');
const { getUserAuthExtras, resolveStickerAvatar } = require('../lib/authSchema');

async function attachUser(req, res, next) {
  req.user = null;
  try {
    const token = req.cookies && req.cookies[COOKIE_NAME];
    if (!token) return next();

    const payload = verifySessionToken(token);
    if (!payload || !payload.sub) return next();

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
        avatarUrl: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });

    if (user) {
      if (isAdminEmail(user.email) && user.role !== 'ADMIN') {
        await prisma.user.update({
          where: { id: user.id },
          data: { role: 'ADMIN' },
        });
        user.role = 'ADMIN';
      }

      const extras = await getUserAuthExtras(user.id).catch(() => ({
        gender: null,
        passwordHash: null,
        emailVerified: true,
      }));
      user.gender = extras.gender || null;
      user.hasPassword = Boolean(extras.passwordHash);
      user.emailVerified = extras.emailVerified !== false;

      if (user.gender) {
        user.avatarUrl = resolveStickerAvatar(user.gender);
      } else if (user.role === 'CUSTOMER') {
        // Customers only use assigned Male/Female stickers, never custom or Google photos
        user.avatarUrl = null;
      }

      req.user = user;
    }
  } catch (err) {
    console.error('attachUser warning:', err.message);
  }
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required. Please sign in to continue.' });
  }
  next();
}

function isAdminUser(user) {
  if (!user) return false;
  return (
    user.role === 'ADMIN' ||
    user.role === 'DISPATCHER' ||
    isAdminEmail(user.email)
  );
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Please sign in with an authorized Admin account.' });
  }
  if (!isAdminUser(req.user)) {
    return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
  }
  next();
}

function requireCustomerOnly(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required. Please sign in as a customer.' });
  }
  if (isAdminUser(req.user)) {
    return res.status(403).json({
      error: 'Admin accounts cannot be used as a customer account. Please use the Admin Portal (/admin).',
    });
  }
  next();
}

module.exports = {
  attachUser,
  isAdminUser,
  requireAuth,
  requireAdmin,
  requireCustomerOnly,
};
