const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

const COOKIE_NAME = 'hk_session';

function getSessionSecret() {
  return process.env.SESSION_SECRET || 'home-keepr-dev-fallback-secret-change-in-prod';
}

function getAdminEmails() {
  return String(process.env.ADMIN_EMAILS || '')
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

function isAdminEmail(email) {
  if (!email) return false;
  return getAdminEmails().includes(String(email).trim().toLowerCase());
}

function signSessionToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      role: user.role,
    },
    getSessionSecret(),
    { expiresIn: '30d' }
  );
}

function verifySessionToken(token) {
  if (!token) return null;
  try {
    return jwt.verify(token, getSessionSecret());
  } catch {
    return null;
  }
}

function setSessionCookie(req, res, token) {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV === 'production';

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: Boolean(isHttps),
    maxAge: 30 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

function clearSessionCookie(req, res) {
  const isHttps =
    req.secure ||
    req.headers['x-forwarded-proto'] === 'https' ||
    process.env.NODE_ENV === 'production';

  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: Boolean(isHttps),
    path: '/',
  });
}

function resolveCallbackUrl(req) {
  const host = req.headers['x-forwarded-host'] || req.headers.host;
  if (host) {
    const isLocal = host.startsWith('localhost') || host.startsWith('127.0.0.1');
    const proto = isLocal ? 'http' : req.headers['x-forwarded-proto'] || 'https';
    return `${proto}://${host}/api/auth/google/callback`;
  }
  return process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3000/api/auth/google/callback';
}

function createGoogleOAuthClient(req) {
  const redirectUri = resolveCallbackUrl(req);
  return new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    redirectUri
  );
}

function sanitizeReturnTo(raw) {
  if (typeof raw !== 'string') return '/';
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return '/';
  return trimmed;
}

module.exports = {
  COOKIE_NAME,
  getAdminEmails,
  isAdminEmail,
  signSessionToken,
  verifySessionToken,
  setSessionCookie,
  clearSessionCookie,
  createGoogleOAuthClient,
  sanitizeReturnTo,
};
