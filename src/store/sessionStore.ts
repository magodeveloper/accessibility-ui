/**
 * @fileoverview SessionStore - Gestión centralizada de sesiones de usuario
 * @description
 * Store de Zustand que maneja el ciclo completo de sesiones de usuario incluyendo:
 * - Gestión de sesión actual y múltiples sesiones por usuario
 * - Validación automática de expiración de sesiones
 * - Sistema de alertas para sesiones próximas a expirar
 * - Extensión de tiempo de sesión (renovación)
 * - Actualización de actividad de sesión
 * - Métricas y estadísticas de sesiones
 * - Persistencia en sessionStorage con Zustand persist
 *
 * @module store/sessionStore
 * @version 2.0.0
 * @since 1.0.0
 * @see {@link https://github.com/pmndrs/zustand Zustand Documentation}
 * @see {@link @/types/session.types} - Tipos de sesión
 *
 * @architecture
 * El store utiliza una arquitectura de sesión con las siguientes características:
 *
 * 1. **Sesión Actual (currentSession)**:
 *    - Sesión activa del usuario autenticado
 *    - Validación automática de expiración
 *    - Sistema de alertas para renovación
 *
 * 2. **Múltiples Sesiones (userSessions)**:
 *    - Lista de todas las sesiones del usuario
 *    - Soporte para sesiones en múltiples dispositivos
 *    - Límite configurable por usuario (5 por defecto)
 *
 * 3. **Información de Sesión (sessionInfo)**:
 *    - Estado de autenticación
 *    - Última actividad registrada
 *    - Control de alertas mostradas
 *
 * @configuration
 * **Configuración de Sesión (SESSION_CONFIG):**
 * - `maxSessionsPerUser`: 5 sesiones máximas por usuario
 * - `defaultExpirationMinutes`: 1440 minutos (24 horas)
 * - `warningMinutes`: 5 minutos antes de expirar (alerta)
 * - `refreshThresholdMinutes`: 15 minutos (auto-refresh sugerido)
 *
 * @state
 * **Estado del Store:**
 * ```typescript
 * {
 *   currentSession: Session | null;        // Sesión activa actual
 *   userSessions: Session[];               // Todas las sesiones del usuario
 *   sessionInfo: {
 *     isAuthenticated: boolean;            // Usuario autenticado
 *     lastActivity: string | null;         // Última actividad (ISO)
 *     expiryWarningShown: boolean;         // Alerta mostrada
 *   };
 *   isLoading: boolean;                    // Estado de carga
 * }
 * ```
 *
 * @methods
 * **Métodos Básicos:**
 * - `setCurrentSession()` - Establecer sesión actual
 * - `setUserSessions()` - Establecer lista de sesiones
 * - `clearSession()` - Limpiar sesión actual
 * - `clearAllSessions()` - Limpiar todas las sesiones
 * - `setLoading()` - Establecer estado de carga
 *
 * **Métodos de Gestión de Sesión:**
 * - `updateSessionActivity()` - Actualizar actividad de sesión
 * - `extendSession()` - Extender tiempo de sesión (renovar)
 * - `removeSession()` - Eliminar sesión específica
 * - `validateCurrentSession()` - Validar sesión actual
 * - `isSessionExpiring()` - Verificar si está expirando
 * - `getSessionById()` - Obtener sesión por ID
 * - `getActiveSessionsCount()` - Contar sesiones activas
 * - `hasValidSession()` - Verificar si hay sesión válida
 * - `markExpiryWarningShown()` - Marcar alerta como mostrada
 *
 * @utilities
 * **Funciones de Utilidad:**
 * - `calculateSessionRemaining()` - Calcular tiempo restante (ms)
 * - `isSessionValid()` - Validar si sesión está activa y no expirada
 *
 * **Selectores (useSessionSelectors):**
 * - Selectores básicos: isAuthenticated, currentSession, userSessions
 * - Selectores computados: activeSessions, expiredSessions, counts
 * - Métricas: totalSessions, oldestActiveSession, newestSession
 *
 */

import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import type { Session, SessionValidationResult, SessionMetrics } from '../types/session.types';

// ===============================
// CONFIGURACIÓN DE SESIÓN
// ===============================

const SESSION_CONFIG = {
  maxSessionsPerUser: 5,
  defaultExpirationMinutes: 60 * 24, // 24 horas
  warningMinutes: 5, // Alerta cuando quedan 5 minutos
  refreshThresholdMinutes: 15, // Auto-refresh cuando quedan 15 minutos
} as const;

