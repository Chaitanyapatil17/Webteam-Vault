import { Router } from 'express';
import {
  handleGetItems,
  handleGetItemById,
  handleCreateItem,
  handleUpdateItem,
  handleDeleteItem,
  handleAddFavorite,
  handleRemoveFavorite,
} from './vault.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);

router.get('/items', handleGetItems);
router.post('/items', handleCreateItem);
router.get('/items/:id', handleGetItemById);
router.put('/items/:id', handleUpdateItem);
router.delete('/items/:id', handleDeleteItem);

router.post('/items/:id/favorite', handleAddFavorite);
router.delete('/items/:id/favorite', handleRemoveFavorite);

export const vaultRouter = router;
