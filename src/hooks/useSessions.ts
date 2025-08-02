import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSessionStore } from '@/store/sessionStore';
import { sessionsService } from '@/api/sessionsService';
import type { CreateSessionDTO } from '@/types/session.types';

/**
 * Hook personalizado para manejar sesión de usuario
 * Integra Zustand (estado global) + React Query (datos remotos)
 */
export function useSession(user_id?: number) {
  const {
    session,
    setSession,
    createSession,
    clearSession,
  } = useSessionStore();

  // React Query: obtiene la sesión desde el backend al cargar
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['session', user_id],
    queryFn: () => sessionsService.getByUserId(user_id!),
    enabled: !!user_id,
    staleTime: 1000 * 60 * 5, // 5 minutos de caché
  });

  // Sincroniza el estado global cuando cambia la data
  React.useEffect(() => {
    if (data && !session) {
      setSession(data);
    }
  }, [data, session, setSession]);

  const login = (dto: CreateSessionDTO) => {
    createSession(dto);
    // Si usas backend, puedes llamar a sessionsService.create(dto) aquí
  };

  const logout = () => {
    clearSession();
    // Aquí puedes limpiar localStorage o hacer un API logout si aplica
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