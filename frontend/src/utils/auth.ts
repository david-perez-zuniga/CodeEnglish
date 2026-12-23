import { API } from './api';

export interface AuthUser {
  id: number;
  name: string;
  lastname: string;
  birth_date: string;
  email: string;
  username: string;
}

// La sesión se guarda en cookies HttpOnly que el navegador envía solas; en
// localStorage sólo queda el usuario público (para el sidebar y el scope de
// progreso por usuario), nunca tokens.
export interface AuthSession {
  user: AuthUser;
}

export const AUTH_STORAGE_KEY = 'codeenglish_auth';

type SessionListener = () => void;

const sessionListeners = new Set<SessionListener>();

const notifySessionChange = (): void => {
  for (const listener of sessionListeners) {
    listener();
  }
};

export const subscribeSession = (listener: SessionListener): (() => void) => {
  sessionListeners.add(listener);
  return () => {
    sessionListeners.delete(listener);
  };
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null;

const parseAuthUser = (value: unknown): AuthUser | null => {
  if (!isRecord(value)) return null;
  if (typeof value.id !== 'number' || typeof value.username !== 'string') return null;
  const username = value.username.trim();
  if (username === '') return null;
  return {
    id: value.id,
    username,
    name: typeof value.name === 'string' ? value.name : '',
    lastname: typeof value.lastname === 'string' ? value.lastname : '',
    birth_date: typeof value.birth_date === 'string' ? value.birth_date : '',
    email: typeof value.email === 'string' ? value.email : '',
  };
};

export const getSession = (): AuthSession | null => {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return null;
    const user = parseAuthUser(parsed.user);
    if (!user) return null;
    return { user };
  } catch {
    return null;
  }
};

export const saveSession = (session: AuthSession): void => {
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ user: session.user }));
  notifySessionChange();
};

export const clearSession = (): boolean => {
  // Solo notifica si había sesión: evita bucles de refetch cuando varios
  // pedidos responden 401 y cada uno limpia la sesión.
  const hadSession = window.localStorage.getItem(AUTH_STORAGE_KEY) !== null;
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
  if (hadSession) notifySessionChange();
  return hadSession;
};

export const isAuthenticated = (): boolean => getSession() !== null;

export const getCurrentUser = (): AuthUser | null => getSession()?.user ?? null;

export const getUserScope = (): string => {
  const username = getSession()?.user.username.trim().toLowerCase();
  return username ? username : 'guest';
};

// Una sola petición de refresh aunque varias respuestas 401 lleguen a la vez.
let refreshPromise: Promise<AuthUser | null> | null = null;

const requestRefresh = async (): Promise<AuthUser | null> => {
  try {
    const response = await fetch(API.auth.refresh, {
      method: 'POST',
      credentials: 'include',
    });
    if (!response.ok) return null;
    const payload: unknown = await response.json();
    const user = isRecord(payload) ? parseAuthUser(payload.user) : null;
    if (!user) return null;
    saveSession({ user });
    return user;
  } catch {
    return null;
  }
};

export const refreshSession = (): Promise<AuthUser | null> => {
  if (!refreshPromise) {
    refreshPromise = requestRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
};

// Recupera la sesión al cargar la app: prueba /auth/me con las cookies y, si el
// access token ya venció, renueva con /auth/refresh.
export const bootstrapSession = async (): Promise<AuthUser | null> => {
  try {
    const response = await fetch(API.auth.me, { credentials: 'include' });
    if (response.ok) {
      const payload: unknown = await response.json();
      const user = parseAuthUser(payload);
      if (user) {
        saveSession({ user });
        return user;
      }
      return null;
    }
    if (response.status === 401) {
      return await refreshSession();
    }
    return null;
  } catch {
    return null;
  }
};

// Cierre de sesión: el backend borra las cookies HttpOnly y se limpia el cache local.
export const logout = async (): Promise<void> => {
  try {
    await fetch(API.auth.logout, { method: 'POST', credentials: 'include' });
  } catch {
    // Aunque falle la red, la sesión local se limpia igual.
  }
  clearSession();
};

export interface AuthorizedFetchOptions {
  /** Si es false, un 401 no redirige al login (ej. contraseña actual incorrecta). */
  redirectOnUnauthorized?: boolean;
}

export const authorizedFetch = async (
  input: RequestInfo | URL,
  init?: RequestInit,
  options: AuthorizedFetchOptions = {},
): Promise<Response> => {
  const { redirectOnUnauthorized = true } = options;

  const doFetch = (): Promise<Response> =>
    fetch(input, {
      ...init,
      credentials: 'include',
      headers: new Headers(init?.headers),
    });

  let response = await doFetch();
  if (response.status !== 401) return response;

  // Access token vencido (15 min): renovar en silencio con la cookie refresh y
  // reintentar una sola vez la petición original.
  const refreshed = await refreshSession();
  if (refreshed) {
    response = await doFetch();
    if (response.status !== 401) return response;
  }

  if (redirectOnUnauthorized) {
    clearSession();
    if (window.location.pathname !== '/login') {
      window.location.assign('/login');
    }
  }
  return response;
};
