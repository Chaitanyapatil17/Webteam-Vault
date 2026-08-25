import crypto from 'crypto';
import { prisma } from '../../config/database.js';
import { hashPassword, verifyPassword } from '../../utils/password.js';
import { generateToken } from '../../utils/jwt.js';
import { RegisterInput, LoginInput } from './auth.validation.js';
import { SafeUser } from '../../types/express.js';

export class AuthError extends Error {
  public statusCode: number;
  public code: string;

  constructor(message: string, statusCode = 400, code = 'AUTH_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    Object.setPrototypeOf(this, AuthError.prototype);
  }
}

export async function registerUser(input: RegisterInput): Promise<{ user: SafeUser; token: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new AuthError('An account with this email address already exists', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await hashPassword(input.password);
  const vaultSalt = input.vaultSalt || crypto.randomBytes(16).toString('hex');

  const newUser = await prisma.user.create({
    data: {
      name: input.name.trim(),
      email: normalizedEmail,
      passwordHash,
      vaultSalt,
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

  const token = generateToken(newUser.id);

  return {
    user: newUser,
    token,
  };
}

export async function authenticateUser(input: LoginInput): Promise<{ user: SafeUser; token: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    throw new AuthError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const isPasswordValid = await verifyPassword(input.password, user.passwordHash);

  if (!isPasswordValid) {
    throw new AuthError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
  }

  const safeUser: SafeUser = {
    id: user.id,
    email: user.email,
    name: user.name,
    vaultSalt: user.vaultSalt,
    publicKey: user.publicKey,
    encryptedPrivateKey: user.encryptedPrivateKey,
    createdAt: user.createdAt,
  };

  const token = generateToken(user.id);

  return {
    user: safeUser,
    token,
  };
}
