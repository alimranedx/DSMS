const DEV_FALLBACK_SECRET = 'dev-ais-access-secret-change-in-production-32chars';

/**
 * Returns JWT_ACCESS_SECRET safely:
 * - In production, refuses to start or verify if missing, weak (<32 chars), or still using the dev template value.
 * - In local dev/test, permits the documented dev fallback.
 */
export function getJwtAccessSecret(): string {
  const secret = process.env.JWT_ACCESS_SECRET?.trim();
  const isProd = process.env.NODE_ENV === 'production';

  if (isProd) {
    if (!secret || secret.length < 32 || secret === DEV_FALLBACK_SECRET) {
      throw new Error(
        'SECURITY ERROR: JWT_ACCESS_SECRET must be set to a strong unique secret (min 32 chars) in production.',
      );
    }
    return secret;
  }

  return secret || DEV_FALLBACK_SECRET;
}
