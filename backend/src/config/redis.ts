import Redis from 'ioredis';
import { env } from './env.js';

export const redis = new Redis(env.REDIS_URL, {
  lazyConnect: true,
  maxRetriesPerRequest: 1,
});

export async function connectRedis(): Promise<void> {
  try {
    await redis.connect();
    console.log('✅ Redis connected successfully');
  } catch (error) {
    console.warn('⚠️ Redis connection warning (cache disabled/unavailable):', (error as Error).message);
  }
}
