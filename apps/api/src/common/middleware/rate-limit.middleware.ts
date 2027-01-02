import type { NextFunction, Request, Response } from 'express';

const buckets = new Map<string, { count: number; resetAt: number }>();

/**
 * Lightweight sliding-window API rate limiter (in-memory for single-node deploys).
 * - Auth routes (/auth/login, /auth/register): 30 req/min per IP
 * - Upload routes (POST .../photo, .../signature): 20 req/min per IP
 * - Sensitive public endpoints (/public/admission-inquiries, /public/results/lookup): 15 req/min per IP
 * - Authenticated media reads (GET /uploads/...): 1200 req/min per IP (separate bucket so large directories never exhaust API quota)
 * - General API routes: 240 req/min per IP
 * - CORS preflights (OPTIONS): skipped
 */
export function rateLimitMiddleware(req: Request, res: Response, next: NextFunction) {
  if (req.method === 'OPTIONS') {
    next();
    return;
  }

  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const path = req.path;

  const isAuth =
    path.includes('/auth/login') ||
    path.includes('/auth/register');
  const isUpload =
    req.method === 'POST' &&
    (path.endsWith('/photo') || path.endsWith('/signature'));
  const isSensitivePublic =
    path.includes('/public/admission-inquiries') ||
    path.includes('/public/results/lookup');
  const isMediaRead = req.method === 'GET' && path.includes('/uploads/');

  const bucketType = isAuth
    ? 'auth'
    : isUpload
      ? 'upload'
      : isSensitivePublic
        ? 'pub-sensitive'
        : isMediaRead
          ? 'media-read'
          : 'api';
  const limit = isAuth ? 30 : isUpload ? 20 : isSensitivePublic ? 15 : isMediaRead ? 1200 : 240;
  const windowMs = 60 * 1000;
  const key = `${ip}:${bucketType}`;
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
