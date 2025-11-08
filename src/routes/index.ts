/**
 * @fileoverview Exportaciones principales del módulo de rutas
 * @description Centraliza todas las exportaciones de componentes de routing
 * para facilitar las importaciones en otros módulos de la aplicación.
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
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
