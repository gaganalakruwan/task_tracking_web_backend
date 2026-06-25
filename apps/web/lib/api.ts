import { auth } from './auth';

const BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api';

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = auth.getAccessToken();

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(init.headers as Record<string, string>),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };

  const res = await fetch(`${BASE}${path}`, { ...init, headers });

  if (res.status === 401) {
    const refreshToken = auth.getRefreshToken();

    if (refreshToken) {
      const refreshRes = await fetch(`${BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });

      if (refreshRes.ok) {
        const data = await refreshRes.json() as { accessToken: string; refreshToken: string };
        auth.setTokens(data.accessToken, data.refreshToken);

        const retryRes = await fetch(`${BASE}${path}`, {
          ...init,
          headers: { ...headers, Authorization: `Bearer ${data.accessToken}` },
        });

        if (!retryRes.ok) {
          const err = await retryRes.json().catch(() => ({})) as { message?: string };
          throw new Error(err.message ?? 'Request failed');
        }

        return retryRes.json() as Promise<T>;
      }
    }

    auth.clear();
    if (typeof window !== 'undefined') window.location.href = '/login';
    throw new Error('Unauthorized');
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({})) as { message?: string };
    throw new Error(err.message ?? `HTTP ${res.status}`);
  }

  return res.json() as Promise<T>;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
};
