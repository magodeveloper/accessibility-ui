import type { BaseEntity } from './base.types';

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
// ===============================

export interface BaseResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
}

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

export const validateSessionData = (session: Partial<Session>): string[] => {
  const errors: string[] = [];

  if (session.expiresAt) {
    const expiryDate = new Date(session.expiresAt);
    const now = new Date();

    if (expiryDate <= now) {
      errors.push('Session expiry date must be in the future');
    }

    const maxExpiry = new Date(now.getTime() + SESSION_CONFIG.maxDuration);
    if (expiryDate > maxExpiry) {
      errors.push(
        `Session duration cannot exceed ${SESSION_CONFIG.maxDuration / (24 * 60 * 60 * 1000)} days`,
      );
    }
  }

  if (
    session.ipAddress &&
    !/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$|^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/.test(
      session.ipAddress,
    )
  ) {
    errors.push('Invalid IP address format');
  }

  return errors;
};

export const calculateSessionRemaining = (session: Session): SessionValidationResult => {
  const now = new Date().getTime();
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
