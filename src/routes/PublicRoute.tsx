/**
 * @fileoverview Componente de ruta pública para usuarios no autenticados
 * @description Redirige al dashboard si el usuario ya está autenticado,
 * de lo contrario permite acceso a rutas públicas como login y registro.
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import type { ReactNode } from 'react';
import { memo, useMemo } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useAuth } from '@/hooks/useAuth';

// ===============================
// INTERFACES
// ===============================

/**
 * Props para el componente PublicRoute
 */
interface PublicRouteProps {
  /** Ruta de redirección cuando ya está autenticado */
  redirectTo?: string;
  /** Permitir acceso incluso si está autenticado */
  allowAuthenticated?: boolean;
  /** Componentes hijos a renderizar */
  children?: ReactNode;
}

// ===============================
// COMPONENTE PRINCIPAL
// ===============================

/**
 * Componente de ruta pública
 * Controla el acceso a rutas públicas basado en el estado de autenticación
 *
 * @param redirectTo - Ruta de destino para usuarios autenticados (default: "/")
 * @param allowAuthenticated - Permite acceso a usuarios autenticados
 * @param children - Componentes hijos a renderizar (si no se usa Outlet)
 * @returns Children, Outlet para rutas hijas o Navigate para redirección
 */
export const PublicRoute = memo<PublicRouteProps>(
  ({ redirectTo = '/', allowAuthenticated = false, children }) => {
    const { isAuthenticated, user } = useAuth();
    const location = useLocation();

    // Memoizar el elemento de navegación para optimizar rendimiento
    const navigationElement = useMemo(() => {
      if (isAuthenticated && !allowAuthenticated) {
        // Si está autenticado y no se permite, redirigir
        const destination = (location.state as { from?: string } | null)?.from || redirectTo;

        return (
          <Navigate
            to={destination}
            replace
            state={{
              fromPublicRoute: true,
              user: user?.name || 'Usuario',
            }}
          />
        );
      }
      return null;
    }, [isAuthenticated, allowAuthenticated, redirectTo, location.state, user]);

    // Si debe redirigir, mostrar navegación
    if (navigationElement) {
      return navigationElement;
    }

    // Si hay children, renderizarlos directamente
    // De lo contrario, usar Outlet para rutas anidadas
    return children ? (
      <>{children}</>
    ) : (
      <Outlet context={{ user: isAuthenticated ? user : null }} />
    );
  },
);

PublicRoute.displayName = 'PublicRoute';
