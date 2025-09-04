/**
 * @fileoverview Componente de ruta protegida para usuarios autenticados
 * @description Redirige a la página de login si el usuario no está autenticado,
 * de lo contrario renderiza las rutas hijas protegidas.
 *
 * @author AccessibilityApp Team
 * @version 2.0.0
 */

import { memo, useMemo } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

import { useRouteTranslations } from '@/hooks/useRouteTranslations';
import { useAuthStore } from '@/store/authStore';

// ===============================
// INTERFACES
// ===============================

/**
 * Props para el componente ProtectedRoute
 */
interface ProtectedRouteProps {
  /** Ruta de redirección cuando no está autenticado */
  redirectTo?: string;
  /** Mensaje personalizado para mostrar durante la redirección */
  redirectMessage?: string;
  /** Clave de traducción personalizada para el mensaje */
  redirectMessageKey?: string;
}

// ===============================
// COMPONENTE PRINCIPAL
// ===============================

/**
 * Componente de ruta protegida
 * Verifica la autenticación del usuario y redirige si es necesario
 *
 * @param redirectTo - Ruta de destino para redirección (default: "/login")
 * @param redirectMessage - Mensaje personalizado para la redirección
 * @param redirectMessageKey - Clave de traducción para el mensaje
 * @returns Outlet para rutas hijas o Navigate para redirección
 */
export const ProtectedRoute = memo<ProtectedRouteProps>(
  ({ redirectTo = '/login', redirectMessage, redirectMessageKey }) => {
    const { isAuthenticated, user } = useAuthStore();
    const location = useLocation();
    const { getProtectedRouteMessage } = useRouteTranslations();

    // Memoizar el estado de redirección para evitar re-renderizados innecesarios
    const navigationElement = useMemo(() => {
      if (!isAuthenticated) {
        // Usar el hook personalizado para obtener el mensaje
        const message = getProtectedRouteMessage({
          message: redirectMessage,
          messageKey: redirectMessageKey,
        });

        return (
          <Navigate
            to={redirectTo}
            replace
            state={{
              from: location.pathname,
              message,
              translationKey: 'auth.routes.redirectingFrom',
              translationParams: { path: location.pathname },
            }}
          />
        );
      }
      return null;
    }, [
      isAuthenticated,
      redirectTo,
      location.pathname,
      redirectMessage,
      redirectMessageKey,
      getProtectedRouteMessage,
    ]);

    // Si no está autenticado, mostrar redirección
    if (navigationElement) {
      return navigationElement;
    }

    // Si está autenticado, renderizar las rutas hijas
    return <Outlet context={{ user }} />;
  },
);

ProtectedRoute.displayName = 'ProtectedRoute';
