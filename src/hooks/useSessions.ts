import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { toast } from 'sonner';

import { sessionsService } from '@/api/sessionsService';
import { useSessionStore } from '@/store/sessionStore';
import type { Session, CreateSessionDTO } from '@/types/session.types';

// Tipos optimizados
interface SessionHookOptions {
  autoRefresh?: boolean;
  refreshInterval?: number;
  onSessionExpired?: () => void;
  onSessionRefreshed?: (session: Session) => void;
  enableNotifications?: boolean;
}

interface SessionValidationResult {
  isValid: boolean;
  timeUntilExpiry: number;
  shouldRefresh: boolean;
  isExpiringSoon: boolean;
}

// Constantes
const DEFAULT_OPTIONS: Required<SessionHookOptions> = {
  autoRefresh: true,
  refreshInterval: 60 * 1000, // 1 minuto
  onSessionExpired: () => {},
  onSessionRefreshed: () => {},
  enableNotifications: true,
};

const QUERY_KEYS = {
  session: (userId: number) => ['session', userId],
  userSessions: (userId: number) => ['user-sessions', userId],
  sessionMetrics: (userId: number) => ['session-metrics', userId],
} as const;

const isDev = import.meta.env.DEV;
const TOKEN_KEY = 'access_token';
const SESSION_EXPIRY_WARNING = 5 * 60 * 1000; // 5 minutos

// Utilidades de validación de sesión
const validateSession = (session: Session | null): SessionValidationResult => {
  if (!session) {
    return {
      isValid: false,
      timeUntilExpiry: 0,
      shouldRefresh: false,
      isExpiringSoon: false,
    };
  }

  const now = Date.now();
  const expiryTime = new Date(session.expires_at).getTime();
  const timeUntilExpiry = expiryTime - now;
  const isExpiringSoon = timeUntilExpiry <= SESSION_EXPIRY_WARNING;
  const isValid = timeUntilExpiry > 0;
  const shouldRefresh = isExpiringSoon && isValid;

  return {
    isValid,
    timeUntilExpiry,
    shouldRefresh,
    isExpiringSoon,
  };
};

const generateSessionToken = (sessionId: number): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2);
  return `${sessionId}-${timestamp}-${random}`;
};

