import { Request, Response, NextFunction } from 'express';
import { updateProfileSchema } from './user.validation.js';
import { updateUserProfile, getUserPublicKeyByEmail, storeUserKeypair } from './user.service.js';
import { sendSuccess, sendError } from '../../utils/response.js';
import { recordAuditLog } from '../audit/audit.service.js';

export async function handleGetProfile(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
    return;
  }

  sendSuccess(res, { user: req.user });
}

export async function handleUpdateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const input = updateProfileSchema.parse(req.body);
    const updatedUser = await updateUserProfile(req.user.id, input);

    await recordAuditLog({
      userId: req.user.id,
      action: 'PROFILE_UPDATED',
      resourceType: 'USER',
      resourceId: req.user.id,
      metadata: { name: updatedUser.name },
      req,
    });

    sendSuccess(res, { user: updatedUser });
  } catch (error) {
    next(error);
  }
}

export async function handleGetPublicKey(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const email = req.query.email;
    if (typeof email !== 'string' || !email.trim()) {
      sendError(res, 'Email query parameter is required', 400, 'VALIDATION_ERROR');
      return;
    }

    const recipient = await getUserPublicKeyByEmail(email);
    sendSuccess(res, { user: recipient });
  } catch (error) {
    next(error);
  }
}

export async function handleStoreKeypair(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const { publicKey, encryptedPrivateKey } = req.body;
    if (typeof publicKey !== 'string' || typeof encryptedPrivateKey !== 'string') {
      sendError(res, 'publicKey and encryptedPrivateKey are required', 400, 'VALIDATION_ERROR');
      return;
    }

    const user = await storeUserKeypair(req.user.id, publicKey, encryptedPrivateKey);
    sendSuccess(res, { user });
  } catch (error) {
    next(error);
  }
}
