/**
 * @fileoverview Session Types - Tipos y definiciones para gestión de sesiones de usuario
 * @description
 * Definiciones de tipos TypeScript para el sistema de gestión de sesiones incluyendo:
 * - Entidades de sesión alineadas con el backend
 * - Tipos de request/response para operaciones CRUD
 * - Configuración de sesiones y umbrales de tiempo
 * - Tipos para validación y métricas de sesión
 * - Eventos de sesión para sistema reactivo
 * - Validadores y utilidades para manejo de sesiones
 *
 * @module types/session.types
 * @version 1.0.0
 * @since 1.0.0
 * @see {@link @/types/base.types} - Tipos base (BaseEntity, BaseResponse)
 * @see {@link @/store/sessionStore} - Store de gestión de sesiones
 *
 * @architecture
 * Estructura de tipos organizada en 7 secciones:
 *
 * 1. **Entidad Session**: Modelo principal de sesión
 * 2. **Request/Response Types**: DTOs para API
 * 3. **Token y Sesión Simplificada**: Tipos para UI
 * 4. **Configuración**: Constantes de tiempo y límites
 * 5. **Gestión de Sesión**: Validación y métricas
 * 6. **Validadores**: Funciones de validación
 * 7. **Eventos**: Constantes para sistema reactivo
 *
 * @entities
 * **Session (Entidad Principal):**
 * ```typescript
 * interface Session extends BaseEntity {
 *   userId: number;                  // ID del usuario propietario
 *   tokenHash: string;               // Hash del token JWT
 *   ipAddress?: string | null;       // IP de origen
 *   userAgent?: string | null;       // Navegador/dispositivo
 *   expiresAt: string;               // Fecha de expiración (ISO)
 *   isActive: boolean;               // Estado activo/inactivo
 *   lastActivity?: string | null;    // Última actividad (ISO)
 * }
 * ```
 *
 * @configuration
 * **Configuración de Sesiones (SESSION_CONFIG):**
 * - `defaultDuration`: 86400000ms (24 horas) - Duración por defecto
 * - `maxDuration`: 604800000ms (7 días) - Duración máxima
 * - `refreshThreshold`: 900000ms (15 minutos) - Umbral para refresh
 * - `warningThreshold`: 300000ms (5 minutos) - Umbral para alerta
 * - `maxActiveSessions`: 5 - Sesiones activas máximas por usuario
 *
 * @validation
 * **Validación de Sesiones:**
 * - Fecha de expiración debe ser futura
 * - Duración no puede exceder maxDuration (7 días)
 * - Formato de IP address (IPv4 o IPv6)
 * - Estado de actividad
 * - Tiempo restante antes de expiración
 *
 * @events
 * **Eventos de Sesión (SESSION_EVENTS):**
 * - `session:created` - Sesión creada
 * - `session:updated` - Sesión actualizada
 * - `session:expired` - Sesión expirada
 * - `session:refreshed` - Sesión renovada
 * - `session:deleted` - Sesión eliminada
 * - `session:warning` - Alerta de expiración próxima
 *
 */

import type { BaseEntity, BaseResponse } from './base.types';

// ===============================
// ENTIDAD SESSION ALINEADA CON BACKEND REAL
// ===============================

export interface Session extends BaseEntity {
  userId: number;
  tokenHash: string;
  ipAddress?: string | null;
  userAgent?: string | null;
  expiresAt: string; // ISO string
  isActive: boolean;
  lastActivity?: string | null; // ISO string
}

// ===============================
// REQUEST/RESPONSE TYPES EXACTOS
// ===============================

export interface CreateSessionRequest {
  userId: number;
  tokenHash: string;
  ipAddress?: string;
  userAgent?: string;
  expiresAt: string;
}

export interface UpdateSessionRequest {
  tokenHash?: string;
  ipAddress?: string;
  userAgent?: string;
  expiresAt?: string;
  isActive?: boolean;
  lastActivity?: string;
}

export interface RefreshSessionRequest {
  tokenHash: string;
  extendMinutes?: number;
}

// ===============================
// BACKEND RESPONSE TYPES
// RESPONSE TYPES
// ===============================

export interface GetSessionsResponse extends BaseResponse<Session[]> {}

export interface GetSessionResponse extends BaseResponse<Session> {}

export interface CreateSessionResponse extends BaseResponse<Session> {}

export interface UpdateSessionResponse extends BaseResponse<Session> {}

export interface RefreshSessionResponse extends BaseResponse<Session> {}

export interface DeleteSessionResponse extends BaseResponse<boolean> {}

// ===============================
// TOKEN Y SESIÓN SIMPLIFICADA
// ===============================

