export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public issues?: Array<{ path: string; message: string }>,
  ) {
    super(message);
  }
}

/**
 * Rarely-changing reference GET endpoints cached in browser memory (30s TTL).
 * Any successful POST/PATCH/PUT/DELETE automatically clears the cache so edits
 * are immediately visible everywhere without stale reads.
 */
const CACHEABLE_PATHS = [
  '/erp/academics',
  '/erp/staff/role-options',
  '/erp/exams',
  '/b2/holidays',
  '/rbac/roles',
  '/rbac/permissions',
  '/rbac/scope-options',
  '/public/admissions',
];
const CACHE_TTL_MS = 30_000;

const responseCache = new Map<string, { data: unknown; expiresAt: number }>();
const inflightRequests = new Map<string, Promise<unknown>>();

export function invalidateApiCache(prefix?: string) {
  if (!prefix) {
    responseCache.clear();
    return;
  }
  for (const key of responseCache.keys()) {
    if (key.startsWith(prefix)) responseCache.delete(key);
  }
}

function isCacheableGet(path: string, method: string): boolean {
  if (method !== 'GET') return false;
  return CACHEABLE_PATHS.some((base) => path === base || path.startsWith(`${base}?`));
}

function formatFieldName(path: string): string {
  if (!path) return '';
  return path
    .split('.')
    .pop()!
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const method = (options.method || 'GET').toUpperCase();
  const useCache = typeof window !== 'undefined' && isCacheableGet(path, method);

  if (useCache) {
    const cached = responseCache.get(path);
    if (cached && cached.expiresAt > Date.now()) {
      return cached.data as T;
    }
    const pending = inflightRequests.get(path);
    if (pending) {
      return pending as Promise<T>;
    }
  }

  const doFetch = async (): Promise<T> => {
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
    });

    if (!res.ok) {
      let body: { message?: string | string[]; issues?: Array<{ path: string; message: string }> } = {};
      try {
        body = await res.json();
      } catch {
        // ignore non-json error
      }
      const baseMsg = Array.isArray(body.message)
        ? body.message.join(', ')
        : body.message || `Request failed (${res.status})`;

      const msg =
        body.issues && body.issues.length > 0
          ? body.issues
              .map((i) => {
                const field = formatFieldName(i.path);
                return field ? `${field}: ${i.message}` : i.message;
              })
              .join(' • ')
          : baseMsg;

      throw new ApiError(res.status, msg, body.issues);
    }

    const data = (await res.json()) as T;
    if (useCache) {
      responseCache.set(path, { data, expiresAt: Date.now() + CACHE_TTL_MS });
    } else if (method !== 'GET' && typeof window !== 'undefined') {
      // Any mutation clears cached reference data so subsequent reads are always fresh
      invalidateApiCache();
    }
    return data;
  };

  if (!useCache) {
    return doFetch();
  }

  const promise = doFetch().finally(() => {
    inflightRequests.delete(path);
  });
  inflightRequests.set(path, promise);
  return promise;
}

/**
 * Resolves a stored media URL (e.g. `/uploads/avatars/uuid.webp`) to the authenticated API URL.
 */
export function resolveMediaUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  // Only allow safe raster data URIs (never SVG or HTML)
  if (/^data:image\/(png|jpeg|webp);base64,/i.test(url)) {
    return url;
  }
  if (url.startsWith('data:') || url.startsWith('javascript:')) {
    return null;
  }
  return `${API_URL}${url.startsWith('/') ? '' : '/'}${url}`;
}

/**
 * Multipart file upload helper preserving FormData boundary and cookies.
 */
export async function apiUpload<T>(path: string, formData: FormData): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    credentials: 'include',
    body: formData,
  });

  if (!res.ok) {
    let body: { message?: string | string[] } = {};
    try {
      body = await res.json();
    } catch {
      // ignore non-json
    }
    const msg = Array.isArray(body.message)
      ? body.message.join(', ')
      : body.message || `Upload failed (${res.status})`;
    throw new ApiError(res.status, msg);
  }

  const data = (await res.json()) as T;
  if (typeof window !== 'undefined') invalidateApiCache();
  return data;
}
