/**
 * Minimal fetch-based API client for the FreeFireServer auth backend.
 * Mirrors the behavior of the original inline `fetch()` calls
 * (same-origin credentials, JSON bodies) while centralizing base URL,
 * headers, and error handling.
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? '/api';

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.payload = payload;
  }
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, headers, ...rest } = options;

  const response = await fetch(`${BASE_URL}${path}`, {
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    ...rest,
  });

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    // Some endpoints (e.g. mark-complete) may return an empty body.
  }

  if (!response.ok) {
    let message = 'Request failed.';
    if (data && typeof data === 'object') {
      const obj = data as { error?: unknown; message?: unknown };
      if (obj.error) message = String(obj.error);
      else if (obj.message) message = String(obj.message);
    }
    throw new ApiError(message, response.status, data);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: 'GET' }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, { ...options, method: 'POST', body }),
};
