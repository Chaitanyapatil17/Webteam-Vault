import { Router } from 'express';
import { handleGetAuditLogs } from './audit.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';

const router = Router();

router.use(requireAuth);

router.get('/', handleGetAuditLogs);

export const auditRouter = router;
