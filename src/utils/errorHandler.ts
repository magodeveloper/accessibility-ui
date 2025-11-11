/**
 * @fileoverview Utilidades para manejo y extracción de mensajes de error
 * @module utils/errorHandler
 * @version 1.1.0
 * @author AccessibilityApp Team
 * @description
 * Proporciona funciones helper para extraer mensajes de error significativos
 * de diferentes formatos de respuestas de error del backend.
 *
 * @features
 * - Extracción de mensajes de error de múltiples formatos
 * - Soporte para errores de Axios
 * - Soporte para ProblemDetails (RFC 7807)
 * - Soporte para errores de validación
 * - Fallback a mensajes genéricos cuando no hay información
 * - Internacionalización con i18next
 * - Type-safe con TypeScript
 *
 * @formats Formatos de error soportados:
 * - { message: string }
 * - { error: string }
 * - { title: string, detail?: string } (ProblemDetails)
 * - { errors: string[] | Record<string, string[]> } (Validación)
 * - string (mensaje directo)
 * - AxiosError con response.data
 * - Error estándar de JavaScript
 */

import type { AxiosError } from 'axios';

import i18n from '@/i18n/config';
import type { ApiError } from '@/types/common.types';

/**
 * Tipo extendido de AxiosError con mensaje extraído
 */
export type EnrichedAxiosError = AxiosError<ApiError> & {
  extractedMessage?: string;
};

/**
 * Extrae un mensaje de error legible desde diferentes formatos de error
 *
 * @param error - Error de cualquier tipo
 * @param fallbackMessage - Mensaje por defecto si no se puede extraer uno (default: 'Error desconocido')
 * @returns Mensaje de error extraído
 *
 * @example
 * ```typescript
 * try {
 *   await apiCall();
 * } catch (error) {
 *   const message = extractErrorMessage(error);
 *   toast.error(message);
 * }
 * ```
 */
export function extractErrorMessage(error: unknown, fallbackMessage = 'Error desconocido'): string {
  // Si es null o undefined
  if (!error) {
    return fallbackMessage;
  }

  // Si es un string directo
  if (typeof error === 'string') {
    return error;
  }

  // Si ya tiene el mensaje extraído (por el interceptor)
  const enrichedError = error as EnrichedAxiosError;
  if (enrichedError.extractedMessage) {
    return enrichedError.extractedMessage;
  }

  // Si es un AxiosError con response
  const axiosError = error as AxiosError<ApiError>;
  if (axiosError.isAxiosError && axiosError.response?.data) {
    return extractFromApiError(axiosError.response.data);
  }

  // Si es un Error estándar
  if (error instanceof Error) {
    return error.message || fallbackMessage;
  }

  // Si es un objeto con propiedades de error
  if (typeof error === 'object' && error !== null) {
    const errorObj = error as Record<string, unknown>;

    // Intentar extraer de diferentes propiedades
    if (typeof errorObj.message === 'string') {
      return errorObj.message;
    }
    if (typeof errorObj.error === 'string') {
      return errorObj.error;
    }
    if (typeof errorObj.title === 'string') {
      const title = errorObj.title;
      const detail = typeof errorObj.detail === 'string' ? errorObj.detail : '';
      return detail ? `${title}: ${detail}` : title;
    }
  }

  return fallbackMessage;
}

/**
 * Extrae mensaje de error desde un objeto ApiError
 *
 * @param data - Objeto de error de la API
 * @returns Mensaje de error extraído
 *
 * @example
 * ```typescript
 * const message = extractFromApiError(axiosError.response.data);
 * ```
 */
export function extractFromApiError(data: ApiError | string): string {
  // Si es string directo
  if (typeof data === 'string') {
    return data;
  }

  // Si no es un objeto, retornar mensaje por defecto
  if (!data || typeof data !== 'object') {
    return 'Error de comunicación con el servidor';
  }

  const errorData = data;

  // Intentar extraer mensaje en orden de prioridad
  if (errorData.message) {
    return errorData.message;
  }

  if (errorData.error) {
    return errorData.error;
  }

  // Formato ProblemDetails (RFC 7807)
  if (errorData.title) {
    return errorData.detail ? `${errorData.title}: ${errorData.detail}` : errorData.title;
  }

  // Errores de validación
  if (errorData.errors) {
    return extractValidationErrors(errorData.errors);
  }

  return 'Error de comunicación con el servidor';
}

