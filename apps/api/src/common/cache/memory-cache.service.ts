import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

/** Default long-lived TTL: 7 days (event-driven invalidation updates keys on every write) */
export const CACHE_TTL_7_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

interface MemoryEntry {
  json: string;
  expiresAt: number;
}

/**
 * Redis-backed long-lived cache with transparent in-memory fallback.
 * - Uses Redis (`REDIS_URL`, default `redis://127.0.0.1:6379`) with prefix `ais:`.
 * - Coalesces concurrent loads for the same key to prevent DB stampedes.
 * - Uses non-blocking Redis SCAN for prefix invalidation.
 * - If Redis is unavailable, degrades gracefully to in-memory Map without crashing.
 */
@Injectable()
export class MemoryCacheService implements OnModuleDestroy {
  private readonly logger = new Logger(MemoryCacheService.name);
  private readonly prefix = 'ais:';
  private readonly redis: Redis | null = null;
  private redisReady = false;
  private warnedOffline = false;
  private readonly memoryFallback = new Map<string, MemoryEntry>();
  private readonly inflight = new Map<string, Promise<unknown>>();

  constructor() {
    const url = process.env.REDIS_URL || 'redis://127.0.0.1:6379';
    if (url === 'disabled') {
      this.logger.warn('Redis disabled via REDIS_URL=disabled; using in-memory cache.');
      return;
    }

    try {
      this.redis = new Redis(url, {
        lazyConnect: false,
        maxRetriesPerRequest: 1,
        enableOfflineQueue: false,
        connectTimeout: 2000,
        retryStrategy: (times) => Math.min(times * 1000, 15000),
      });

      this.redis.on('ready', () => {
        this.redisReady = true;
        this.warnedOffline = false;
        this.logger.log(`Redis connected (${url}) — 7-day cache active.`);
      });

      this.redis.on('end', () => {
        this.redisReady = false;
      });

      this.redis.on('error', (err) => {
        this.redisReady = false;
        if (!this.warnedOffline) {
          this.warnedOffline = true;
          this.logger.warn(`Redis unavailable (${err.message}); falling back to in-memory cache.`);
        }
      });
    } catch (err) {
      this.logger.warn(`Redis init failed (${err instanceof Error ? err.message : err}); using in-memory cache.`);
    }
  }

  private fullKey(key: string) {
    return `${this.prefix}${key}`;
  }

  isRedisConnected(): boolean {
    return Boolean(this.redis && this.redisReady);
  }

  async getOrSet<T>(
    key: string,
    ttlMs: number = CACHE_TTL_7_DAYS_MS,
    loader: () => Promise<T>,
  ): Promise<T> {
    const fk = this.fullKey(key);

    // 1. Try Redis first when connected
    if (this.redis && this.redisReady) {
      try {
        const hit = await this.redis.get(fk);
        if (hit !== null) {
          return JSON.parse(hit) as T;
        }
      } catch {
        // fall through to memory / loader
      }
    } else {
      // 2. Fallback to in-memory Map
      const entry = this.memoryFallback.get(fk);
      if (entry && entry.expiresAt > Date.now()) {
        return JSON.parse(entry.json) as T;
      }
    }

    // 3. Coalesce concurrent requests for the same key
    const pending = this.inflight.get(fk);
    if (pending) {
      return pending as Promise<T>;
    }

    const promise = loader()
      .then(async (value) => {
        const json = JSON.stringify(value);
        this.memoryFallback.set(fk, { json, expiresAt: Date.now() + ttlMs });
        if (this.redis && this.redisReady) {
          try {
            const ttlSec = Math.max(1, Math.round(ttlMs / 1000));
            await this.redis.set(fk, json, 'EX', ttlSec);
          } catch {
            // non-fatal; memory copy already set
          }
        }
        this.inflight.delete(fk);
        return value;
      })
      .catch((err) => {
        this.inflight.delete(fk);
        throw err;
      });

    this.inflight.set(fk, promise);
    return promise;
  }

  async del(key: string): Promise<void> {
    const fk = this.fullKey(key);
    this.memoryFallback.delete(fk);
    if (this.redis && this.redisReady) {
      try {
        await this.redis.del(fk);
      } catch {
        // ignore transient errors
      }
    }
  }

  async delByPrefix(prefix: string): Promise<void> {
    const fullPrefix = this.fullKey(prefix);
    for (const k of this.memoryFallback.keys()) {
      if (k.startsWith(fullPrefix)) this.memoryFallback.delete(k);
    }

    if (this.redis && this.redisReady) {
      try {
        let cursor = '0';
        const match = `${fullPrefix}*`;
        do {
          const [nextCursor, keys] = await this.redis.scan(cursor, 'MATCH', match, 'COUNT', 200);
          cursor = nextCursor;
          if (keys.length > 0) {
            await this.redis.del(...keys);
          }
        } while (cursor !== '0');
      } catch {
        // ignore transient errors
      }
    }
  }

  async clear(): Promise<void> {
    this.memoryFallback.clear();
    await this.delByPrefix('');
  }

  async onModuleDestroy() {
    if (this.redis) {
      try {
        await this.redis.quit();
      } catch {
        this.redis.disconnect();
      }
    }
  }
}
