import { Request, Response, NextFunction } from 'express';
import { AuditAction } from '@prisma/client';
import { getUserAuditLogs } from './audit.service.js';
import { sendSuccess, sendError } from '../../utils/response.js';

export async function handleGetAuditLogs(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const { page, limit, action } = req.query;

    const query = {
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 20,
      action: action && Object.values(AuditAction).includes(action as AuditAction)
        ? (action as AuditAction)
        : undefined,
    };

    const result = await getUserAuditLogs(req.user.id, query);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}
