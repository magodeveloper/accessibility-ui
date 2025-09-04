/**
 * @fileoverview Exportaciones principales del módulo de rutas
 * @description Centraliza todas las exportaciones de componentes de routing
 * para facilitar las importaciones en otros módulos de la aplicación.
 *
 * @author AccessibilityApp Team
 * @version 2.0.0
 */

// ===============================
// COMPONENTES DE RUTAS
// ===============================

/**
 * Router principal de la aplicación
 */
export { AppRouter } from './AppRouter';

/**
 * Componente de ruta protegida para usuarios autenticados
 */
export { ProtectedRoute } from './ProtectedRoute';

/**
 * Componente de ruta pública para usuarios no autenticados
 */
export { PublicRoute } from './PublicRoute';

// ===============================
// TIPOS Y INTERFACES
// ===============================

/**
 * Re-exportar tipos si los hubiera en el futuro
 */
// export type { RouteConfig, NavigationState } from './types';

// ===============================
// CONSTANTES DE RUTAS
// ===============================

/**
 * Rutas de la aplicación como constantes
 */
export const ROUTES = {
  // Rutas públicas
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  INFO: '/info',
  HELP: '/help',
  WCAG: '/wcag',
  ANALYTICS: '/analytics',

  // Rutas protegidas
  DASHBOARD: '/dashboard',
  HISTORY: '/history',
  SETTINGS: '/settings',
  PROFILE: '/profile',

  // Rutas dinámicas (plantillas)
  RESET_PASSWORD_TOKEN: '/reset-password/:token',
} as const;

/**
 * Tipo para las rutas válidas
 */
export type ValidRoute = (typeof ROUTES)[keyof typeof ROUTES];

/**
 * Rutas que requieren autenticación
 */
export const PROTECTED_ROUTES = [ROUTES.HISTORY, ROUTES.SETTINGS, ROUTES.PROFILE] as const;

/**
 * Rutas de autenticación (solo para no autenticados)
 */
export const AUTH_ROUTES = [
  ROUTES.LOGIN,
  ROUTES.REGISTER,
  ROUTES.FORGOT_PASSWORD,
  ROUTES.RESET_PASSWORD,
] as const;

/**
 * Rutas públicas (accesibles para todos)
 */
export const PUBLIC_ROUTES = [
  ROUTES.HOME,
  ROUTES.INFO,
  ROUTES.HELP,
  ROUTES.WCAG,
  ROUTES.ANALYTICS,
  ROUTES.DASHBOARD,
] as const;
