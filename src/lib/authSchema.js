const crypto = require('crypto');
const prisma = require('./prisma');

const STICKER_BY_GENDER = {
  MALE: '/brand/stickers/male.svg',
  FEMALE: '/brand/stickers/female.svg',
};

let schemaReadyPromise = null;

function normalizeGender(value) {
  const clean = String(value || '').trim().toUpperCase();
  if (clean === 'MALE' || clean === 'FEMALE') return clean;
  return null;
}

function resolveStickerAvatar(gender) {
  const g = normalizeGender(gender);
  return g ? STICKER_BY_GENDER[g] : null;
}

/**
 * Ensures the PostgreSQL database has the gender, passwordHash, emailVerified
 * columns on "User" and the "EmailVerification" table. Safe to run repeatedly.
 */
async function ensureAuthSchema() {
  if (schemaReadyPromise) return schemaReadyPromise;
  schemaReadyPromise = (async () => {
    try {
      await prisma.$executeRawUnsafe(
        `ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "gender" TEXT;`
      );
      await prisma.$executeRawUnsafe(
        `ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "passwordHash" TEXT;`
      );
      await prisma.$executeRawUnsafe(
        `ALTER TABLE "User" ADD COLUMN IF NOT EXISTS "emailVerified" BOOLEAN NOT NULL DEFAULT true;`
      );
      await prisma.$executeRawUnsafe(`
        CREATE TABLE IF NOT EXISTS "EmailVerification" (
          "id" TEXT PRIMARY KEY,
          "email" TEXT NOT NULL,
          "codeHash" TEXT NOT NULL,
          "purpose" TEXT NOT NULL DEFAULT 'REGISTER',
          "payload" JSONB,
          "attempts" INTEGER NOT NULL DEFAULT 0,
          "expiresAt" TIMESTAMPTZ NOT NULL,
          "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `);
      await prisma.$executeRawUnsafe(
        `CREATE INDEX IF NOT EXISTS "EmailVerification_email_idx" ON "EmailVerification" ("email");`
      );
    } catch (err) {
      schemaReadyPromise = null;
      throw err;
    }
  })();
  return schemaReadyPromise;
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `scrypt:${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash || typeof storedHash !== 'string') return false;
  const parts = storedHash.split(':');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, expectedHex] = parts;
  const actualBuf = crypto.scryptSync(String(password), salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

function hashOtp(email, code) {
  const secret = process.env.SESSION_SECRET || 'home-keepr-dev-fallback-secret-change-in-prod';
  return crypto
    .createHmac('sha256', secret)
    .update(`${String(email).toLowerCase()}:${String(code).trim()}`)
    .digest('hex');
}

function generateOtpCode() {
  return String(crypto.randomInt(100000, 999999));
}

async function getUserAuthExtras(userId) {
  await ensureAuthSchema();
  const rows = await prisma.$queryRaw`
    SELECT "gender", "passwordHash", "emailVerified"
    FROM "User"
    WHERE "id" = ${userId}
    LIMIT 1
  `;
  return rows[0] || { gender: null, passwordHash: null, emailVerified: true };
}

async function setUserAuthExtras(userId, { gender, passwordHash, emailVerified, avatarUrl } = {}) {
  await ensureAuthSchema();
  if (gender !== undefined) {
    const cleanGender = normalizeGender(gender);
    const sticker = resolveStickerAvatar(cleanGender);
    await prisma.$executeRaw`
      UPDATE "User"
      SET "gender" = ${cleanGender},
          "avatarUrl" = ${avatarUrl !== undefined ? avatarUrl : sticker},
          "updatedAt" = NOW()
      WHERE "id" = ${userId}
    `;
  } else if (avatarUrl !== undefined) {
    await prisma.$executeRaw`
      UPDATE "User"
      SET "avatarUrl" = ${avatarUrl},
          "updatedAt" = NOW()
      WHERE "id" = ${userId}
    `;
  }
  if (passwordHash !== undefined) {
    await prisma.$executeRaw`
      UPDATE "User"
      SET "passwordHash" = ${passwordHash},
          "updatedAt" = NOW()
      WHERE "id" = ${userId}
    `;
  }
  if (emailVerified !== undefined) {
    await prisma.$executeRaw`
      UPDATE "User"
      SET "emailVerified" = ${Boolean(emailVerified)},
          "updatedAt" = NOW()
      WHERE "id" = ${userId}
    `;
  }
}

module.exports = {
  STICKER_BY_GENDER,
  normalizeGender,
  resolveStickerAvatar,
  ensureAuthSchema,
  hashPassword,
  verifyPassword,
  hashOtp,
  generateOtpCode,
  getUserAuthExtras,
  setUserAuthExtras,
};
