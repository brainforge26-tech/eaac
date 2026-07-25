/**
 * Base API helper — thin wrapper around fetch with automatic token refresh.
 */

const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api";

// Token storage keys
const TOKEN_KEY = 'bf_access_token';
const REFRESH_TOKEN_KEY = 'bf_refresh_token';

/**
 * Get stored access token from localStorage
 */
export function getAccessToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Store access token in localStorage
 */
export function setAccessToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
}

/**
 * Remove access token from localStorage
 */
export function removeAccessToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
}

/**
 * Get stored refresh token from localStorage
 */
export function getRefreshToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

/**
 * Store refresh token in localStorage
 */
export function setRefreshToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

/**
 * Remove refresh token from localStorage
 */
export function removeRefreshToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(REFRESH_TOKEN_KEY);
}

// Session Expiration Listener
type SessionExpiredCallback = () => void;
let sessionExpiredCallback: SessionExpiredCallback | null = null;

export function setSessionExpiredHandler(handler: SessionExpiredCallback) {
  sessionExpiredCallback = handler;
}

let isSessionExpiring = false;

export function handleGlobalLogout() {
  removeAccessToken();
  removeRefreshToken();
  if (sessionExpiredCallback && !isSessionExpiring) {
    isSessionExpiring = true;
    try {
      sessionExpiredCallback();
    } finally {
      setTimeout(() => {
        isSessionExpiring = false;
      }, 2000);
    }
  }
}

// Token Refresh Queue Mechanism to prevent multiple parallel refresh requests
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (token: string) => void;
  reject: (err: any) => void;
}> = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((promise) => {
    if (error) {
      promise.reject(error);
    } else if (token) {
      promise.resolve(token);
    }
  });
  failedQueue = [];
};

async function performTokenRefresh(): Promise<string> {
  const refreshToken = getRefreshToken();

  const res = await fetch(`${BASE_URL}/auth/refresh-token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ refreshToken }),
    credentials: "include",
  });

  if (!res.ok) {
    throw new Error("Refresh token expired");
  }

  const json = await res.json();
  const newToken = json.data?.accessToken;

  if (!newToken) {
    throw new Error("No access token returned");
  }

  setAccessToken(newToken);
  return newToken;
}

export interface ApiResponse<T> {
  success: boolean;
  statusCode: number;
  message: string;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
  };
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const isAuthEndpoint =
    path.startsWith('/auth/login') ||
    path.startsWith('/auth/register') ||
    path.startsWith('/auth/refresh-token') ||
    path.startsWith('/auth/logout');

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };

  const token = getAccessToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  // Handle 401 Unauthorized with Token Refresh Queue
  if (res.status === 401 && !isAuthEndpoint) {
    if (isRefreshing) {
      try {
        const newToken = await new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        });

        headers["Authorization"] = `Bearer ${newToken}`;
        res = await fetch(`${BASE_URL}${path}`, {
          ...options,
          headers,
          credentials: "include",
        });
      } catch (err) {
        handleGlobalLogout();
        throw new Error("Your session has expired. Please log in again.");
      }
    } else {
      isRefreshing = true;
      try {
        const newToken = await performTokenRefresh();
        isRefreshing = false;
        processQueue(null, newToken);

        headers["Authorization"] = `Bearer ${newToken}`;
        res = await fetch(`${BASE_URL}${path}`, {
          ...options,
          headers,
          credentials: "include",
        });
      } catch (refreshErr) {
        isRefreshing = false;
        processQueue(refreshErr, null);
        handleGlobalLogout();
        throw new Error("Your session has expired. Please log in again.");
      }
    }
  }

  if (!res.ok) {
    let message = `Request failed: ${res.status} ${res.statusText}`;

    try {
      const err = await res.json();
      message = err?.message ?? message;
    } catch {}

    if (res.status === 401 && !isAuthEndpoint) {
      handleGlobalLogout();
    }

    throw new Error(message);
  }

  return res.json() as Promise<ApiResponse<T>>;
}

export function apiGet<T>(path: string) {
  return apiFetch<T>(path, {
    method: "GET",
  });
}

export function apiPost<T>(path: string, body: unknown) {
  return apiFetch<T>(path, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function apiPut<T>(path: string, body: unknown) {
  return apiFetch<T>(path, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

export function apiPatch<T>(path: string, body: unknown) {
  return apiFetch<T>(path, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

export function apiDelete<T>(path: string) {
  return apiFetch<T>(path, {
    method: "DELETE",
  });
}

export async function apiFetchFormData<T>(
  path: string,
  method: "POST" | "PUT" | "PATCH",
  body: FormData
): Promise<ApiResponse<T>> {
  const isAuthEndpoint =
    path.startsWith('/auth/login') ||
    path.startsWith('/auth/register') ||
    path.startsWith('/auth/refresh-token') ||
    path.startsWith('/auth/logout');

  const headers: Record<string, string> = {};

  const token = getAccessToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  let res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body,
    credentials: "include",
  });

  // Handle 401 Unauthorized with Token Refresh Queue for FormData requests
  if (res.status === 401 && !isAuthEndpoint) {
    if (isRefreshing) {
      try {
        const newToken = await new Promise<string>((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        });

        headers["Authorization"] = `Bearer ${newToken}`;
        res = await fetch(`${BASE_URL}${path}`, {
          method,
          headers,
          body,
          credentials: "include",
        });
      } catch (err) {
        handleGlobalLogout();
        throw new Error("Your session has expired. Please log in again.");
      }
    } else {
      isRefreshing = true;
      try {
        const newToken = await performTokenRefresh();
        isRefreshing = false;
        processQueue(null, newToken);

        headers["Authorization"] = `Bearer ${newToken}`;
        res = await fetch(`${BASE_URL}${path}`, {
          method,
          headers,
          body,
          credentials: "include",
        });
      } catch (refreshErr) {
        isRefreshing = false;
        processQueue(refreshErr, null);
        handleGlobalLogout();
        throw new Error("Your session has expired. Please log in again.");
      }
    }
  }

  if (!res.ok) {
    let message = `Request failed: ${res.status} ${res.statusText}`;

    try {
      const err = await res.json();
      message = err?.message ?? message;
    } catch {}

    if (res.status === 401 && !isAuthEndpoint) {
      handleGlobalLogout();
    }

    throw new Error(message);
  }

  return res.json() as Promise<ApiResponse<T>>;
}