import Redis from 'ioredis';
import { env } from './env.js';

let isConnected = false;

// Create Redis instance with graceful error handling and retry limits
export const redis = new Redis(env.REDIS_URL, {
  lazyConnect: true,
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  retryStrategy(times) {
    // Only retry up to 3 times to avoid spamming logs when Redis is not deployed
    if (times > 3) {
      return null; // Stop retrying
    }
    return Math.min(times * 100, 2000);
  },
});

// Attach silent error listener to prevent Node.js unhandled error events
redis.on('error', (error) => {
  if (isConnected) {
    console.warn('⚠️ Redis error:', error.message);
  }
});

export async function connectRedis(): Promise<void> {
  // If running in cloud production without an explicit external Redis instance, log and bypass gracefully
  try {
    await redis.connect();
    isConnected = true;
    console.log('✅ Redis connected successfully');
  } catch (error) {
    isConnected = false;
    // Disconnect to stop automatic reconnection attempts in the background
    try {
      redis.disconnect();
    } catch {
      // Ignore disconnect errors
    }
    console.log('ℹ️ Redis instance not reachable (running in stateless mode, using PostgreSQL):', (error as Error).message);
  }
}
