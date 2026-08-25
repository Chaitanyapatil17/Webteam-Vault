import { prisma } from '../../config/database.js';
import { CreateShareInput } from './share.validation.js';

export class ShareError extends Error {
  public statusCode: number;
  public code: string;

  constructor(message: string, statusCode = 400, code = 'SHARE_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, ShareError.prototype);
  }
}

export async function createOrUpdateShare(ownerId: string, input: CreateShareInput) {
  // 1. Verify that the vault item belongs to ownerId
  const vaultItem = await prisma.vaultItem.findFirst({
    where: { id: input.vaultItemId, userId: ownerId },
  });

  if (!vaultItem) {
    throw new ShareError('Vault item not found or you do not have permission to share it', 404, 'ITEM_NOT_FOUND');
  }

  // 2. Find recipient by email
  const normalizedEmail = input.recipientEmail.trim().toLowerCase();
  const recipient = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { id: true, name: true, email: true, publicKey: true },
  });

  if (!recipient) {
    throw new ShareError('Recipient user with this email does not exist', 404, 'RECIPIENT_NOT_FOUND');
  }

  // 3. Prevent self-sharing
  if (recipient.id === ownerId) {
    throw new ShareError('You cannot share a vault item with yourself', 400, 'SELF_SHARE_NOT_ALLOWED');
  }

  // 4. Create or update the share record (upsert)
  const share = await prisma.share.upsert({
    where: {
      vaultItemId_recipientId: {
        vaultItemId: input.vaultItemId,
        recipientId: recipient.id,
      },
    },
    create: {
      vaultItemId: input.vaultItemId,
      ownerId,
      recipientId: recipient.id,
      permission: input.permission,
      encryptedData: input.encryptedData,
    },
    update: {
      permission: input.permission,
      encryptedData: input.encryptedData,
    },
    include: {
      vaultItem: {
        select: {
          id: true,
          title: true,
          type: true,
          username: true,
          websiteUrl: true,
        },
      },
      recipient: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return share;
}

export async function getReceivedShares(recipientId: string) {
  const shares = await prisma.share.findMany({
    where: { recipientId },
    orderBy: { createdAt: 'desc' },
    include: {
      vaultItem: {
        select: {
          id: true,
          title: true,
          type: true,
          username: true,
          websiteUrl: true,
        },
      },
      owner: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return shares;
}

export async function getSentShares(ownerId: string) {
  const shares = await prisma.share.findMany({
    where: { ownerId },
    orderBy: { createdAt: 'desc' },
    include: {
      vaultItem: {
        select: {
          id: true,
          title: true,
          type: true,
          username: true,
          websiteUrl: true,
        },
      },
      recipient: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return shares;
}

export async function getItemShares(ownerId: string, vaultItemId: string) {
  // Verify item ownership
  const vaultItem = await prisma.vaultItem.findFirst({
    where: { id: vaultItemId, userId: ownerId },
  });

  if (!vaultItem) {
    throw new ShareError('Vault item not found', 404, 'ITEM_NOT_FOUND');
  }

  const shares = await prisma.share.findMany({
    where: { vaultItemId, ownerId },
    orderBy: { createdAt: 'desc' },
    include: {
      recipient: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });

  return shares;
}

export async function revokeShare(ownerId: string, shareId: string) {
  // Verify share ownership
  const share = await prisma.share.findFirst({
    where: { id: shareId, ownerId },
    include: {
      vaultItem: { select: { title: true } },
      recipient: { select: { email: true } },
    },
  });

  if (!share) {
    throw new ShareError('Share not found or you do not have permission to revoke it', 404, 'SHARE_NOT_FOUND');
  }

  await prisma.share.delete({
    where: { id: shareId },
  });

  return {
    message: 'Share revoked successfully',
    shareId,
    itemTitle: share.vaultItem.title,
    recipientEmail: share.recipient.email,
  };
}
