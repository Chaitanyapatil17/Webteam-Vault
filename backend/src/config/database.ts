import { PrismaClient } from '@prisma/client';
import { env } from './env.js';

const prismaGlobal = globalThis as unknown as { prisma: PrismaClient | undefined };

export const prisma = prismaGlobal.prisma ?? new PrismaClient({
  log: env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
});

if (env.NODE_ENV !== 'production') {
  prismaGlobal.prisma = prisma;
}

export async function connectDatabase(): Promise<void> {
  try {
    await prisma.$connect();
    console.log('✅ PostgreSQL database connected via Prisma');
  } catch (error) {
    console.error('❌ Failed to connect to PostgreSQL database:', error);
  }
}
