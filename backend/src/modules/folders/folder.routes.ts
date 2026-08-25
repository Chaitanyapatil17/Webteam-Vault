import { Router } from 'express';
import {
  handleGetFolders,
  handleCreateFolder,
  handleUpdateFolder,
  handleDeleteFolder,
} from './folder.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);

router.get('/', handleGetFolders);
router.post('/', handleCreateFolder);
router.put('/:id', handleUpdateFolder);
router.delete('/:id', handleDeleteFolder);

export const folderRouter = router;
