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
};

export const clearSession = (): void => {
  window.localStorage.removeItem(AUTH_STORAGE_KEY);
};

export const isAuthenticated = (): boolean => getSession() !== null;

export const getCurrentUser = (): AuthUser | null => getSession()?.user ?? null;
