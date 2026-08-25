export interface SafeUser {
  id: string;
  email: string;
  name: string;
  vaultSalt: string;
  publicKey?: string | null;
  encryptedPrivateKey?: string | null;
  createdAt: Date;
}

declare global {
  namespace Express {
    interface Request {
      user?: SafeUser;
    }
  }
}
