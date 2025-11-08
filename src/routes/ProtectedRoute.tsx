/**
 * @fileoverview Componente de ruta protegida para usuarios autenticados
 * @description Redirige a la página de login si el usuario no está autenticado,
 * de lo contrario renderiza las rutas hijas protegidas.
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import { memo, useMemo } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';

// ===============================
// INTERFACES
// ===============================

/**
 * Props para el componente ProtectedRoute
 */
interface ProtectedRouteProps {
  /** Ruta de redirección cuando no está autenticado */
  redirectTo?: string;
}

// ===============================
// COMPONENTE PRINCIPAL
// ===============================

/**
 * Componente de ruta protegida
 * Verifica la autenticación del usuario y redirige si es necesario
 *
 * @param redirectTo - Ruta de destino para redirección (default: "/login")
 * @returns Outlet para rutas hijas o Navigate para redirección
 */
export const ProtectedRoute = memo<ProtectedRouteProps>(({ redirectTo = '/login' }) => {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  // Memoizar el estado de redirección para evitar re-renderizados innecesarios
  const navigationElement = useMemo(() => {
    if (!isAuthenticated) {
      return (
        <Navigate
          to={redirectTo}
          replace
          state={{
            from: location.pathname,
          }}
        />
      );
    }
    return null;
  }, [isAuthenticated, redirectTo, location.pathname]);

  // Si no está autenticado, mostrar redirección
  if (navigationElement) {
    return navigationElement;
  }

  // Si está autenticado, renderizar las rutas hijas
  return <Outlet context={{ user }} />;
});

ProtectedRoute.displayName = 'ProtectedRoute';
