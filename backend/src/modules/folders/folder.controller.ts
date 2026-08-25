import { Request, Response, NextFunction } from 'express';
import { createFolderSchema, updateFolderSchema } from './folder.validation.js';
import {
  getUserFolders,
  createFolder,
  updateFolder,
  deleteFolder,
} from './folder.service.js';
import { sendSuccess, sendError } from '../../utils/response.js';
import { recordAuditLog } from '../audit/audit.service.js';

export async function handleGetFolders(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }
    const folders = await getUserFolders(req.user.id);
    sendSuccess(res, { folders });
  } catch (error) {
    next(error);
  }
}

export async function handleCreateFolder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }
    const input = createFolderSchema.parse(req.body);
    const folder = await createFolder(req.user.id, input);

    await recordAuditLog({
      userId: req.user.id,
      action: 'FOLDER_CREATED',
      resourceType: 'FOLDER',
      resourceId: folder.id,
      metadata: { name: folder.name },
      req,
    });

    sendSuccess(res, { folder }, 201);
  } catch (error) {
    next(error);
  }
}

export async function handleUpdateFolder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }
    const folderId = req.params.id;
    const input = updateFolderSchema.parse(req.body);
    const folder = await updateFolder(req.user.id, folderId, input);

    await recordAuditLog({
      userId: req.user.id,
      action: 'FOLDER_UPDATED',
      resourceType: 'FOLDER',
      resourceId: folder.id,
      metadata: { name: folder.name },
      req,
    });

    sendSuccess(res, { folder });
  } catch (error) {
    next(error);
  }
}

export async function handleDeleteFolder(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }
    const folderId = req.params.id;
    const result = await deleteFolder(req.user.id, folderId);

    await recordAuditLog({
      userId: req.user.id,
      action: 'FOLDER_DELETED',
      resourceType: 'FOLDER',
      resourceId: folderId,
      req,
    });

    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}
