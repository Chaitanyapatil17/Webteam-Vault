import { Request, Response, NextFunction } from 'express';
import { createShareSchema } from './share.validation.js';
import {
  createOrUpdateShare,
  getReceivedShares,
  getSentShares,
  getItemShares,
  revokeShare,
} from './share.service.js';
import { sendSuccess, sendError } from '../../utils/response.js';
import { recordAuditLog } from '../audit/audit.service.js';

export async function handleCreateShare(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const input = createShareSchema.parse(req.body);
    const share = await createOrUpdateShare(req.user.id, input);

    await recordAuditLog({
      userId: req.user.id,
      action: 'SHARE_CREATED',
      resourceType: 'SHARE',
      resourceId: share.id,
      metadata: {
        itemTitle: share.vaultItem.title,
        recipientEmail: share.recipient.email,
        permission: share.permission,
      },
      req,
    });

    sendSuccess(res, { share }, 201);
  } catch (error) {
    next(error);
  }
}

export async function handleGetReceivedShares(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const shares = await getReceivedShares(req.user.id);
    sendSuccess(res, { shares });
  } catch (error) {
    next(error);
  }
}

export async function handleGetSentShares(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const shares = await getSentShares(req.user.id);
    sendSuccess(res, { shares });
  } catch (error) {
    next(error);
  }
}

export async function handleGetItemShares(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const vaultItemId = req.params.id;
    const shares = await getItemShares(req.user.id, vaultItemId);
    sendSuccess(res, { shares });
  } catch (error) {
    next(error);
  }
}

export async function handleRevokeShare(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const shareId = req.params.id;
    const result = await revokeShare(req.user.id, shareId);

    await recordAuditLog({
      userId: req.user.id,
      action: 'SHARE_REVOKED',
      resourceType: 'SHARE',
      resourceId: shareId,
      metadata: {
        itemTitle: result.itemTitle,
        recipientEmail: result.recipientEmail,
      },
      req,
    });

    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}
