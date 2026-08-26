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

/**
 * Retrieve user's vaultSalt for client-side PBKDF2 MasterKey and AuthHash derivation.
 * If user does not exist, a deterministic fake salt is returned to prevent account enumeration.
 */
export async function preloginUser(email: string): Promise<{ vaultSalt: string }> {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    select: { vaultSalt: true },
  });

  if (user?.vaultSalt) {
    return { vaultSalt: user.vaultSalt };
  }

  // Return deterministic fake salt for non-existent email to prevent user enumeration
  const fakeSalt = crypto
    .createHash('sha256')
    .update(normalizedEmail + (process.env.JWT_SECRET || 'webteam_vault_prelogin_seed'))
    .digest('hex')
    .substring(0, 32);

  return { vaultSalt: fakeSalt };
}

export async function registerUser(input: RegisterInput): Promise<{ user: SafeUser; token: string }> {
  const normalizedEmail = input.email.trim().toLowerCase();

  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new AuthError('An account with this email address already exists', 409, 'EMAIL_EXISTS');
  }

  // Hash the client-derived authHash with bcrypt (12 rounds)
  const passwordHash = await hashPassword(input.authHash);
  const vaultSalt = input.vaultSalt;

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

  // Verify the client-provided authHash against the stored bcrypt hash
  const isAuthValid = await verifyPassword(input.authHash, user.passwordHash);

  if (!isAuthValid) {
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
