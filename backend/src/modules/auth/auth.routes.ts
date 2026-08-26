import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import {
  handlePrelogin,
  handleRegister,
  handleLogin,
  handleLogout,
  handleGetMe,
} from './auth.controller.js';
import { requireAuth } from '../../middleware/requireAuth.js';

const router = Router();

// Rate limiting for auth mutations to prevent brute-force attacks
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // max 50 requests per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'TOO_MANY_REQUESTS',
      message: 'Too many authentication attempts. Please try again later.',
    },
  },
});

router.post('/prelogin', authRateLimiter, handlePrelogin);
router.post('/register', authRateLimiter, handleRegister);
router.post('/login', authRateLimiter, handleLogin);
router.post('/logout', handleLogout);
router.get('/me', requireAuth, handleGetMe);

export const authRouter = router;
