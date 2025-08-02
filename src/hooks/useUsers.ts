import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useUsersStore } from '@/store/usersStore';
import { usersService } from '@/api/usersService';

import type {
  AuthenticatedUser,
  CreateUserDTO,
  SessionToken,
} from '@/types/user.types';

/**
 * Hook personalizado para manejar la sesión y administración de usuarios.
 * Integra Zustand (estado global) + React Query (datos remotos).
 */
export function useUsers(email?: string, password?: string) {
  const {
    users,
    currentUser,
    setUsers,
    setCurrentUser,
    logoutUser,
    addUser,
    updateUser,
    deleteUser,
    getUserProfile,
  } = useUsersStore();

  /**
   * React Query: obtener todos los usuarios
   */
  const {
    data: usersData,
    isLoading: isLoadingUsers,
    isError: isErrorUsers,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersService.getAll(),
    staleTime: 1000 * 60 * 10, // 10 minutos
  });

  useEffect(() => {
    if (usersData) {
      setUsers(usersData);
    }
  }, [usersData, setUsers]);

  const {
    data: authenticatedUser,
    isLoading: isLoadingCurrent,
    isError: isErrorCurrent,
    refetch: refetchCurrentUser,
  } = useQuery({
    queryKey: ['auth', email, password],
    queryFn: async () => {
      if (!email || !password) throw new Error('Credenciales incompletas');
      const response = await usersService.getAuthenticated(email, password);
      return response;
    },
    enabled: !!email && !!password,
    staleTime: 1000 * 60 * 10,
  });

  useEffect(() => {
    if (authenticatedUser) {
      setCurrentUser(authenticatedUser);
    }
  }, [authenticatedUser, setCurrentUser]);

  /**
   * Login: acepta usuario autenticado (real) o DTO (mock)
   */
  const login = async (user: CreateUserDTO | AuthenticatedUser) => {
    const isAuthenticatedUser = 'sessions' in user && 'preferences' in user;

    let authenticatedUser: AuthenticatedUser;
    if (isAuthenticatedUser) {
      authenticatedUser = user;
    } else {
      const fetchedUser = await usersService.getAuthenticated((user).email, (user).password);
      if (!fetchedUser) {
        throw new Error('Authenticated user not found');
      }
      authenticatedUser = fetchedUser;
      addUser(user);
    }
    setCurrentUser(authenticatedUser);
  };

  const logout = () => logoutUser();

  const isAuthenticated = !!currentUser;

  /**
   * Tokens activos: filtra sesiones no expiradas
   */
  const allValidSessions: SessionToken[] = useMemo(() => {
    if (!currentUser?.sessions) return [];
    const now = new Date();
    return currentUser.sessions.filter((s) => new Date(s.expires_at) > now);
  }, [currentUser]);

  const activeSession: SessionToken | null = useMemo(() => {
    return allValidSessions.length > 0 ? allValidSessions[0] : null;
  }, [allValidSessions]);

  const accessToken: string | null = activeSession?.token ?? null;

  return {
    // Datos principales
    users,
    currentUser,
    isAuthenticated,
    userProfile: getUserProfile(),

    // Flags de carga y error
    isLoadingUsers,
    isErrorUsers,
    isLoadingCurrent,
    isErrorCurrent,

    // Acciones
    login,
    logout,
    addUser,
    updateUser,
    deleteUser,

    // Tokens de sesión
    allValidSessions,
    activeSession,
    accessToken,

    // Recarga desde backend
    refetchUsers,
    refetchCurrentUser,
  };
}