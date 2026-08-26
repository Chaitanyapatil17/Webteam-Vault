import { Request, Response, NextFunction } from 'express';
import { preloginSchema, registerSchema, loginSchema } from './auth.validation.js';
import { preloginUser, registerUser, authenticateUser } from './auth.service.js';
import { AUTH_COOKIE_NAME, getAuthCookieOptions, getClearCookieOptions } from '../../config/cookie.js';
import { sendSuccess, sendError } from '../../utils/response.js';
import { recordAuditLog } from '../audit/audit.service.js';

export async function handlePrelogin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = preloginSchema.parse(req.body);
    const result = await preloginUser(input.email);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
}

export async function handleRegister(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = registerSchema.parse(req.body);
    const { user, token } = await registerUser(input);

    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    await recordAuditLog({
      userId: user.id,
      action: 'USER_REGISTERED',
      resourceType: 'USER',
      resourceId: user.id,
      metadata: { email: user.email, name: user.name },
      req,
    });

    sendSuccess(res, { user }, 201);
  } catch (error) {
    next(error);
  }
}

export async function handleLogin(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const input = loginSchema.parse(req.body);
    const { user, token } = await authenticateUser(input);

    res.cookie(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    await recordAuditLog({
      userId: user.id,
      action: 'USER_LOGIN',
      resourceType: 'USER',
      resourceId: user.id,
      metadata: { email: user.email },
      req,
    });

    sendSuccess(res, { user });
  } catch (error) {
    next(error);
  }
}

export async function handleLogout(req: Request, res: Response): Promise<void> {
  if (req.user) {
    await recordAuditLog({
      userId: req.user.id,
      action: 'USER_LOGOUT',
      resourceType: 'USER',
      resourceId: req.user.id,
      req,
    });
  }

  res.clearCookie(AUTH_COOKIE_NAME, getClearCookieOptions());
  sendSuccess(res, { message: 'Logged out successfully' });
}

export async function handleGetMe(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
    return;
  }

  sendSuccess(res, { user: req.user });
}
