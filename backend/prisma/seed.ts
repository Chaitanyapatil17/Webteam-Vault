import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const prisma = new PrismaClient();

async function seed() {
  const seedEmail = process.env.SEED_USER_EMAIL?.trim().toLowerCase();
  const seedPassword = process.env.SEED_USER_PASSWORD;
  const seedName = process.env.SEED_USER_NAME || 'Demo User';

  if (!seedEmail || !seedPassword) {
    console.log('ℹ️ SEED_USER_EMAIL or SEED_USER_PASSWORD not set. Skipping seed.');
    return;
  }

  console.log(`🌱 Seeding development user: ${seedEmail}`);

  function deriveSeedAuthHash(password: string, salt: string): string {
    const saltBuf = /^[0-9a-fA-F]{32}$/.test(salt) ? Buffer.from(salt, 'hex') : Buffer.from(salt, 'utf-8');
    const masterKey = crypto.pbkdf2Sync(password, saltBuf, 600000, 32, 'sha256');
    const authHash = crypto.pbkdf2Sync(masterKey, Buffer.from(password, 'utf-8'), 1, 32, 'sha256').toString('hex');
    return authHash;
  }

  const existing = await prisma.user.findUnique({
    where: { email: seedEmail },
  });

  const vaultSalt = existing?.vaultSalt || crypto.randomBytes(16).toString('hex');
  const authHash = deriveSeedAuthHash(seedPassword, vaultSalt);
  const passwordHash = await bcrypt.hash(authHash, 12);

  if (existing) {
    await prisma.user.update({
      where: { email: seedEmail },
      data: {
        name: seedName,
        passwordHash,
        vaultSalt,
      },
    });
    console.log(`✅ Development user updated: ${seedEmail}`);
  } else {
    await prisma.user.create({
      data: {
        name: seedName,
        email: seedEmail,
        passwordHash,
        vaultSalt,
      },
    });
    console.log(`✅ Development user created: ${seedEmail}`);
  }
}

seed()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