// ===============================
// STORE STATE INTERFACE
// ===============================

interface SessionState {
  // Estado básico
  currentSession: Session | null;
  userSessions: Session[];
  sessionInfo: {
    isAuthenticated: boolean;
    lastActivity: string | null;
    expiryWarningShown: boolean;
  };
  isLoading: boolean;

  // Acciones básicas
  setCurrentSession: (session: Session) => void;
  setUserSessions: (sessions: Session[]) => void;
  clearSession: () => void;
  clearAllSessions: () => void;
  setLoading: (loading: boolean) => void;

  // Acciones específicas de sesión
  updateSessionActivity: (sessionId: number) => void;
  extendSession: (sessionId: number, minutes?: number) => void;
  removeSession: (sessionId: number) => void;
  validateCurrentSession: () => SessionValidationResult | null;
  isSessionExpiring: () => boolean;
  getSessionById: (id: number) => Session | undefined;
  getActiveSessionsCount: () => number;
  hasValidSession: () => boolean;
  markExpiryWarningShown: () => void;
}

// ===============================
// UTILIDADES DE VALIDACIÓN
// ===============================

const calculateSessionRemaining = (expiresAt: string): number => {
  const now = Date.now();
  const expiry = new Date(expiresAt).getTime();
  return Math.max(0, expiry - now);
};

const isSessionValid = (session: Session): boolean => {
  const remainingTime = calculateSessionRemaining(session.expiresAt);
  return session.isActive && remainingTime > 0;
};

// ===============================
// ZUSTAND STORE
// ===============================

