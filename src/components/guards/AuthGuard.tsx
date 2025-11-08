import { memo, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Navigate, useLocation } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';

interface AuthGuardProps {
  /**
   * Contenido protegido que se renderiza solo si el usuario está autenticado
   */
  children: ReactNode;
  /**
   * Ruta de redirección personalizada cuando no está autenticado
   * @default '/login'
   */
  redirectTo?: string;
  /**
   * Mensaje personalizado para logs cuando la sesión expira
   */
  sessionExpiredMessage?: string;
  /**
   * Callback ejecutado cuando la sesión expira
   */
  onSessionExpired?: () => void;
}

interface GuestGuardProps {
  /**
   * Contenido que se renderiza solo si el usuario NO está autenticado
   */
  children: ReactNode;
  /**
   * Ruta de redirección personalizada cuando está autenticado
   * @default '/dashboard'
   */
  redirectTo?: string;
}

/**
 * Guard optimizado para proteger rutas que requieren autenticación
 * Valida el estado de autenticación y la vigencia de la sesión
 */
const AuthGuard = memo<AuthGuardProps>(
  ({ children, redirectTo = '/login', sessionExpiredMessage, onSessionExpired }) => {
    const { isAuthenticated, isSessionValid } = useAuth();
    const location = useLocation();
    const { t } = useTranslation();

    // Callback memoizado para manejar expiración de sesión
    const handleSessionExpired = useCallback(() => {
      const message =
        sessionExpiredMessage ||
        t('session.expired', 'Tu sesión ha expirado. Por favor inicia sesión nuevamente.');
      console.warn('Session expired:', message);

      if (onSessionExpired) {
        onSessionExpired();
      }
    }, [sessionExpiredMessage, onSessionExpired, t]);

    // Verificar si la sesión es válida cada vez que cambia el estado
    useEffect(() => {
      if (isAuthenticated && !isSessionValid()) {
        handleSessionExpired();
      }
    }, [isAuthenticated, isSessionValid, handleSessionExpired]);

    // Estado memoizado de validación completa
    const isValidSession = useMemo(() => {
      return isAuthenticated && isSessionValid();
    }, [isAuthenticated, isSessionValid]);

    // Objeto memoizado para el state del Navigate
    // Usar useState con lazy initializer para timestamp (solo se ejecuta una vez)
    const [routeTimestamp] = useState(() => Date.now());

    const navigationState = useMemo(
      () => ({
        from: location.pathname,
        timestamp: routeTimestamp,
      }),
      [location.pathname, routeTimestamp],
    ); // Si no está autenticado o la sesión no es válida, redirigir
    if (!isValidSession) {
      return (
        <Navigate
          to={redirectTo}
          state={navigationState}
          replace
          aria-label={t('auth.redirectingToLogin', 'Redirigiendo al login')}
        />
      );
    }

    return <>{children}</>;
  },
);

/**
 * Guard optimizado inverso para rutas que solo deben ser accesibles cuando NO estás autenticado
 * Útil para páginas como login, registro, etc.
 */
const GuestGuard = memo<GuestGuardProps>(({ children, redirectTo = '/dashboard' }) => {
  const { isAuthenticated, isSessionValid } = useAuth();
  const { t } = useTranslation();

  // Estado memoizado de validación completa
  const isValidSession = useMemo(() => {
    return isAuthenticated && isSessionValid();
  }, [isAuthenticated, isSessionValid]);

  // Si está autenticado y la sesión es válida, redirigir al dashboard
  if (isValidSession) {
    return (
      <Navigate
        to={redirectTo}
        replace
        aria-label={t('auth.redirectingToDashboard', 'Redirigiendo al dashboard')}
      />
    );
  }

  return <>{children}</>;
});

// Asignar displayName para mejor debugging
AuthGuard.displayName = 'AuthGuard';
GuestGuard.displayName = 'GuestGuard';

export { AuthGuard, GuestGuard };
