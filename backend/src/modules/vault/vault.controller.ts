import { Request, Response, NextFunction } from 'express';
import {
  createVaultItemSchema,
  updateVaultItemSchema,
} from './vault.validation.js';
import {
  getUserVaultItems,
  getVaultItemById,
  createVaultItem,
  updateVaultItem,
  deleteVaultItem,
  setVaultItemFavorite,
  VaultFilterParams,
} from './vault.service.js';
import { sendSuccess, sendError } from '../../utils/response.js';
import { recordAuditLog } from '../audit/audit.service.js';

export async function handleGetItems(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const { search, folderId, favorite, type } = req.query;

    const filters: VaultFilterParams = {
      search: typeof search === 'string' ? search : undefined,
      folderId: typeof folderId === 'string' ? folderId : undefined,
      favorite: favorite === 'true' ? true : favorite === 'false' ? false : undefined,
      type: typeof type === 'string' && ['LOGIN', 'SECURE_NOTE', 'CARD', 'IDENTITY'].includes(type)
        ? (type as VaultFilterParams['type'])
        : undefined,
    };

    const items = await getUserVaultItems(req.user.id, filters);
    sendSuccess(res, { items });
  } catch (error) {
    next(error);
  }
}

export async function handleGetItemById(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const itemId = req.params.id;
    const item = await getVaultItemById(req.user.id, itemId);

    await recordAuditLog({
      userId: req.user.id,
      action: 'VAULT_ITEM_ACCESSED',
      resourceType: 'VAULT_ITEM',
      resourceId: item.id,
      metadata: { title: item.title, type: item.type },
      req,
    });

    sendSuccess(res, { item });
  } catch (error) {
    next(error);
  }
}

export async function handleCreateItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const input = createVaultItemSchema.parse(req.body);
    const item = await createVaultItem(req.user.id, input);

    await recordAuditLog({
      userId: req.user.id,
      action: 'VAULT_ITEM_CREATED',
      resourceType: 'VAULT_ITEM',
      resourceId: item.id,
      metadata: { title: item.title, type: item.type },
      req,
    });

    sendSuccess(res, { item }, 201);
  } catch (error) {
    next(error);
  }
}

export async function handleUpdateItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const itemId = req.params.id;
    const input = updateVaultItemSchema.parse(req.body);
    const item = await updateVaultItem(req.user.id, itemId, input);

    await recordAuditLog({
      userId: req.user.id,
      action: 'VAULT_ITEM_UPDATED',
      resourceType: 'VAULT_ITEM',
      resourceId: item.id,
      metadata: { title: item.title, type: item.type },
      req,
    });

    sendSuccess(res, { item });
  } catch (error) {
    next(error);
  }
}

export async function handleDeleteItem(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const itemId = req.params.id;
    const result = await deleteVaultItem(req.user.id, itemId);

    await recordAuditLog({
      userId: req.user.id,
      action: 'VAULT_ITEM_DELETED',
      resourceType: 'VAULT_ITEM',
      resourceId: itemId,
      req,
    });

    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}

export async function handleAddFavorite(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const itemId = req.params.id;
    const item = await setVaultItemFavorite(req.user.id, itemId, true);

    await recordAuditLog({
      userId: req.user.id,
      action: 'VAULT_ITEM_FAVORITED',
      resourceType: 'VAULT_ITEM',
      resourceId: item.id,
      metadata: { title: item.title },
      req,
    });

    sendSuccess(res, { item });
  } catch (error) {
    next(error);
  }
}

export async function handleRemoveFavorite(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    if (!req.user) {
      sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
      return;
    }

    const itemId = req.params.id;
    const item = await setVaultItemFavorite(req.user.id, itemId, false);

    await recordAuditLog({
      userId: req.user.id,
      action: 'VAULT_ITEM_UNFAVORITED',
      resourceType: 'VAULT_ITEM',
      resourceId: item.id,
      metadata: { title: item.title },
      req,
    });

    sendSuccess(res, { item });
  } catch (error) {
    next(error);
  }
}
