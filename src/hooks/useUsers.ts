import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useUsersStore } from '@/store/usersStore';
import { usersService } from '@/api/usersService';

import type {
  AuthenticatedUser,
  CreateUserDTO,
  SessionToken,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
} from '@/types/user.types';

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

  const {
    data: usersData,
    isLoading: isLoadingUsers,
    isError: isErrorUsers,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ['users'],
    queryFn: () => usersService.getAll(),
    staleTime: 1000 * 60 * 10,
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
      return await usersService.getAuthenticated(email, password);
    },
    enabled: !!email && !!password,
    staleTime: 1000 * 60 * 10,
  });

  useEffect(() => {
    if (authenticatedUser) {
      setCurrentUser(authenticatedUser);
    }
  }, [authenticatedUser, setCurrentUser]);

  const login = async (user: CreateUserDTO | AuthenticatedUser) => {
    const isAuthenticatedUser = 'sessions' in user && 'preferences' in user;

    let authenticated: AuthenticatedUser;
    if (isAuthenticatedUser) {
      authenticated = user;
    } else {
      const fetched = await usersService.getAuthenticated(user.email, user.password);
      if (!fetched) throw new Error('Usuario no encontrado');
      authenticated = fetched;
      addUser(user);
    }
    setCurrentUser(authenticated);
  };

  const register = async (data: CreateUserDTO) => {
    const newUser = await usersService.create(data);
    addUser(newUser);
    return newUser;
  };

  const recoverPassword = async (payload: ForgotPasswordRequest) => {
    await usersService.forgotPassword(payload.email);
  };

  const resetPassword = async (payload: ResetPasswordRequest) => {
    await usersService.resetPassword(payload.token, payload.new_password);
  };

  const changePassword = async (id: number, payload: ChangePasswordRequest) => {
    await usersService.changePassword(id, payload);
  };

  const logout = () => logoutUser();

  const isAuthenticated = !!currentUser;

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
    users,
    currentUser,
    isAuthenticated,
    userProfile: getUserProfile(),

    isLoadingUsers,
    isErrorUsers,
    isLoadingCurrent,
    isErrorCurrent,

    login,
    logout,
    register,
    updateUser,
    deleteUser,
    recoverPassword,
    resetPassword,
    changePassword,

    allValidSessions,
    activeSession,
    accessToken,

    refetchUsers,
    refetchCurrentUser,
  };
}