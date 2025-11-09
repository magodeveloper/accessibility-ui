/**
 * @fileoverview Configuración del Cliente API
 * @module api/config
 * @version 1.0.0
 * @author Equipo AccessibilityApp
 * @description
 * Configuración centralizada para el cliente Axios utilizado en toda la aplicación.
 * Define URLs base, timeouts, headers por defecto y configuraciones de seguridad.
 *
 * @features
 * - ✅ Configuración de URLs base desde variables de entorno
 * - ✅ Timeout configurable para todas las peticiones
 * - ✅ Headers HTTP por defecto (Content-Type, Accept, X-Requested-With)
 * - ✅ Soporte para múltiples ambientes (dev, staging, production)
 * - ✅ Configuración de proxy de Vite para desarrollo
 *
 * @environment
 * Variables de entorno requeridas:
 * - VITE_API_BASE_URL: URL base del API (ej: http://localhost:5000)
 * - VITE_APP_VERSION: Versión de la aplicación (ej: 1.0.0)
 *
 * @usage
 * Este archivo es importado por `client.ts` para configurar la instancia de Axios.
 * No debe ser importado directamente por otros módulos, usar `apiClient` en su lugar.
 *
 * @exports
 * - API_CONFIG: Objeto de configuración principal del API
 *
 * @see {@link @/api/client} - Cliente Axios que usa esta configuración
 */

/**
 * Configuración principal del cliente API
 * @constant
 */
export const API_CONFIG = {
  /**
   * URL base del API obtenida de variables de entorno.
   * En desarrollo, usar rutas relativas para que el proxy de Vite funcione.
   * @type {string}
   * @default ''
   */
  BASE_URL: import.meta.env.VITE_API_BASE_URL ?? '',

  /**
   * Timeout global para todas las peticiones HTTP (en milisegundos).
   * Las peticiones que excedan este tiempo serán canceladas.
   * @type {number}
   * @default 30000 (30 segundos)
   */
  TIMEOUT: 30000,

  /**
   * Headers HTTP por defecto incluidos en todas las peticiones.
   * @type {Record<string, string>}
   */
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },
} as const;
