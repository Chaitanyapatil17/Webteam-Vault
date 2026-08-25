import { Request, Response, NextFunction } from 'express';
import { ZodError } from 'zod';
import { logger } from '../utils/logger.js';

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  next: NextFunction
): void {
  // Do not log full sensitive credentials in auth errors
  logger.error(`Unhandled Error [${req.method} ${req.originalUrl}]:`, err.message);

  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Invalid request input',
        details: err.flatten(),
      },
    });
    return;
  }

  const statusCode =
    'statusCode' in err && typeof (err as Record<string, unknown>).statusCode === 'number'
      ? ((err as Record<string, unknown>).statusCode as number)
      : 500;

  const errorCode =
    'code' in err && typeof (err as Record<string, unknown>).code === 'string'
      ? ((err as Record<string, unknown>).code as string)
      : statusCode === 500
        ? 'INTERNAL_SERVER_ERROR'
        : 'ERROR';

  res.status(statusCode).json({
    success: false,
    error: {
      code: errorCode,
      message: process.env.NODE_ENV === 'production' && statusCode === 500
        ? 'An internal error occurred'
        : err.message,
    },
  });
}
