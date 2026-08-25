import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

export interface TokenPayload {
  userId: string;
}

const JWT_EXPIRES_IN = '7d';

export function generateToken(userId: string): string {
  const payload: TokenPayload = { userId };
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as TokenPayload;
    if (decoded && typeof decoded.userId === 'string') {
      return decoded;
    }
    return null;
  } catch {
    return null;
  }
}
