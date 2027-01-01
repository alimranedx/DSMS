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

  return res.json() as Promise<T>;
}
