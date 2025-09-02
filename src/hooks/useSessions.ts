import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';

import { sessionsService } from '@/api/sessionsService';
import { useSessionStore } from '@/store/sessionStore';
import type { Session, CreateSessionDTO } from '@/types/session.types';

export function useSession(user_id?: number) {
  const { _session, setSession, clearSession } = useSessionStore();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['session', user_id],
    queryFn: async () => {
      if (!user_id) return null;
      const sessions = await sessionsService.getByUserId(user_id);
      // Devolvemos la sesión más reciente que no haya expirado
      const validSessions = sessions.filter((s: Session) => new Date(s.expires_at) > new Date());
      return validSessions.length > 0 ? validSessions[0] : null;
    },
    enabled: !!user_id,
    staleTime: 1000 * 60 * 5, // 5 minutos de caché
  });

  // Sincroniza el estado global cuando cambia la data desde React Query
  useEffect(() => {
    if (!data) return;

    const now = new Date();
    const expires = new Date(data.expires_at);

    if (expires > now) {
      const shouldUpdate = !_session || new Date(_session.expires_at) < expires;

      if (shouldUpdate) {
        setSession(data);
      }
    } else {
      // Si ya está expirada, la eliminamos
      clearSession();
      localStorage.removeItem('access_token');
      console.warn('Sesión recibida desde el backend ya está expirada.');
    }
  }, [data, _session, setSession, clearSession]);

  // Temporizador para validar expiración de sesión cada minuto
  useEffect(() => {
    const interval = setInterval(() => {
      if (_session?.expires_at) {
        const expires = new Date(_session.expires_at);
        const now = new Date();
        if (expires <= now) {
          clearSession();
          localStorage.removeItem('access_token');
          console.warn('Sesión expirada automáticamente.');
        }
      }
    }, 60 * 1000); // cada 1 minuto

    return () => clearInterval(interval);
  }, [_session, clearSession]);

  // Login real al backend
  const login = async (dto: CreateSessionDTO) => {
    try {
      const session = await sessionsService.create(dto);
      if (session) {
        setSession(session);
        const token = `token-${session.id}-${Date.now()}`;
        localStorage.setItem('access_token', token);
      }
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    }
  };

  // Logout y limpieza local
  const logout = async () => {
    if (_session?.id) {
      await sessionsService.delete(_session.id);
    }
    clearSession();
    localStorage.removeItem('access_token');
  };

  const isAuthenticated = !!_session;

  return {
    session: _session,
    isAuthenticated,
    isLoading,
    isError,
    login,
    logout,
    refetchSession: refetch,
  };
}
