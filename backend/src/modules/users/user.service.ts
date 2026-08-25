import { prisma } from '../../config/database.js';
import { UpdateProfileInput } from './user.validation.js';
import { SafeUser } from '../../types/express.js';

export class UserError extends Error {
  public statusCode: number;
  public code: string;

  constructor(message: string, statusCode = 400, code = 'USER_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, UserError.prototype);
  }
}

export async function updateUserProfile(userId: string, input: UpdateProfileInput): Promise<SafeUser> {
  const updatedUser = await prisma.user.update({
    where: { id: userId },
    data: {
      name: input.name.trim(),
    },
    select: {
      id: true,
      email: true,
      name: true,
      vaultSalt: true,
      publicKey: true,
      encryptedPrivateKey: true,
      createdAt: true,
    },
  });

  return updatedUser;
}

export async function getUserPublicKeyByEmail(email: string): Promise<{ id: string; name: string; email: string; publicKey: string | null }> {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: {
      id: true,
      name: true,
      email: true,
      publicKey: true,
    },
  });

  if (!user) {
    throw new UserError('User with this email not found', 404, 'USER_NOT_FOUND');
  }

  return user;
}

export async function storeUserKeypair(
  userId: string,
  publicKey: string,
  encryptedPrivateKey: string
): Promise<SafeUser> {
  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      publicKey,
      encryptedPrivateKey,
    },
    select: {
      id: true,
      email: true,
      name: true,
      vaultSalt: true,
      publicKey: true,
      encryptedPrivateKey: true,
      createdAt: true,
    },
  });

  return updated;
}
