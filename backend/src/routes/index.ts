import { Router } from 'express';
import { healthRouter } from './health.routes.js';
import { authRouter } from '../modules/auth/auth.routes.js';
import { userRouter } from '../modules/users/user.routes.js';
import { folderRouter } from '../modules/folders/folder.routes.js';
import { vaultRouter } from '../modules/vault/vault.routes.js';
import { shareRouter } from '../modules/shares/share.routes.js';
import { auditRouter } from '../modules/audit/audit.routes.js';

const router = Router();

// Mount modular sub-routers
router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/users', userRouter);
router.use('/folders', folderRouter);
router.use('/vault', vaultRouter);
router.use('/shares', shareRouter);
router.use('/audit-logs', auditRouter);

export const apiRouter = router;
