export interface AuthUser {
  id: number;
  name: string;
  lastname: string;
  birth_date: string;
  email: string;
  username: string;
}

export interface AuthSession {
  access_token: string;
  token_type: string;
  expires_in: number;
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

// Lee el payload del token (no verifica la firma: eso lo hace el backend;
// acá sólo sirve para saber si la sesión ya expiró).
const decodeTokenPayload = (token: string): { exp?: number } | null => {
  try {
    const part = token.split('.')[1];
    if (!part) return null;
    const normalized = part.replace(/-/g, '+').replace(/_/g, '/');
    const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
    return JSON.parse(atob(padded)) as { exp?: number };
  } catch {
    return null;
  }
};

export const getSession = (): AuthSession | null => {
  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw) as AuthSession;
    if (
      !session?.access_token ||
      !session.user ||
      typeof session.user.username !== 'string' ||
      session.user.username.trim() === ''
    ) {
      return null;
    }
    const payload = decodeTokenPayload(session.access_token);
    if (!payload?.exp || payload.exp * 1000 <= Date.now()) return null;
    return session;
  } catch {
    return null;
  }
};

export const saveSession = (session: AuthSession): void => {
  window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(session));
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

export interface AuthorizedFetchOptions {
  /** Si es false, un 401 no cierra la sesión ni redirige (ej. contraseña actual incorrecta). */
  redirectOnUnauthorized?: boolean;
}

export const authorizedFetch = async (
  input: RequestInfo | URL,
  init?: RequestInit,
  options: AuthorizedFetchOptions = {},
): Promise<Response> => {
  const { redirectOnUnauthorized = true } = options;
  const session = getSession();
  const headers = new Headers(init?.headers);
  if (session?.access_token) {
    headers.set('Authorization', `Bearer ${session.access_token}`);
  }

  const response = await fetch(input, { ...init, headers });

  if (response.status === 401 && redirectOnUnauthorized) {
    const hadSession = clearSession();
    if (hadSession && window.location.pathname !== '/login') {
      window.location.assign('/login');
    }
  }

  return response;
};
