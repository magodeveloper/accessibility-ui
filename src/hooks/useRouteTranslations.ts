/**
 * @fileoverview Hook personalizado para traducciones de rutas
 * @description Proporciona funciones de traducción específicas para componentes
 * de routing, incluyendo mensajes de autenticación y redirección.
 *
 * @author AccessibilityApp Team
 * @version 2.0.0
 */

import { useTranslation } from 'react-i18next';

// ===============================
// INTERFACES
// ===============================

/**
 * Opciones para mensajes de ruta protegida
 */
interface ProtectedRouteMessageOptions {
  /** Mensaje personalizado directo */
  message?: string;
  /** Clave de traducción personalizada */
  messageKey?: string;
  /** Parámetros adicionales para la traducción */
  params?: Record<string, string | number>;
}

/**
 * Opciones para mensajes de ruta pública
 */
interface PublicRouteMessageOptions {
  /** Nombre del usuario */
  userName?: string;
  /** Mensaje personalizado directo */
  message?: string;
  /** Clave de traducción personalizada */
  messageKey?: string;
  /** Parámetros adicionales para la traducción */
  params?: Record<string, string | number>;
}

/**
 * Resultado del hook useRouteTranslations
 */
interface RouteTranslations {
  /** Obtiene el mensaje para rutas protegidas */
  getProtectedRouteMessage: (options?: ProtectedRouteMessageOptions) => string;
  /** Obtiene el mensaje de bienvenida para rutas públicas */
  getPublicRouteWelcomeMessage: (options?: PublicRouteMessageOptions) => string;
  /** Obtiene el mensaje de redirección desde una ruta específica */
  getRedirectingFromMessage: (path: string) => string;
  /** Mensajes comunes de autenticación */
  auth: {
    loginRequired: string;
    alreadyAuthenticated: string;
    welcomeBackDefault: string;
    redirectingToLogin: string;
    redirectingToDashboard: string;
    sessionExpired: string;
    accessDenied: string;
  };
}

// ===============================
// HOOK PRINCIPAL
// ===============================

/**
 * Hook personalizado para traducciones de rutas
 * Facilita el uso de traducciones específicas para componentes de routing
 *
 * @returns Objeto con funciones y mensajes traducidos para rutas
 */
export const useRouteTranslations = (): RouteTranslations => {
  const { t } = useTranslation();

  // Función para obtener mensaje de ruta protegida
  const getProtectedRouteMessage = (options: ProtectedRouteMessageOptions = {}) => {
    const { message, messageKey, params = {} } = options;

    if (message) return message;
    if (messageKey) return t(messageKey, params);
    return t('auth.routes.loginRequired');
  };

  // Función para obtener mensaje de bienvenida de ruta pública
  const getPublicRouteWelcomeMessage = (options: PublicRouteMessageOptions = {}) => {
    const { userName, message, messageKey, params = {} } = options;

    if (message) return message;
    if (messageKey) return t(messageKey, params);

    if (userName) {
      return t('auth.routes.welcomeBack', { name: userName });
    }

    return t('auth.routes.welcomeBackDefault');
  };

  // Función para mensaje de redirección
  const getRedirectingFromMessage = (path: string) => {
    return t('auth.routes.redirectingFrom', { path });
  };

  // Mensajes comunes de autenticación
  const auth = {
    loginRequired: t('auth.routes.loginRequired'),
    alreadyAuthenticated: t('auth.routes.alreadyAuthenticated'),
    welcomeBackDefault: t('auth.routes.welcomeBackDefault'),
    redirectingToLogin: t('auth.redirectingToLogin'),
    redirectingToDashboard: t('auth.redirectingToDashboard'),
    sessionExpired: t('auth.sessionExpired'),
    accessDenied: t('auth.accessDenied'),
  };

  return {
    getProtectedRouteMessage,
    getPublicRouteWelcomeMessage,
    getRedirectingFromMessage,
    auth,
  };
};

/**
 * Hook simplificado para mensajes de rutas protegidas
 *
 * @param options - Opciones del mensaje
 * @returns Mensaje traducido para ruta protegida
 */
export const useProtectedRouteMessage = (options?: ProtectedRouteMessageOptions) => {
  const { getProtectedRouteMessage } = useRouteTranslations();
  return getProtectedRouteMessage(options);
};

/**
 * Hook simplificado para mensajes de rutas públicas
 *
 * @param options - Opciones del mensaje
 * @returns Mensaje de bienvenida traducido
 */
export const usePublicRouteMessage = (options?: PublicRouteMessageOptions) => {
  const { getPublicRouteWelcomeMessage } = useRouteTranslations();
  return getPublicRouteWelcomeMessage(options);
};

// ===============================
// EXPORTACIONES ADICIONALES
// ===============================

/**
 * Constantes para claves de traducción de rutas
 */
export const ROUTE_TRANSLATION_KEYS = {
  LOGIN_REQUIRED: 'auth.routes.loginRequired',
  ALREADY_AUTHENTICATED: 'auth.routes.alreadyAuthenticated',
  WELCOME_BACK: 'auth.routes.welcomeBack',
  WELCOME_BACK_DEFAULT: 'auth.routes.welcomeBackDefault',
  REDIRECTING_FROM: 'auth.routes.redirectingFrom',
  REDIRECTING_TO_LOGIN: 'auth.redirectingToLogin',
  REDIRECTING_TO_DASHBOARD: 'auth.redirectingToDashboard',
  SESSION_EXPIRED: 'auth.sessionExpired',
  ACCESS_DENIED: 'auth.accessDenied',
} as const;

/**
 * Tipo para las claves de traducción válidas
 */
export type RouteTranslationKey =
  (typeof ROUTE_TRANSLATION_KEYS)[keyof typeof ROUTE_TRANSLATION_KEYS];