export interface SessionToken {
  token: string;
  expiresAt: string;
  refreshToken?: string;
}

export interface SessionInfo extends Omit<Session, keyof BaseEntity | 'tokenHash'> {
  // Información de sesión sin datos sensibles para UI
  timeRemaining?: number;
  isExpiringSoon?: boolean;
}

// ===============================
// CONFIGURACIÓN DE SESIONES
// ===============================

export const SESSION_CONFIG = {
  defaultDuration: 24 * 60 * 60 * 1000, // 24 horas en ms
  maxDuration: 7 * 24 * 60 * 60 * 1000, // 7 días en ms
  refreshThreshold: 15 * 60 * 1000, // 15 minutos en ms
  warningThreshold: 5 * 60 * 1000, // 5 minutos en ms
  maxActiveSessions: 5,
} as const;

// ===============================
// TIPOS PARA GESTIÓN DE SESIÓN
// ===============================

export interface SessionValidationResult {
  isValid: boolean;
  timeUntilExpiry: number;
  shouldRefresh: boolean;
  isExpiringSoon: boolean;
  remainingMinutes: number;
}

export interface SessionMetrics {
  totalSessions: number;
  activeSessions: number;
  inactiveSessions: number;
  expiredSessions: number;
  averageSessionDuration: number;
  oldestActiveSession?: Session;
  newestSession?: Session;
}

// ===============================
// VALIDADORES Y UTILIDADES
// ===============================

/**
 * Códigos de error de validación de sesión
 * Para usar con i18n: t(`session.validation.${errorCode}`)
 */
export const SESSION_VALIDATION_ERRORS = {
  EXPIRY_IN_PAST: 'expiryInPast',
  EXCEEDS_MAX_DURATION: 'exceedsMaxDuration',
  INVALID_IP_FORMAT: 'invalidIpFormat',
} as const;

export type SessionValidationError =
  (typeof SESSION_VALIDATION_ERRORS)[keyof typeof SESSION_VALIDATION_ERRORS];

/**
 * Interfaz para resultado de validación con código de error
 */
export interface SessionValidationErrorDetail {
  code: SessionValidationError;
  params?: Record<string, unknown>;
}

/**
 * Valida datos de sesión y devuelve códigos de error para i18n
 * @param session - Datos parciales de sesión a validar
 * @returns Array de códigos de error (usar con i18n)
 *
 * @example
 * const errors = validateSessionData(session);
 * errors.forEach(error => {
 *   console.error(t(`session.validation.${error}`));
 * });
 */
export const validateSessionData = (session: Partial<Session>): SessionValidationError[] => {
  const errors: SessionValidationError[] = [];

  if (session.expiresAt) {
    const expiryDate = new Date(session.expiresAt);
    const now = new Date();

    if (expiryDate <= now) {
      errors.push(SESSION_VALIDATION_ERRORS.EXPIRY_IN_PAST);
    }

    const maxExpiry = new Date(now.getTime() + SESSION_CONFIG.maxDuration);
    if (expiryDate > maxExpiry) {
      errors.push(SESSION_VALIDATION_ERRORS.EXCEEDS_MAX_DURATION);
    }
  }

  if (
    session.ipAddress &&
    !/^(?:\d{1,3}\.){3}\d{1,3}$|^([\da-fA-F]{1,4}:){7}[\da-fA-F]{1,4}$/.test(session.ipAddress)
  ) {
    errors.push(SESSION_VALIDATION_ERRORS.INVALID_IP_FORMAT);
  }

  return errors;
};

export const calculateSessionRemaining = (session: Session): SessionValidationResult => {
  const now = Date.now();
  const expiryTime = new Date(session.expiresAt).getTime();
  const timeUntilExpiry = Math.max(0, expiryTime - now);

  return {
    isValid: session.isActive && timeUntilExpiry > 0,
    timeUntilExpiry,
    shouldRefresh: timeUntilExpiry <= SESSION_CONFIG.refreshThreshold,
    isExpiringSoon: timeUntilExpiry <= SESSION_CONFIG.warningThreshold,
    remainingMinutes: Math.ceil(timeUntilExpiry / (60 * 1000)),
  };
};

// ===============================
// ENUMS Y CONSTANTES
// ===============================

export const SESSION_EVENTS = {
  CREATED: 'session:created',
  UPDATED: 'session:updated',
  EXPIRED: 'session:expired',
  REFRESHED: 'session:refreshed',
  DELETED: 'session:deleted',
  WARNING: 'session:warning',
} as const;

export type SessionEvent = (typeof SESSION_EVENTS)[keyof typeof SESSION_EVENTS];
