import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo } from 'react';

import { sessionsService } from '../api/sessionsService';
import { useSessionStore } from '../store/sessionStore';
import { useUsersStore } from '../store/usersStore';
import type {
  Session,
  CreateSessionRequest,
  UpdateSessionRequest,
  RefreshSessionRequest,
  CreateSessionResponse,
  UpdateSessionResponse,
  RefreshSessionResponse,
  SessionMetrics,
  SessionValidationResult,
} from '../types/session.types';

interface SessionHookOptions {
  autoRefresh?: boolean;
  refreshInterval?: number;
  onSessionExpired?: () => void;
  onSessionRefreshed?: (session: Session) => void;
  enableNotifications?: boolean;
}

const DEFAULT_OPTIONS: Required<SessionHookOptions> = {
  autoRefresh: true,
  refreshInterval: 60 * 1000, // 1 minuto
  onSessionExpired: () => {},
  onSessionRefreshed: () => {},
  enableNotifications: true,
};

// Hook principal para gestión de sesiones
export const useSessions = (options: SessionHookOptions = {}) => {
  const queryClient = useQueryClient();
  const { currentUser } = useUsersStore();
  const {
    currentSession,
    userSessions,
    sessionInfo,
    isLoading,
    setCurrentSession,
    setUserSessions,
    clearSession,
    clearAllSessions,
    updateSessionActivity,
    extendSession,
    removeSession,
    validateCurrentSession,
    isSessionExpiring,
    getSessionById,
    getActiveSessionsCount,
    hasValidSession,
  } = useSessionStore();

  const mergedOptions = useMemo(() => ({ ...DEFAULT_OPTIONS, ...options }), [options]);
  const userId = currentUser?.id;
  const isAuthenticated = sessionInfo.isAuthenticated;

  // ===============================
  // QUERIES
  // ===============================

  // Query para obtener sesión actual
  const currentSessionQuery = useQuery({
    queryKey: ['session', 'current'],
    queryFn: () => sessionsService.getCurrentSession(),
    enabled: !!userId && isAuthenticated,
    select: data => data.data,
    staleTime: 30 * 1000, // 30 segundos
    refetchInterval: mergedOptions.autoRefresh ? mergedOptions.refreshInterval : false,
  });

  // Query para obtener todas las sesiones del usuario
  const userSessionsQuery = useQuery({
    queryKey: ['sessions', 'user', userId],
    queryFn: () => sessionsService.getByUserId(userId!),
    enabled: !!userId,
    select: data => data.data || [],
    staleTime: 2 * 60 * 1000, // 2 minutos
  });

  // Query para obtener todas las sesiones (admin)
  const allSessionsQuery = useQuery({
    queryKey: ['sessions', 'all'],
    queryFn: () => sessionsService.getAll(),
    enabled: currentUser?.role === 'admin',
    select: data => data.data || [],
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  // ===============================
  // EFFECTS - Sincronizar con store
  // ===============================

  // Sincronizar sesión actual con el store
  useEffect(() => {
    if (currentSessionQuery.data) {
      setCurrentSession(currentSessionQuery.data);
    }
  }, [currentSessionQuery.data, setCurrentSession]);

  // Sincronizar sesiones de usuario con el store
  useEffect(() => {
    if (userSessionsQuery.data) {
      setUserSessions(userSessionsQuery.data);
    }
  }, [userSessionsQuery.data, setUserSessions]);

  // Monitorear expiración de sesión
  useEffect(() => {
    if (!currentSession || !mergedOptions.enableNotifications) return;

    const validation = validateCurrentSession();
    if (!validation) return;

    if (!validation.isValid) {
      mergedOptions.onSessionExpired();
      clearSession();
    } else if (validation.isExpiringSoon) {
      console.warn('Session expiring soon:', validation.remainingMinutes, 'minutes remaining');
    }
  }, [currentSession, validateCurrentSession, clearSession, mergedOptions]);

  // ===============================
  // MUTATIONS
  // ===============================

  // Mutation para crear sesión
  const createSessionMutation = useMutation({
    mutationFn: (data: CreateSessionRequest) => sessionsService.create(data),
    onSuccess: (response: CreateSessionResponse) => {
      if (response.success && response.data) {
        setCurrentSession(response.data);
        queryClient.invalidateQueries({ queryKey: ['sessions'] });
      }
    },
    onError: error => {
      console.error('Create session failed:', error);
    },
  });

  // Mutation para actualizar sesión
  const updateSessionMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateSessionRequest }) =>
      sessionsService.update(id, data),
    onSuccess: (response: UpdateSessionResponse) => {
      if (response.success && response.data) {
        // Si es la sesión actual, actualizarla
        if (response.data.id === currentSession?.id) {
          setCurrentSession(response.data);
        }
        queryClient.invalidateQueries({ queryKey: ['sessions'] });
      }
    },
    onError: error => {
      console.error('Update session failed:', error);
    },
  });

  // Mutation para refrescar sesión
  const refreshSessionMutation = useMutation({
    mutationFn: (data: RefreshSessionRequest) => sessionsService.refresh(data),
    onSuccess: (response: RefreshSessionResponse) => {
      if (response.success && response.data) {
        setCurrentSession(response.data);
        mergedOptions.onSessionRefreshed(response.data);
        queryClient.invalidateQueries({ queryKey: ['sessions'] });
      }
    },
    onError: error => {
      console.error('Refresh session failed:', error);
    },
  });

  // Mutation para invalidar sesión
  const invalidateSessionMutation = useMutation({
    mutationFn: (id: number) => sessionsService.invalidate(id),
    onSuccess: (_, sessionId) => {
      // Si es la sesión actual, limpiarla
      if (sessionId === currentSession?.id) {
        clearSession();
      } else {
        removeSession(sessionId);
      }
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
    onError: error => {
      console.error('Invalidate session failed:', error);
    },
  });

  // Mutation para invalidar todas las sesiones del usuario
  const invalidateAllSessionsMutation = useMutation({
    mutationFn: (userId: number) => sessionsService.invalidateAllUserSessions(userId),
    onSuccess: () => {
      clearAllSessions();
      queryClient.invalidateQueries({ queryKey: ['sessions'] });
    },
    onError: error => {
      console.error('Invalidate all sessions failed:', error);
    },
  });

  // ===============================
  // COMPUTED VALUES
  // ===============================

  // Métricas de sesiones
  const sessionMetrics = useMemo((): SessionMetrics => {
    const sessions = allSessionsQuery.data || userSessionsQuery.data || [];
    const now = new Date().getTime();

    const activeSessions = sessions.filter(s => s.isActive);
    const inactiveSessions = sessions.filter(s => !s.isActive);
    const expiredSessions = sessions.filter(s => new Date(s.expiresAt).getTime() <= now);

    // Calcular duración promedio (sesiones completadas)
    const completedSessions = sessions.filter(s => !s.isActive && s.lastActivity);
    const totalDuration = completedSessions.reduce((acc, session) => {
      const start = new Date(session.createdAt).getTime();
      const end = new Date(session.lastActivity!).getTime();
      return acc + (end - start);
    }, 0);
    const averageSessionDuration =
      completedSessions.length > 0 ? totalDuration / completedSessions.length : 0;

    const oldestActiveSession = activeSessions.reduce(
      (oldest, current) => {
        if (!oldest) return current;
        return new Date(current.createdAt) < new Date(oldest.createdAt) ? current : oldest;
      },
      undefined as Session | undefined,
    );

    const newestSession = sessions.reduce(
      (newest, current) => {
        if (!newest) return current;
        return new Date(current.createdAt) > new Date(newest.createdAt) ? current : newest;
      },
      undefined as Session | undefined,
    );

    return {
      totalSessions: sessions.length,
      activeSessions: activeSessions.length,
      inactiveSessions: inactiveSessions.length,
      expiredSessions: expiredSessions.length,
      averageSessionDuration,
      oldestActiveSession,
      newestSession,
    };
  }, [allSessionsQuery.data, userSessionsQuery.data]);

  // ===============================
  // UTILITY FUNCTIONS
  // ===============================

  // Crear sesión con configuración por defecto
  const createDefaultSession = useCallback(
    async (tokenHash: string, options?: { ipAddress?: string; userAgent?: string }) => {
      if (!userId) return;

      return sessionsService.createWithDefaults(userId, tokenHash, options);
    },
    [userId],
  );

  // Extender sesión actual
  const extendCurrentSession = useCallback(
    async (minutes: number = 60) => {
      if (!currentSession) return;

      extendSession(currentSession.id, minutes);
      return sessionsService.renewSession(currentSession.id, minutes);
    },
    [currentSession, extendSession],
  );

  // Actualizar actividad de la sesión actual
  const updateCurrentSessionActivity = useCallback(() => {
    if (!currentSession) return;

    updateSessionActivity(currentSession.id);
    sessionsService.updateActivity(currentSession.id);
  }, [currentSession, updateSessionActivity]);

  // Validar sesión específica
  const validateSession = useCallback((session: Session): SessionValidationResult => {
    const now = new Date().getTime();
    const expiryTime = new Date(session.expiresAt).getTime();
    const timeUntilExpiry = Math.max(0, expiryTime - now);

    return {
      isValid: session.isActive && timeUntilExpiry > 0,
      timeUntilExpiry,
      shouldRefresh: timeUntilExpiry <= 15 * 60 * 1000, // 15 minutos
      isExpiringSoon: timeUntilExpiry <= 5 * 60 * 1000, // 5 minutos
      remainingMinutes: Math.ceil(timeUntilExpiry / (60 * 1000)),
    };
  }, []);

  // Limpiar sesiones expiradas
  const cleanExpiredSessions = useCallback(async () => {
    if (!userId) return;

    return sessionsService.cleanExpiredSessions(userId);
  }, [userId]);

  // ===============================
  // RETURN OBJECT
  // ===============================

  return {
    // Datos
    currentSession,
    userSessions,
    allSessions: allSessionsQuery.data || [],
    sessionInfo,
    sessionMetrics,

    // Estados de loading
    isLoading: currentSessionQuery.isLoading || userSessionsQuery.isLoading || isLoading,
    isCurrentSessionLoading: currentSessionQuery.isLoading,
    isUserSessionsLoading: userSessionsQuery.isLoading,
    isAllSessionsLoading: allSessionsQuery.isLoading,

    // Estados de error
    error: currentSessionQuery.error || userSessionsQuery.error,
    currentSessionError: currentSessionQuery.error,
    userSessionsError: userSessionsQuery.error,
    allSessionsError: allSessionsQuery.error,

    // Estado de autenticación
    isAuthenticated,
    hasValidSession: hasValidSession(),
    isSessionExpiring: isSessionExpiring(),
    activeSessionsCount: getActiveSessionsCount(),

    // Acciones de mutation
    createSession: createSessionMutation.mutate,
    updateSession: updateSessionMutation.mutate,
    refreshSession: refreshSessionMutation.mutate,
    invalidateSession: invalidateSessionMutation.mutate,
    invalidateAllSessions: invalidateAllSessionsMutation.mutate,

    // Estados de mutations
    isCreateLoading: createSessionMutation.isPending,
    isUpdateLoading: updateSessionMutation.isPending,
    isRefreshLoading: refreshSessionMutation.isPending,
    isInvalidateLoading: invalidateSessionMutation.isPending,
    isInvalidateAllLoading: invalidateAllSessionsMutation.isPending,

    // Errores de mutations
    createError: createSessionMutation.error,
    updateError: updateSessionMutation.error,
    refreshError: refreshSessionMutation.error,
    invalidateError: invalidateSessionMutation.error,
    invalidateAllError: invalidateAllSessionsMutation.error,

    // Utilidades
    createDefaultSession,
    extendCurrentSession,
    updateCurrentSessionActivity,
    validateSession,
    validateCurrentSession,
    cleanExpiredSessions,
    getSessionById,

    // Acciones de store
    clearSession,
    clearAllSessions,

    // Query utilities
    refetchCurrentSession: currentSessionQuery.refetch,
    refetchUserSessions: userSessionsQuery.refetch,
    refetchAllSessions: allSessionsQuery.refetch,
  };
};

// Hook específico para obtener sesión por ID
export const useSession = (id: number) => {
  return useQuery({
    queryKey: ['session', id],
    queryFn: () => sessionsService.getById(id),
    enabled: !!id,
    select: data => data.data,
  });
};
