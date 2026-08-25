import { CookieOptions } from 'express';
import { env } from './env.js';

export const AUTH_COOKIE_NAME = 'auth_token';

export const AUTH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000; // 7 days

export const getAuthCookieOptions = (): CookieOptions => {
  const isProd = env.NODE_ENV === 'production';
  // In production (e.g. Frontend on Vercel and Backend on Render), sameSite must be 'none' and secure must be true for cross-origin cookies.
  const sameSite = env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax');
  const secure = env.COOKIE_SECURE !== undefined ? env.COOKIE_SECURE : isProd;

  return {
    httpOnly: true,
    secure,
    sameSite,
    maxAge: AUTH_COOKIE_MAX_AGE,
    path: '/',
  };
};

export const getClearCookieOptions = (): CookieOptions => {
  const isProd = env.NODE_ENV === 'production';
  const sameSite = env.COOKIE_SAME_SITE || (isProd ? 'none' : 'lax');
  const secure = env.COOKIE_SECURE !== undefined ? env.COOKIE_SECURE : isProd;

  return {
    httpOnly: true,
    secure,
    sameSite,
    maxAge: 0,
    path: '/',
  };
};
