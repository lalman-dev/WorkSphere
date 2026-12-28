const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000').replace(/\/$/, '');
const TOKEN_KEY = 'worksphere.access-token';

let accessToken = sessionStorage.getItem(TOKEN_KEY);

export function setAccessToken(token: string | null): void {
  accessToken = token;
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

export function hasAccessToken(): boolean {
  return Boolean(accessToken);
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers);
  headers.set('Accept', 'application/json');

  if (init.body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  if (accessToken) {
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch {
    throw new Error('Cannot reach the WorkSphere API. Check that the backend is running.');
  }

  if (!response.ok) {
    if (response.status === 401 && !['/login', '/register'].includes(window.location.pathname)) {
      setAccessToken(null);
      window.location.assign('/login');
    }
    const body = (await response.json().catch(() => null)) as {
      detail?: string;
      title?: string;
      errors?: Record<string, string[]>;
    } | null;
    const validationMessage = Object.values(body?.errors ?? {}).flat().join(' ');
    throw new Error(body?.detail ?? (validationMessage || body?.title || `Request failed (${response.status}).`));
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'POST', body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PUT', body: JSON.stringify(body) }),
  patch: <T>(path: string, body: unknown) =>
    request<T>(path, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
};
