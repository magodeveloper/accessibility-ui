import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSessionStore } from '@/store/sessionStore';
import { sessionsService } from '@/api/sessionsService';
import type { CreateSessionDTO } from '@/types/session.types';

export function useSession(user_id?: number) {
  const {
    session,
    setSession,
    clearSession,
  } = useSessionStore();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['session', user_id],
    queryFn: () => sessionsService.getByUserId(user_id!),
    enabled: !!user_id,
    staleTime: 1000 * 60 * 5, // 5 minutos de caché
  });

  // Sincroniza el estado global cuando cambia la data desde React Query
  React.useEffect(() => {
    if (!data) return;

    const now = new Date();
    const expires = new Date(data.expires_at);

    if (expires > now) {
      const shouldUpdate =
        !session || new Date(session.expires_at) < expires;

      if (shouldUpdate) {
        setSession(data);
      }
    } else {
      // Si ya está expirada, la eliminamos
      clearSession();
      localStorage.removeItem('access_token');
      console.warn('Sesión recibida desde el backend ya está expirada.');
    }
  }, [data, session, setSession, clearSession]);

  // Temporizador para validar expiración de sesión cada minuto
  React.useEffect(() => {
    const interval = setInterval(() => {
      if (session?.expires_at) {
        const expires = new Date(session.expires_at);
        const now = new Date();
        if (expires <= now) {
          clearSession();
          localStorage.removeItem('access_token');
          console.warn('Sesión expirada automáticamente.');
        }
      }
    }, 60 * 1000); // cada 1 minuto

    return () => clearInterval(interval);
  }, [session, clearSession]);

  // Login real al backend
  const login = async (dto: CreateSessionDTO) => {
    try {
      const session = await sessionsService.create(dto);
      setSession(session);
      localStorage.setItem('access_token', session.token);
    } catch (error) {
      console.error('Error en login:', error);
      throw error;
    }
  };

  // Logout y limpieza local
  const logout = async () => {
    if (session?.id) {
      await sessionsService.delete(session.id);
    }
    clearSession();
    localStorage.removeItem('access_token');
  };

  const isAuthenticated = !!session;

  return {
    session,
    isAuthenticated,
    isLoading,
    isError,
    login,
    logout,
    refetchSession: refetch,
  };
}