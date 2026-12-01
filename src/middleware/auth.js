const prisma = require('../lib/prisma');
const { COOKIE_NAME, verifySessionToken, isAdminEmail } = require('../lib/auth');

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
      req.user = user;
    }
  } catch (err) {
    console.error('attachUser warning:', err.message);
  }
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Authentication required. Please sign in with Google.' });
  }
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: 'Please sign in with an authorized Google Admin account.' });
  }
  const allowed =
    req.user.role === 'ADMIN' ||
    req.user.role === 'DISPATCHER' ||
    isAdminEmail(req.user.email);

  if (!allowed) {
    return res.status(403).json({ error: 'Access denied. Admin privileges required.' });
  }
  next();
}

module.exports = {
  attachUser,
  requireAuth,
  requireAdmin,
};
