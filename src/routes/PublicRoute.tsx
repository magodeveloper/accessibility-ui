/**
 * @fileoverview Componente de ruta pública para usuarios no autenticados
 * @description Redirige al dashboard si el usuario ya está autenticado,
 * de lo contrario permite acceso a rutas públicas como login y registro.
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
 * Props para el componente PublicRoute
 */
interface PublicRouteProps {
  /** Ruta de redirección cuando ya está autenticado */
  redirectTo?: string;
  /** Permitir acceso incluso si está autenticado */
  allowAuthenticated?: boolean;
  /** Mensaje personalizado de bienvenida */
  welcomeMessage?: string;
  /** Clave de traducción personalizada para el mensaje de bienvenida */
  welcomeMessageKey?: string;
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
 * @param welcomeMessage - Mensaje personalizado de bienvenida
 * @param welcomeMessageKey - Clave de traducción para el mensaje
 * @returns Outlet para rutas hijas o Navigate para redirección
 */
export const PublicRoute = memo<PublicRouteProps>(
  ({ redirectTo = '/', allowAuthenticated = false, welcomeMessage, welcomeMessageKey }) => {
    const { isAuthenticated, user } = useAuthStore();
    const location = useLocation();
    const { getPublicRouteWelcomeMessage } = useRouteTranslations();

    // Memoizar el elemento de navegación para optimizar rendimiento
    const navigationElement = useMemo(() => {
      if (isAuthenticated && !allowAuthenticated) {
        // Si está autenticado y no se permite, redirigir
        const destination = (location.state as { from?: string } | null)?.from || redirectTo;

        // Usar el hook personalizado para obtener el mensaje de bienvenida
        const message = getPublicRouteWelcomeMessage({
          userName: user?.name,
          message: welcomeMessage,
          messageKey: welcomeMessageKey,
        });

        return (
          <Navigate
            to={destination}
            replace
            state={{
              message,
              fromPublicRoute: true,
              user: user?.name || 'Usuario',
            }}
          />
        );
      }
      return null;
    }, [
      isAuthenticated,
      allowAuthenticated,
      redirectTo,
      location.state,
      user,
      welcomeMessage,
      welcomeMessageKey,
      getPublicRouteWelcomeMessage,
    ]);

    // Si debe redirigir, mostrar navegación
    if (navigationElement) {
      return navigationElement;
    }

    // Renderizar rutas hijas con contexto del usuario
    return <Outlet context={{ user: isAuthenticated ? user : null }} />;
  },
);

PublicRoute.displayName = 'PublicRoute';