export const useSessionStore = create<SessionState>()(
  devtools(
    persist(
      (set, get) => ({
        // ===============================
        // ESTADO INICIAL
        // ===============================
        currentSession: null,
        userSessions: [],
        sessionInfo: {
          isAuthenticated: false,
          lastActivity: null,
          expiryWarningShown: false,
        },
        isLoading: false,

        // ===============================
        // ACCIONES BÁSICAS
        // ===============================

        setCurrentSession: (session: Session) => {
          set(
            state => ({
              currentSession: session,
              sessionInfo: {
                ...state.sessionInfo,
                isAuthenticated: true,
                lastActivity: new Date().toISOString(),
                expiryWarningShown: false,
              },
            }),
            false,
            'setCurrentSession',
          );
        },

        setUserSessions: (sessions: Session[]) => {
          set({ userSessions: sessions }, false, 'setUserSessions');
        },

        clearSession: () => {
          set(
            {
              currentSession: null,
              sessionInfo: {
                isAuthenticated: false,
                lastActivity: null,
                expiryWarningShown: false,
              },
            },
            false,
            'clearSession',
          );
        },

        clearAllSessions: () => {
          set(
            {
              currentSession: null,
              userSessions: [],
              sessionInfo: {
                isAuthenticated: false,
                lastActivity: null,
                expiryWarningShown: false,
              },
            },
            false,
            'clearAllSessions',
          );
        },

        setLoading: (loading: boolean) => {
          set({ isLoading: loading }, false, 'setLoading');
        },

        // ===============================
        // ACCIONES ESPECÍFICAS DE SESIÓN
        // ===============================

        updateSessionActivity: (sessionId: number) => {
          const now = new Date().toISOString();

          set(
            state => {
              const updatedSessions = state.userSessions.map(session =>
                session.id === sessionId ? { ...session, lastActivity: now } : session,
              );

              const updatedCurrentSession =
                state.currentSession?.id === sessionId
                  ? { ...state.currentSession, lastActivity: now }
                  : state.currentSession;

              return {
                userSessions: updatedSessions,
                currentSession: updatedCurrentSession,
                sessionInfo: {
                  ...state.sessionInfo,
                  lastActivity: now,
                },
              };
            },
            false,
            'updateSessionActivity',
          );
        },

        extendSession: (sessionId: number, minutes: number = 60) => {
          set(
            state => {
              const extensionMs = minutes * 60 * 1000;

              const updatedSessions = state.userSessions.map(session =>
                session.id === sessionId
                  ? {
                      ...session,
                      expiresAt: new Date(
                        new Date(session.expiresAt).getTime() + extensionMs,
                      ).toISOString(),
                    }
                  : session,
              );

              const updatedCurrentSession =
                state.currentSession?.id === sessionId
                  ? {
                      ...state.currentSession,
                      expiresAt: new Date(
                        new Date(state.currentSession.expiresAt).getTime() + extensionMs,
                      ).toISOString(),
                    }
                  : state.currentSession;

              return {
                userSessions: updatedSessions,
                currentSession: updatedCurrentSession,
                sessionInfo: {
                  ...state.sessionInfo,
                  expiryWarningShown: false, // Reset warning when extending
                },
              };
            },
            false,
            'extendSession',
          );
        },

        removeSession: (sessionId: number) => {
          set(
            state => ({
              userSessions: state.userSessions.filter(session => session.id !== sessionId),
              currentSession: state.currentSession?.id === sessionId ? null : state.currentSession,
              sessionInfo:
                state.currentSession?.id === sessionId
                  ? {
                      isAuthenticated: false,
                      lastActivity: null,
                      expiryWarningShown: false,
                    }
                  : state.sessionInfo,
            }),
            false,
            'removeSession',
          );
        },

        validateCurrentSession: (): SessionValidationResult | null => {
          const { currentSession } = get();
          if (!currentSession) return null;

          const now = Date.now();
          const expiryTime = new Date(currentSession.expiresAt).getTime();
          const timeUntilExpiry = Math.max(0, expiryTime - now);
          const remainingMinutes = Math.ceil(timeUntilExpiry / (60 * 1000));

          return {
            isValid: currentSession.isActive && timeUntilExpiry > 0,
            timeUntilExpiry,
            shouldRefresh: timeUntilExpiry <= SESSION_CONFIG.refreshThresholdMinutes * 60 * 1000,
            isExpiringSoon: timeUntilExpiry <= SESSION_CONFIG.warningMinutes * 60 * 1000,
            remainingMinutes,
          };
        },

        isSessionExpiring: (): boolean => {
          const validation = get().validateCurrentSession();
          return validation?.isExpiringSoon ?? false;
        },

        getSessionById: (id: number): Session | undefined => {
          const { currentSession, userSessions } = get();

          if (currentSession?.id === id) return currentSession;
          return userSessions.find(session => session.id === id);
        },

        getActiveSessionsCount: (): number => {
          const { userSessions } = get();
          return userSessions.filter(session => isSessionValid(session)).length;
        },

        hasValidSession: (): boolean => {
          const { currentSession } = get();
          return currentSession ? isSessionValid(currentSession) : false;
        },

        markExpiryWarningShown: () => {
          set(
            state => ({
              sessionInfo: {
                ...state.sessionInfo,
                expiryWarningShown: true,
              },
            }),
            false,
            'markExpiryWarningShown',
          );
        },
      }),
      {
        name: 'session-storage',
        partialize: state => ({
          currentSession: state.currentSession,
          userSessions: state.userSessions,
          sessionInfo: state.sessionInfo,
        }),
      },
    ),
    { name: 'SessionStore' },
  ),
);

// ===============================
// SELECTORES Y UTILITIES
// ===============================

export const useSessionSelectors = () => {
  const store = useSessionStore();

  return {
    // Selectores básicos
    isAuthenticated: store.sessionInfo.isAuthenticated,
    currentSession: store.currentSession,
    userSessions: store.userSessions,
    isLoading: store.isLoading,

    // Selectores computados
    activeSessions: store.userSessions.filter(isSessionValid),
    expiredSessions: store.userSessions.filter(s => !isSessionValid(s)),
    sessionCount: store.userSessions.length,
    activeSessionCount: store.userSessions.filter(isSessionValid).length,

    // Selectores de estado
    isSessionExpiring: store.isSessionExpiring(),
    hasValidSession: store.hasValidSession(),
    shouldShowExpiryWarning: store.isSessionExpiring() && !store.sessionInfo.expiryWarningShown,

    // Métricas de sesión
    sessionMetrics: (() => {
      const sortedByCreation = [...store.userSessions].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
      const sortedByCreationDesc = [...store.userSessions].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

      return {
        totalSessions: store.userSessions.length,
        activeSessions: store.userSessions.filter(isSessionValid).length,
        inactiveSessions: store.userSessions.filter(s => !s.isActive).length,
        expiredSessions: store.userSessions.filter(s => !isSessionValid(s)).length,
        averageSessionDuration: 0, // Se calcula en el hook
        oldestActiveSession: sortedByCreation.find(isSessionValid),
        newestSession: sortedByCreationDesc[0],
      } as SessionMetrics;
    })(),
  };
};
