import type { NextFunction, Request, Response } from 'express';

const buckets = new Map<string, { count: number; resetAt: number }>();

/**
 * Lightweight sliding-window API rate limiter (in-memory for single-node deploys).
 * Protects auth routes more strictly against brute force.
 */
export function rateLimitMiddleware(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const isAuth = req.path.includes('/auth/login') || req.path.includes('/auth/register');
  const limit = isAuth ? 30 : 240;
  const windowMs = 60 * 1000;
  const key = `${ip}:${isAuth ? 'auth' : 'api'}`;
  const now = Date.now();

  let bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    bucket = { count: 0, resetAt: now + windowMs };
    buckets.set(key, bucket);
  }

  bucket.count++;
  res.setHeader('X-RateLimit-Limit', String(limit));
  res.setHeader('X-RateLimit-Remaining', String(Math.max(0, limit - bucket.count)));

  if (bucket.count > limit) {
    res.status(429).json({
      statusCode: 429,
      message: 'Too many requests. Please slow down and try again in a minute.',
    });
    return;
  }

  // Periodic cleanup to keep memory bounded
  if (buckets.size > 5000) {
    for (const [k, v] of buckets.entries()) {
      if (v.resetAt <= now) buckets.delete(k);
    }
  }

  next();
}
