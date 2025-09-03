import { useCallback, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'sonner';

import { useNotificationContext } from '@/contexts/NotificationContext';
import { useAuthStore } from '@/store/authStore';

/**
 * Hook personalizado para gestión completa de autenticación
 * Unifica la lógica de autenticación, navegación, sesión y utilidades avanzadas
 * Integrado con store global y sistema de notificaciones
 */
export function useAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const { showSuccess, showError, showWarning } = useNotificationContext();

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
          toast.success('Sesión iniciada exitosamente');
          navigate(redirectUrl, { replace: true });
          return true;
        }
        return false;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Error al iniciar sesión';
        showError('Error de autenticación', errorMessage);
        toast.error(errorMessage);
        console.error('Login error:', error);
        return false;
      }
    },
    [loginAction, navigate, showSuccess, showError, getRedirectUrl, user?.name],
  );

  /**
   * Logout con limpieza completa y navegación
   */
  const logout = useCallback(
    async (showNotification = true): Promise<void> => {
      try {
        await logoutAction();
        if (showNotification) {
          showSuccess('Sesión cerrada', 'Has cerrado sesión correctamente');
          toast.success('Sesión cerrada exitosamente');
        }
        navigate('/login', { replace: true });
      } catch (error) {
        console.error('Error during logout:', error);
        showError('Error al cerrar sesión', 'Ocurrió un problema al cerrar la sesión');
        toast.error('Error al cerrar sesión');
        // Forzar navegación incluso si hay error
        navigate('/login', { replace: true });
      }
    },
    [logoutAction, navigate, showSuccess, showError],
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
      showWarning('Advertencia', 'No se pudo renovar la sesión automáticamente');
      return false;
    }
  }, [refreshSession, showSuccess, showWarning]);

  /**
   * Verificar protección automática de rutas
   */
  useEffect(() => {
    const currentPath = location.pathname;
    const needsAuth = routeConfig.protected.some(route => currentPath.startsWith(route));

    if (needsAuth && !isAuthenticated) {
      showWarning('Acceso restringido', 'Debes iniciar sesión para acceder a esta página');
      navigate('/login', {
        replace: true,
        state: { from: location },
      });
    }
  }, [location, isAuthenticated, navigate, showWarning, routeConfig.protected]);

  /**
   * Monitoreo automático de expiración de sesión
   */
  useEffect(() => {
    if (!isAuthenticated || !session) return;

    const checkSessionStatus = () => {
      if (isSessionExpired()) {
        showError('Sesión expirada', 'Tu sesión ha expirado. Por favor, inicia sesión nuevamente.');
        logout(false); // No mostrar notificación de logout ya que mostramos la de expiración
        return;
      }

      if (isSessionExpiringSoon(10)) {
        // 10 minutos de advertencia
        showWarning(
          'Sesión por expirar',
          `Tu sesión expirará en ${getTimeUntilExpirationFormatted()}. ¿Deseas renovarla?`,
        );
      }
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
    isSessionExpiringSoon,
    getTimeUntilExpirationFormatted,
    logout,
    showError,
    showWarning,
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
