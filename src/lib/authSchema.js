const crypto = require('crypto');
const prisma = require('./prisma');

const STICKER_BY_GENDER = {
  MALE: '/brand/stickers/male.svg',
  FEMALE: '/brand/stickers/female.svg',
};

const DEMO_ACCOUNTS = [
  {
    email: 'demo.user@homekeepr.pk',
    password: 'HomeKeepr@2026',
    name: 'Ali Raza (Demo Customer)',
    phone: '+923001234567',
    gender: 'MALE',
    role: 'CUSTOMER',
    sampleAddress: 'House 42-B, Street 7, Phase 5',
  },
  {
    email: 'demo.female@homekeepr.pk',
    password: 'HomeKeepr@2026',
    name: 'Ayesha Khan (Demo Customer)',
    phone: '+923009876543',
    gender: 'FEMALE',
    role: 'CUSTOMER',
    sampleAddress: 'House 18-C, Sector C, Block J',
  },
  {
    email: 'demo.admin@homekeepr.pk',
    password: 'AdminKeepr@2026',
    name: 'Home Keepr Demo Admin',
    phone: '+923214567890',
    gender: 'MALE',
    role: 'ADMIN',
  },
];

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
      await seedDemoAccountsInternal();
    } catch (err) {
      schemaReadyPromise = null;
      throw err;
    }
  })();
  return schemaReadyPromise;
}

async function seedDemoAccountsInternal() {
  for (const acc of DEMO_ACCOUNTS) {
    const sticker = resolveStickerAvatar(acc.gender);
    let user = await prisma.user.findUnique({ where: { email: acc.email } });
    if (!user) {
      user = await prisma.user.create({
        data: {
          email: acc.email,
          name: acc.name,
          phone: acc.phone,
          avatarUrl: sticker,
          role: acc.role,
        },
      });
    } else if (acc.role === 'ADMIN' && user.role !== 'ADMIN') {
      user = await prisma.user.update({
        where: { id: user.id },
        data: { role: 'ADMIN' },
      });
    }

    const rows = await prisma.$queryRaw`
      SELECT "gender", "passwordHash", "emailVerified"
      FROM "User"
      WHERE "id" = ${user.id}
      LIMIT 1
    `;
    const cur = rows[0] || {};
    if (!cur.passwordHash) {
      const hashed = hashPassword(acc.password);
      await prisma.$executeRaw`
        UPDATE "User"
        SET "passwordHash" = ${hashed},
            "emailVerified" = true,
            "updatedAt" = NOW()
        WHERE "id" = ${user.id}
      `;
    }
    if (!cur.gender) {
      await prisma.$executeRaw`
        UPDATE "User"
        SET "gender" = ${acc.gender},
            "avatarUrl" = ${sticker},
            "updatedAt" = NOW()
        WHERE "id" = ${user.id}
      `;
    }

    if (acc.sampleAddress) {
      const addrCount = await prisma.address.count({ where: { userId: user.id } });
      if (addrCount === 0) {
        const liveSoc = await prisma.society.findFirst({
          where: { isLive: true },
          orderBy: { sortOrder: 'asc' },
        });
        if (liveSoc) {
          await prisma.address.create({
            data: {
              userId: user.id,
              label: 'Home',
              societyId: liveSoc.id,
              houseStreet: acc.sampleAddress,
              isDefault: true,
            },
          });
        }
      }
    }
  }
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
