import { prisma } from '../../config/database.js';
import { CreateFolderInput, UpdateFolderInput } from './folder.validation.js';

export class FolderError extends Error {
  public statusCode: number;
  public code: string;

  constructor(message: string, statusCode = 400, code = 'FOLDER_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, FolderError.prototype);
  }
}

export async function getUserFolders(userId: string) {
  const folders = await prisma.folder.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
    include: {
      _count: {
        select: { vaultItems: true },
      },
    },
  });

  return folders.map((f) => ({
    id: f.id,
    name: f.name,
    userId: f.userId,
    itemCount: f._count.vaultItems,
    createdAt: f.createdAt,
    updatedAt: f.updatedAt,
  }));
}

export async function createFolder(userId: string, input: CreateFolderInput) {
  const folderName = input.name.trim();

  const existing = await prisma.folder.findUnique({
    where: {
      userId_name: {
        userId,
        name: folderName,
      },
    },
  });

  if (existing) {
    throw new FolderError('A folder with this name already exists', 409, 'FOLDER_EXISTS');
  }

  const folder = await prisma.folder.create({
    data: {
      userId,
      name: folderName,
    },
  });

  return {
    id: folder.id,
    name: folder.name,
    userId: folder.userId,
    itemCount: 0,
    createdAt: folder.createdAt,
    updatedAt: folder.updatedAt,
  };
}

export async function updateFolder(userId: string, folderId: string, input: UpdateFolderInput) {
  const folder = await prisma.folder.findFirst({
    where: { id: folderId, userId },
  });

  if (!folder) {
    throw new FolderError('Folder not found', 404, 'NOT_FOUND');
  }

  const folderName = input.name.trim();

  // Check duplicate if name changed
  if (folderName.toLowerCase() !== folder.name.toLowerCase()) {
    const existing = await prisma.folder.findUnique({
      where: {
        userId_name: {
          userId,
          name: folderName,
        },
      },
    });

    if (existing) {
      throw new FolderError('A folder with this name already exists', 409, 'FOLDER_EXISTS');
    }
  }

  const updated = await prisma.folder.update({
    where: { id: folderId },
    data: { name: folderName },
    include: {
      _count: {
        select: { vaultItems: true },
      },
    },
  });

  return {
    id: updated.id,
    name: updated.name,
    userId: updated.userId,
    itemCount: updated._count.vaultItems,
    createdAt: updated.createdAt,
    updatedAt: updated.updatedAt,
  };
}

export async function deleteFolder(userId: string, folderId: string) {
  const folder = await prisma.folder.findFirst({
    where: { id: folderId, userId },
  });

  if (!folder) {
    throw new FolderError('Folder not found', 404, 'NOT_FOUND');
  }

  await prisma.folder.delete({
    where: { id: folderId },
  });

  return { message: 'Folder deleted successfully' };
}
