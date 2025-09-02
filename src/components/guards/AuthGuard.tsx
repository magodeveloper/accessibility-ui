import React, { useEffect } from 'react';
import { Navigate, useLocation } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';

interface AuthGuardProps {
  children: React.ReactNode;
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { isAuthenticated, isSessionValid } = useAuth();
  const location = useLocation();

  // Verificar si la sesión es válida cada vez que el componente se renderiza
  useEffect(() => {
    if (isAuthenticated && !isSessionValid()) {
      // La sesión ha expirado, redirigir al login
      console.warn('Session expired, redirecting to login');
    }
  }, [isAuthenticated, isSessionValid]);

  // Si no está autenticado o la sesión no es válida, redirigir al login
  if (!isAuthenticated || !isSessionValid()) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }

  return <>{children}</>;
}

// Guard inverso para rutas que solo deben ser accesibles cuando NO estás autenticado
interface GuestGuardProps {
  children: React.ReactNode;
}

export function GuestGuard({ children }: GuestGuardProps) {
  const { isAuthenticated, isSessionValid } = useAuth();

  // Si está autenticado y la sesión es válida, redirigir al dashboard
  if (isAuthenticated && isSessionValid()) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}
