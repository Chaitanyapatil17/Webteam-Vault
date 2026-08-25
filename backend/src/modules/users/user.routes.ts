import { Router } from 'express';
import {
  handleGetProfile,
  handleUpdateProfile,
  handleGetPublicKey,
  handleStoreKeypair,
} from './user.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);

router.get('/profile', handleGetProfile);
router.put('/profile', handleUpdateProfile);
router.get('/public-key', handleGetPublicKey);
router.put('/keypair', handleStoreKeypair);

export const userRouter = router;
