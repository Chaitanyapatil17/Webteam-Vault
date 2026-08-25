import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';
import { CreateVaultItemInput, UpdateVaultItemInput } from './vault.validation.js';

export class VaultError extends Error {
  public statusCode: number;
  public code: string;

  constructor(message: string, statusCode = 400, code = 'VAULT_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, VaultError.prototype);
  }
}

export interface VaultFilterParams {
  search?: string;
  folderId?: string;
  favorite?: boolean;
  type?: 'LOGIN' | 'SECURE_NOTE' | 'CARD' | 'IDENTITY';
}

export async function getUserVaultItems(userId: string, filters: VaultFilterParams) {
  const whereClause: Prisma.VaultItemWhereInput = {
    userId,
  };

  // Folder filtering
  if (filters.folderId) {
    if (filters.folderId === 'none' || filters.folderId === 'unassigned') {
      whereClause.folderId = null;
    } else {
      whereClause.folderId = filters.folderId;
    }
  }

  // Favorite filtering
  if (filters.favorite !== undefined) {
    whereClause.favorite = filters.favorite;
  }

  // Type filtering
  if (filters.type) {
    whereClause.type = filters.type;
  }

  // Server-side Multi-Field Search (title, username, websiteUrl)
  if (filters.search && filters.search.trim().length > 0) {
    const searchTerm = filters.search.trim();
    whereClause.OR = [
      { title: { contains: searchTerm, mode: 'insensitive' } },
      { username: { contains: searchTerm, mode: 'insensitive' } },
      { websiteUrl: { contains: searchTerm, mode: 'insensitive' } },
    ];
  }

  const items = await prisma.vaultItem.findMany({
    where: whereClause,
    orderBy: [{ favorite: 'desc' }, { updatedAt: 'desc' }],
    include: {
      folder: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return items;
}

export async function getVaultItemById(userId: string, itemId: string) {
  const item = await prisma.vaultItem.findFirst({
    where: { id: itemId, userId },
    include: {
      folder: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!item) {
    throw new VaultError('Vault item not found', 404, 'NOT_FOUND');
  }

  return item;
}

export async function createVaultItem(userId: string, input: CreateVaultItemInput) {
  // Validate folder ownership if folderId is assigned
  if (input.folderId) {
    const folder = await prisma.folder.findFirst({
      where: { id: input.folderId, userId },
    });
    if (!folder) {
      throw new VaultError('Specified folder does not exist or belong to you', 400, 'INVALID_FOLDER');
    }
  }

  const item = await prisma.vaultItem.create({
    data: {
      userId,
      folderId: input.folderId || null,
      type: input.type,
      title: input.title.trim(),
      username: input.username?.trim() || null,
      websiteUrl: input.websiteUrl?.trim() || null,
      encryptedData: input.encryptedData,
      favorite: input.favorite || false,
    },
    include: {
      folder: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return item;
}

export async function updateVaultItem(userId: string, itemId: string, input: UpdateVaultItemInput) {
  // Verify ownership
  const existing = await prisma.vaultItem.findFirst({
    where: { id: itemId, userId },
  });

  if (!existing) {
    throw new VaultError('Vault item not found', 404, 'NOT_FOUND');
  }

  // Validate folder ownership if folderId is being modified
  if (input.folderId !== undefined && input.folderId !== null) {
    const folder = await prisma.folder.findFirst({
      where: { id: input.folderId, userId },
    });
    if (!folder) {
      throw new VaultError('Specified folder does not exist or belong to you', 400, 'INVALID_FOLDER');
    }
  }

  const updated = await prisma.vaultItem.update({
    where: { id: itemId },
    data: {
      type: input.type !== undefined ? input.type : undefined,
      title: input.title !== undefined ? input.title.trim() : undefined,
      username: input.username !== undefined ? input.username?.trim() || null : undefined,
      websiteUrl: input.websiteUrl !== undefined ? input.websiteUrl?.trim() || null : undefined,
      encryptedData: input.encryptedData !== undefined ? input.encryptedData : undefined,
      folderId: input.folderId !== undefined ? input.folderId : undefined,
      favorite: input.favorite !== undefined ? input.favorite : undefined,
    },
    include: {
      folder: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return updated;
}

export async function deleteVaultItem(userId: string, itemId: string) {
  const existing = await prisma.vaultItem.findFirst({
    where: { id: itemId, userId },
  });

  if (!existing) {
    throw new VaultError('Vault item not found', 404, 'NOT_FOUND');
  }

  await prisma.vaultItem.delete({
    where: { id: itemId },
  });

  return { message: 'Vault item deleted successfully' };
}

export async function setVaultItemFavorite(userId: string, itemId: string, favorite: boolean) {
  const existing = await prisma.vaultItem.findFirst({
    where: { id: itemId, userId },
  });

  if (!existing) {
    throw new VaultError('Vault item not found', 404, 'NOT_FOUND');
  }

  const updated = await prisma.vaultItem.update({
    where: { id: itemId },
    data: { favorite },
    include: {
      folder: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return updated;
}
