/**
 * @fileoverview Hook de autenticación centralizado con gestión de sesión
 * @author AccessibilityApp Team
 * @version 1.0.0
 * @description
 * Hook personalizado que unifica toda la lógica de autenticación, gestión de sesión,
 * navegación y utilidades relacionadas. Integrado con Zustand store y sistema de notificaciones.
 *
 * @features
 * - Login/Logout con navegación automática
 * - Gestión de sesión con monitoreo de expiración
 * - Renovación automática de sesión
 * - Rutas protegidas y públicas
 * - Información computada del usuario y sesión
 * - Notificaciones contextuales
 * - Redirección inteligente post-login
 * - Integración con React Router y Zustand
 *
 */

import { useCallback, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';

import { useNotify } from '@/hooks/useNotify';
import { useAuthStore } from '@/store/authStore';

/**
 * Hook de autenticación con gestión completa de sesión
 * @returns {object} Funciones y estados de autenticación
 */
export function useAuth() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useTranslation();
  const { showSuccess } = useNotify();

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
   * Configuración de rutas protegidas y públicas
   * @description Rutas protegidas requieren autenticación, públicas son accesibles sin login
   */
  const routeConfig = useMemo(
    () => ({
      protected: ['/preferences', '/history'],
      public: [
        '/login',
        '/register',
        '/forgotpassword',
        '/resetpassword',
        '/',
        '/dashboard',
        '/analysis',
        '/wcag',
        '/info',
        '/help',
      ],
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
   * Login con navegación automática y notificaciones
   * @param {string} email - Email del usuario
   * @param {string} password - Contraseña del usuario
   * @returns {Promise<boolean>} true si el login fue exitoso
   * @throws Propaga el error del authStore para que el componente lo maneje
   */
  const login = useCallback(
    async (email: string, password: string): Promise<boolean> => {
      const success = await loginAction(email, password);
      if (success) {
        const redirectUrl = getRedirectUrl();
        showSuccess(
          t('auth.notifications.loginSuccess'),
          t('auth.notifications.loginSuccessMessage', { name: user?.name || email }),
        );
        navigate(redirectUrl, { replace: true });
        return true;
      }
      return false;
    },
    [loginAction, navigate, showSuccess, t, getRedirectUrl, user?.name],
  );

  /**
   * Logout con limpieza completa y navegación
   * @param {boolean} showNotification - Mostrar notificación de cierre de sesión (por defecto false)
   */
  const logout = useCallback(
    async (showNotification = false): Promise<void> => {
      try {
        await logoutAction();
        if (showNotification) {
          showSuccess(
            t('auth.notifications.logoutSuccess'),
            t('auth.notifications.logoutSuccessMessage'),
          );
        }
        navigate('/login', { replace: true });
      } catch {
        // Forzar navegación incluso si hay error
        navigate('/login', { replace: true });
      }
    },
    [logoutAction, navigate, showSuccess, t],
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
   * @returns {Promise<boolean>} true si la renovación fue exitosa
   */
  const renewSession = useCallback(async (): Promise<boolean> => {
    try {
      const success = await refreshSession();
      if (success) {
        showSuccess(
          t('auth.notifications.sessionRenewed'),
          t('auth.notifications.sessionRenewedMessage'),
        );
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }, [refreshSession, showSuccess, t]);

  /**
   * Monitoreo automático de expiración de sesión
   * @description Verifica cada minuto si la sesión ha expirado y realiza logout automático
   */
  useEffect(() => {
    if (!isAuthenticated || !session) return;

    const checkSessionStatus = () => {
      if (isSessionExpired()) {
        logout(false);
      }
    };

    // Verificar inmediatamente
    checkSessionStatus();

    // Verificar cada minuto
    const interval = setInterval(checkSessionStatus, 60000);

    return () => clearInterval(interval);
  }, [isAuthenticated, session, isSessionExpired, logout]);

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
