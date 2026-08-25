import { Router } from 'express';
import {
  handleCreateShare,
  handleGetReceivedShares,
  handleGetSentShares,
  handleGetItemShares,
  handleRevokeShare,
} from './share.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);

router.post('/', handleCreateShare);
router.get('/received', handleGetReceivedShares);
router.get('/sent', handleGetSentShares);
router.get('/item/:id', handleGetItemShares);
router.delete('/:id', handleRevokeShare);

export const shareRouter = router;