// Hook principal optimizado
export function useSession(userId?: number, options: SessionHookOptions = {}) {
  const mergedOptions = useMemo(() => ({ ...DEFAULT_OPTIONS, ...options }), [options]);
  const { _session, setSession, clearSession } = useSessionStore();
  const queryClient = useQueryClient();

  const sessionValidationRef = useRef<SessionValidationResult | null>(null);
  const warningShownRef = useRef(false);

  // Query optimizada para obtener sesión activa
  const sessionQuery = useQuery({
    queryKey: QUERY_KEYS.session(userId || 0),
    queryFn: async () => {
      if (!userId) return null;

      try {
        const sessions = await sessionsService.getByUserId(userId);
        const validSessions = sessions.filter(
          (s: Session) => new Date(s.expires_at).getTime() > Date.now(),
        );

        // Ordenar por fecha de expiración (más reciente primero)
        validSessions.sort(
          (a, b) => new Date(b.expires_at).getTime() - new Date(a.expires_at).getTime(),
        );

        return validSessions.length > 0 ? validSessions[0] : null;
      } catch (error) {
        console.error('Error fetching session:', error);
        if (mergedOptions.enableNotifications) {
          toast.error('Error al obtener la sesión');
        }
        throw error;
      }
    },
    enabled: !!userId,
    staleTime: 1000 * 60 * 2, // 2 minutos de caché
    refetchInterval: mergedOptions.autoRefresh ? mergedOptions.refreshInterval : false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

  // Mutación para login
  const loginMutation = useMutation({
    mutationFn: async (dto: CreateSessionDTO): Promise<Session> => {
      try {
        const session = await sessionsService.create(dto);
        if (!session) {
          throw new Error('No se pudo crear la sesión');
        }
        return session;
      } catch (error) {
        console.error('Login error:', error);
        if (mergedOptions.enableNotifications) {
          toast.error('Error en el inicio de sesión');
        }
        throw error;
      }
    },
    onSuccess: session => {
      setSession(session);
      const token = generateSessionToken(session.id);
      localStorage.setItem(TOKEN_KEY, token);

      if (mergedOptions.enableNotifications) {
        toast.success('Sesión iniciada correctamente');
      }

      mergedOptions.onSessionRefreshed(session);

      // Invalidar queries relacionadas
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.session(userId || 0) });
    },
    onError: error => {
      console.error('Login failed:', error);
      clearSession();
      localStorage.removeItem(TOKEN_KEY);
    },
  });

  // Mutación para logout
  const logoutMutation = useMutation({
    mutationFn: async (sessionId?: number) => {
      if (sessionId) {
        await sessionsService.delete(sessionId);
      }
    },
    onSuccess: () => {
      clearSession();
      localStorage.removeItem(TOKEN_KEY);

      if (mergedOptions.enableNotifications) {
        toast.success('Sesión cerrada correctamente');
      }

      // Limpiar todas las queries relacionadas
      queryClient.removeQueries({ queryKey: QUERY_KEYS.session(userId || 0) });
    },
    onError: error => {
      console.error('Logout error:', error);
      // Limpiar localmente aunque falle en servidor
      clearSession();
      localStorage.removeItem(TOKEN_KEY);
    },
  });

  // Manejo de expiración de sesión
  const handleSessionExpiry = useCallback(() => {
    clearSession();
    localStorage.removeItem(TOKEN_KEY);
    mergedOptions.onSessionExpired();

    if (mergedOptions.enableNotifications) {
      toast.warning('Tu sesión ha expirado');
    }

    if (isDev) {
      console.warn('Session expired');
    }
  }, [clearSession, mergedOptions]);

  // Sincronización optimizada del estado
  useEffect(() => {
    const sessionData = sessionQuery.data;
    if (!sessionData) return;

    const validation = validateSession(sessionData);
    sessionValidationRef.current = validation;

    if (validation.isValid) {
      const shouldUpdate =
        !_session ||
        new Date(_session.expires_at).getTime() < new Date(sessionData.expires_at).getTime();

      if (shouldUpdate) {
        setSession(sessionData);
        mergedOptions.onSessionRefreshed(sessionData);
      }
    } else {
      // Sesión expirada
      handleSessionExpiry();
    }
  }, [sessionQuery.data, _session, setSession, mergedOptions, handleSessionExpiry]);

  // Validación periódica de sesión
  useEffect(() => {
    if (!mergedOptions.autoRefresh) return;

    const interval = setInterval(() => {
      const validation = validateSession(_session);
      sessionValidationRef.current = validation;

      if (_session) {
        if (!validation.isValid) {
          handleSessionExpiry();
        } else if (validation.isExpiringSoon && !warningShownRef.current) {
          warningShownRef.current = true;

          if (mergedOptions.enableNotifications) {
            toast.warning(
              `Tu sesión expirará en ${Math.round(validation.timeUntilExpiry / 60000)} minutos`,
            );
          }

          // Reset warning after showing
          setTimeout(
            () => {
              warningShownRef.current = false;
            },
            5 * 60 * 1000,
          ); // 5 minutos
        }
      }
    }, mergedOptions.refreshInterval);

    return () => clearInterval(interval);
  }, [_session, mergedOptions, handleSessionExpiry]);

  // Funciones públicas optimizadas
  const login = useCallback(
    async (dto: CreateSessionDTO) => {
      return loginMutation.mutateAsync(dto);
    },
    [loginMutation],
  );

  const logout = useCallback(async () => {
    const sessionId = _session?.id;
    return logoutMutation.mutateAsync(sessionId);
  }, [logoutMutation, _session?.id]);

  const refreshSession = useCallback(() => {
    return sessionQuery.refetch();
  }, [sessionQuery]);

  const extendSession = useCallback(
    async (additionalTime: number = 60 * 60 * 1000) => {
      if (!_session) return null;

      try {
        const newExpiryTime = new Date(Date.now() + additionalTime);
        const updatedSession = {
          ..._session,
          expires_at: newExpiryTime.toISOString(),
        };

        await sessionsService.update(_session.id, { expires_at: newExpiryTime.toISOString() });
        setSession(updatedSession);

        if (mergedOptions.enableNotifications) {
          toast.success('Sesión extendida exitosamente');
        }

        return updatedSession;
      } catch (error) {
        console.error('Error extending session:', error);
        if (mergedOptions.enableNotifications) {
          toast.error('Error al extender la sesión');
        }
        throw error;
      }
    },
    [_session, setSession, mergedOptions],
  );

  // Estado derivado optimizado
  const sessionStatus = useMemo(() => {
    const validation = sessionValidationRef.current || validateSession(_session);

    return {
      isAuthenticated: validation.isValid,
      isExpiring: validation.isExpiringSoon,
      timeUntilExpiry: validation.timeUntilExpiry,
      shouldRefresh: validation.shouldRefresh,
      session: _session,
    };
  }, [_session]);

  return {
    // Estado principal
    ...sessionStatus,

    // Estados de carga
    isLoading: sessionQuery.isLoading || loginMutation.isPending,
    isError: sessionQuery.isError,
    error: sessionQuery.error,

    // Acciones
    login,
    logout,
    refreshSession,
    extendSession,

    // Estados de mutación
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,

    // Utilidades
    validation: sessionValidationRef.current,
  };
}
