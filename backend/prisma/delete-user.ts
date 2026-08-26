import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const targetEmail = process.argv[2]?.trim().toLowerCase();

  if (!targetEmail) {
    console.error('Usage: npm run delete-user -- <email>');
    console.error('Example: npm run delete-user -- chaitanyapatil3353@gmail.com');
    process.exit(1);
  }

  const user = await prisma.user.findUnique({
    where: { email: targetEmail },
    select: { id: true, email: true, name: true, createdAt: true },
  });

  if (!user) {
    console.log(`ℹ️ User not found: ${targetEmail}`);
    return;
  }

  console.log(`🗑️ Deleting user ${user.email} (ID: ${user.id}, Created: ${user.createdAt})...`);

  // Cascade deletion will clean up folders, vault items, shares, and audit logs
  await prisma.user.delete({
    where: { id: user.id },
  });

  console.log(`✅ User ${targetEmail} deleted successfully. You can now re-register with the new zero-knowledge authentication scheme.`);
}

main()
  .catch((e) => {
    console.error('❌ Deletion failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
