import { useCallback, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
// import { toast } from 'sonner'; // No usado - notificaciones simplificadas

import { useNotify } from '@/hooks/useNotify';
import { useAuthStore } from '@/store/authStore';

/**
 * Hook personalizado para gestión completa de autenticación
 * Unifica la lógica de autenticación, navegación, sesión y utilidades avanzadas
 * Integrado con store global y sistema de notificaciones
 */
export function useAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showSuccess } = useNotify(); // showError y showWarning desactivados - notificaciones simplificadas

  const {
    isAuthenticated,
    user,
    preferences,
    session,
    login: loginAction,
    logout: logoutAction,
    setSession,
    clearSession,
    refreshSession,
    isSessionValid,
    updateUser,
    updatePreferences,
    getToken,
    getExpirationDate,
    getTimeUntilExpiration,
  } = useAuthStore();

  /**
   * Configuración de rutas - usando useMemo para optimizar
   */
  const routeConfig = useMemo(
    () => ({
      protected: ['/dashboard', '/analysis', '/reports', '/settings', '/profile'],
      public: ['/login', '/register', '/forgot-password', '/reset-password', '/'],
    }),
    [],
  );

  /**
   * Verificar si la ruta actual es pública
   */
  const isPublicRoute = useCallback(
    (path: string = location.pathname): boolean => {
      return routeConfig.public.some(route => path === route || (route === '/' && path === '/'));
    },
    [location.pathname, routeConfig.public],
  );

  /**
   * Obtener la URL de redirección después del login
   */
  const getRedirectUrl = useCallback((): string => {
    const from = location.state?.from?.pathname || '/dashboard';
    return isPublicRoute(from) ? '/dashboard' : from;
  }, [location.state, isPublicRoute]);

  /**
   * Login con navegación automática y notificaciones mejoradas
   */
  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      try {
        const success = await loginAction(email, password);
        if (success) {
          const redirectUrl = getRedirectUrl();
          showSuccess('Bienvenido', `Sesión iniciada como ${user?.name || email}`);
          navigate(redirectUrl, { replace: true });
          return true;
        }
        // Si el login falló pero no lanzó error, devolver false sin mostrar notificación
        // El componente mostrará el mensaje apropiado
        return false;
      } catch (error) {
        // Relanzar el error para que el componente lo maneje
        console.error('Login error:', error);
        throw error;
      }
    },
    [loginAction, navigate, showSuccess, getRedirectUrl, user?.name],
  );

  /**
   * Logout con limpieza completa y navegación
   * Por defecto es silencioso (sin notificaciones) para una mejor UX
   */
  const logout = useCallback(
    async (showNotification = false): Promise<void> => {
      try {
        await logoutAction();
        if (showNotification) {
          // Solo UNA notificación si se solicita explícitamente
          showSuccess('Sesión cerrada', 'Has cerrado sesión correctamente');
        }
        navigate('/login', { replace: true });
      } catch (error) {
        console.error('Error during logout:', error);
        // NO mostrar error - logout siempre debe completarse
        // Forzar navegación incluso si hay error
        navigate('/login', { replace: true });
      }
    },
    [logoutAction, navigate, showSuccess],
  );

  /**
   * Verificar si la sesión está por expirar
   */
  const isSessionExpiringSoon = useCallback(
    (warningMinutes: number = 5): boolean => {
      const timeUntilExpiration = getTimeUntilExpiration();
      return timeUntilExpiration > 0 && timeUntilExpiration < warningMinutes * 60 * 1000;
    },
    [getTimeUntilExpiration],
  );

  /**
   * Verificar si la sesión ha expirado
   */
  const isSessionExpired = useCallback((): boolean => {
    return getTimeUntilExpiration() <= 0;
  }, [getTimeUntilExpiration]);

  /**
   * Obtener tiempo restante hasta la expiración (formateado)
   */
  const getTimeUntilExpirationFormatted = useCallback((): string => {
    const timeMs = getTimeUntilExpiration();
    if (timeMs <= 0) return '0m';

    const totalMinutes = Math.floor(timeMs / (1000 * 60));
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    if (hours > 0) {
      return `${hours}h ${minutes}m`;
    }
    return `${minutes}m`;
  }, [getTimeUntilExpiration]);

  /**
   * Renovar sesión automáticamente
   */
  const renewSession = useCallback(async (): Promise<boolean> => {
    try {
      const success = await refreshSession();
      if (success) {
        showSuccess('Sesión renovada', 'Tu sesión ha sido extendida automáticamente');
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error renewing session:', error);
      // NO mostrar warning - demasiado agresivo
      return false;
    }
  }, [refreshSession, showSuccess]);

  /**
   * Verificar protección automática de rutas
   */
  useEffect(() => {
    const currentPath = location.pathname;
    const needsAuth = routeConfig.protected.some(route => currentPath.startsWith(route));

    if (needsAuth && !isAuthenticated) {
      showSuccess('Sesión finalizada');
      navigate('/login', {
        replace: true,
        state: { from: location },
      });
    }
  }, [location, isAuthenticated, navigate, showSuccess, routeConfig.protected]);

  /**
   * Monitoreo automático de expiración de sesión
   * SIMPLIFICADO: Solo hace logout silencioso, sin notificaciones agresivas
   */
  useEffect(() => {
    if (!isAuthenticated || !session) return;

    const checkSessionStatus = () => {
      if (isSessionExpired()) {
        console.warn('⚠️ Sesión expirada - haciendo logout silencioso');
        // NO mostrar notificación - demasiado agresivo
        logout(false); // Logout silencioso
        return;
      }

      // DESACTIVADO: Warning de sesión por expirar
      // Es demasiado intrusivo y molesto para el usuario
      /*
      if (isSessionExpiringSoon(10)) {
        showWarning(
          'Sesión por expirar',
          `Tu sesión expirará en ${getTimeUntilExpirationFormatted()}. ¿Deseas renovarla?`,
        );
      }
      */
    };

    // Verificar inmediatamente
    checkSessionStatus();

    // Verificar cada minuto
    const interval = setInterval(checkSessionStatus, 60000);

    return () => clearInterval(interval);
  }, [
    isAuthenticated,
    session,
    isSessionExpired,
    // isSessionExpiringSoon, // No usado
    // getTimeUntilExpirationFormatted, // No usado
    logout,
    // showError, // No usado
    // showWarning, // No usado
  ]);

  /**
   * Información del usuario computada
   */
  const userInfo = useMemo(
    () => ({
      displayName: user?.name || user?.email || 'Usuario',
      initials: user?.name
        ? user.name
            .split(' ')
            .map(n => n[0])
            .join('')
            .toUpperCase()
        : 'U',
      isAdmin: user?.role === 'admin',
      hasPreferences: !!preferences && Object.keys(preferences).length > 0,
    }),
    [user, preferences],
  );

  /**
   * Estado de la sesión computado
   */
  const sessionInfo = useMemo(
    () => ({
      isActive: isAuthenticated && isSessionValid(),
      timeRemaining: getTimeUntilExpirationFormatted(),
      isExpiringSoon: isSessionExpiringSoon(),
      isExpired: isSessionExpired(),
      expiresAt: session?.expiresAt || null,
      token: session?.token || null,
    }),
    [
      isAuthenticated,
      isSessionValid,
      getTimeUntilExpirationFormatted,
      isSessionExpiringSoon,
      isSessionExpired,
      session,
    ],
  );

  return {
    // Estado de autenticación
    isAuthenticated,
    user,
    preferences,
    session,
    userInfo,
    sessionInfo,

    // Acciones principales
    login,
    logout,

    // Gestión de sesión
    setSession,
    clearSession,
    refreshSession,
    renewSession,
    isSessionValid,
    isSessionExpiringSoon,
    isSessionExpired,

    // Gestión de usuario
    updateUser,
    updatePreferences,

    // Utilidades de ruta
    isPublicRoute,
    getRedirectUrl,

    // Utilidades de tiempo
    getToken,
    getExpirationDate,
    getTimeUntilExpiration,
    getTimeUntilExpirationFormatted,
  };
}
