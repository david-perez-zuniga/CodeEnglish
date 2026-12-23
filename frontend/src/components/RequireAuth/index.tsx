import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { bootstrapSession, isAuthenticated } from '../../utils/auth';

// Protege las rutas privadas: sin sesión redirige al login. Si no hay usuario
// en cache pero las cookies de sesión siguen vivas, recupera la sesión con
// /auth/me (y /auth/refresh) antes de decidir.
export const RequireAuth = () => {
  const [authed, setAuthed] = useState(() => isAuthenticated());
  const [checking, setChecking] = useState(() => !isAuthenticated());

  useEffect(() => {
    if (authed) return;
    let cancelled = false;
    const run = async () => {
      const user = await bootstrapSession();
      if (cancelled) return;
      setAuthed(user !== null);
      setChecking(false);
    };
    void run();
    return () => {
      cancelled = true;
    };
  }, [authed]);

  if (!authed) {
    if (checking) return null;
    return <Navigate to="/login" replace />;
  }
  return <Outlet />;
};