/**
 * Extrae y formatea errores de validación
 *
 * @param errors - Array o objeto con errores de validación
 * @returns Mensaje formateado con todos los errores
 *
 * @example
 * ```typescript
 * // Array de strings
 * const msg1 = extractValidationErrors(['Email inválido', 'Contraseña muy corta']);
 * // "Email inválido, Contraseña muy corta"
 *
 * // Objeto con arrays por campo
 * const msg2 = extractValidationErrors({
 *   email: ['Email inválido', 'Email requerido'],
 *   password: ['Contraseña muy corta']
 * });
 * // "Email inválido, Email requerido, Contraseña muy corta"
 * ```
 */
export function extractValidationErrors(errors: string[] | Record<string, string[]>): string {
  if (Array.isArray(errors)) {
    return errors.join(', ');
  }

  if (typeof errors === 'object' && errors !== null) {
    const errorMessages = Object.values(errors).flat();
    return errorMessages.join(', ');
  }

  return 'Errores de validación';
}

/**
 * Verifica si un error es un error de red (sin respuesta del servidor)
 *
 * @param error - Error a verificar
 * @returns true si es error de red
 *
 * @example
 * ```typescript
 * if (isNetworkError(error)) {
 *   toast.error('Sin conexión al servidor');
 * }
 * ```
 */
export function isNetworkError(error: unknown): boolean {
  const axiosError = error as AxiosError;
  return axiosError.isAxiosError && !axiosError.response;
}

/**
 * Verifica si un error es un error de autenticación (401)
 *
 * @param error - Error a verificar
 * @returns true si es error 401
 *
 * @example
 * ```typescript
 * if (isAuthError(error)) {
 *   redirectToLogin();
 * }
 * ```
 */
export function isAuthError(error: unknown): boolean {
  const axiosError = error as AxiosError;
  return axiosError.isAxiosError && axiosError.response?.status === 401;
}

/**
 * Verifica si un error es un error de validación (400 con errores)
 *
 * @param error - Error a verificar
 * @returns true si es error de validación
 *
 * @example
 * ```typescript
 * if (isValidationError(error)) {
 *   const errors = extractValidationErrors(error.response.data.errors);
 *   displayFieldErrors(errors);
 * }
 * ```
 */
export function isValidationError(error: unknown): boolean {
  const axiosError = error as AxiosError<ApiError>;
  return (
    axiosError.isAxiosError &&
    axiosError.response?.status === 400 &&
    !!axiosError.response?.data?.errors
  );
}

/**
 * Obtiene el código de estado HTTP de un error
 *
 * @param error - Error a verificar
 * @returns Código de estado o null si no está disponible
 *
 * @example
 * ```typescript
 * const status = getErrorStatus(error);
 * if (status === 404) {
 *   toast.error('Recurso no encontrado');
 * }
 * ```
 */
export function getErrorStatus(error: unknown): number | null {
  const axiosError = error as AxiosError;
  return axiosError.isAxiosError && axiosError.response?.status ? axiosError.response.status : null;
}

/**
 * Crea un mensaje de error amigable para el usuario basado en el código de estado
 *
 * @param error - Error a procesar
 * @param customMessages - Mensajes personalizados por código de estado
 * @returns Mensaje amigable para el usuario internacionalizado
 *
 * @example
 * ```typescript
 * const friendlyMessage = getFriendlyErrorMessage(error, {
 *   404: 'Usuario no encontrado',
 *   409: 'El email ya está registrado'
 * });
 * toast.error(friendlyMessage);
 * ```
 *
 * @note
 * Los mensajes por defecto se obtienen de las traducciones i18n
 * bajo la key `error.http.{statusCode}`
 */
export function getFriendlyErrorMessage(
  error: unknown,
  customMessages?: Record<number, string>,
): string {
  const status = getErrorStatus(error);

  // Si hay mensaje personalizado para este código
  if (status && customMessages?.[status]) {
    return customMessages[status];
  }

  // Intentar obtener mensaje traducido desde i18n
  if (status) {
    const translationKey = `error.http.${status}`;
    const translatedMessage = i18n.t(translationKey);

    // Si existe la traducción y no es la misma key (no encontrada)
    if (translatedMessage && translatedMessage !== translationKey) {
      return translatedMessage;
    }
  }

  // Si no hay código de estado o mensaje por defecto, extraer del error
  return extractErrorMessage(error);
}

/**
 * Objeto con todas las utilidades de manejo de errores
 */
export const ErrorHandler = {
  extractErrorMessage,
  extractFromApiError,
  extractValidationErrors,
  isNetworkError,
  isAuthError,
  isValidationError,
  getErrorStatus,
  getFriendlyErrorMessage,
};

export default ErrorHandler;
