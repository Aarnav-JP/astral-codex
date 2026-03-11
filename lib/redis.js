import { Redis } from '@upstash/redis';

let redis = null;

export function getRedis() {
  if (!redis) {
    const url = process.env.UPSTASH_REDIS_REST_URL;
    const token = process.env.UPSTASH_REDIS_REST_TOKEN;

    if (!url || !token) {
      console.warn('Redis not configured — caching disabled. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN in .env.local');
      return null;
    }

    redis = new Redis({ url, token });
  }
  return redis;
}

// Cache helper: get from cache or compute
export async function cached(key, ttlSeconds, computeFn) {
  const r = getRedis();
  if (!r) {
    return computeFn();
  }

  try {
    const cachedValue = await r.get(key);
    if (cachedValue !== null && cachedValue !== undefined) {
      return cachedValue;
    }
  } catch (err) {
    console.warn('Redis GET error:', err.message);
  }

  const value = await computeFn();

  try {
    await r.set(key, JSON.stringify(value), { ex: ttlSeconds });
  } catch (err) {
    console.warn('Redis SET error:', err.message);
  }

  return value;
}

// Invalidate cache keys by pattern prefix
export async function invalidateCache(prefix) {
  const r = getRedis();
  if (!r) return;

  try {
    const keys = await r.keys(`${prefix}*`);
    if (keys.length > 0) {
      await Promise.all(keys.map(key => r.del(key)));
    }
  } catch (err) {
    console.warn('Redis invalidation error:', err.message);
  }
}
