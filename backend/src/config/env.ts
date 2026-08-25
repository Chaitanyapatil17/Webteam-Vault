import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

// Load environment variables from project root .env if present
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().default('5000').transform((val) => parseInt(val, 10)),
  FRONTEND_URL: z.string().default('http://localhost:5173'),
  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  JWT_SECRET: z.string().min(32, 'JWT_SECRET must be at least 32 characters'),
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).optional(),
  COOKIE_SECURE: z.string().optional().transform((val) => val === 'true'),
  SEED_USER_NAME: z.string().optional().default('Demo User'),
  SEED_USER_EMAIL: z.string().email().optional().default('demo@vault.local'),
  SEED_USER_PASSWORD: z.string().optional().default('DemoPass123!'),
});

export const env = envSchema.parse(process.env);
