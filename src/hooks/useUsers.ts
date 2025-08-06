import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useUsersStore } from '@/store/usersStore';
import { usersService } from '@/api/usersService';

import type {
  CreateUserDTO,
  ForgotPasswordRequest,
  ResetPasswordRequest,
  ChangePasswordRequest,
  UpdateUserDTO,
} from '@/types/user.types';

export function useUsers() {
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
    staleTime: 1000 * 60 * 10, // 10 minutos
  });

  useEffect(() => {
    if (usersData) {
      setUsers(usersData);
    }
  }, [usersData, setUsers]);

  const login = async (email: string, password: string) => {
    const authUser = await usersService.getAuthenticated(email, password);
    if (!authUser) throw new Error('Usuario o contraseña inválidos');
    setCurrentUser(authUser);
  };

  const logout = () => {
    logoutUser();
  };

  const register = async (data: CreateUserDTO) => {
    const newUser = await usersService.create(data);
    addUser(newUser);
    return newUser;
  };

  const updateProfile = async (id: number, data: UpdateUserDTO) => {
    const updated = await usersService.update(id, data);
    updateUser(id, updated); // Actualiza store
    return updated;
  };

  const removeUser = async (id: number) => {
    await usersService.delete(id);
    deleteUser(id);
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

  const isAuthenticated = !!currentUser;

  const allValidSessions = useMemo(() => {
    if (!currentUser?.sessions) return [];
    const now = new Date();
    return currentUser.sessions.filter((s) => new Date(s.expires_at) > now);
  }, [currentUser]);

  const activeSession = useMemo(() => {
    return allValidSessions.length > 0 ? allValidSessions[0] : null;
  }, [allValidSessions]);

  const accessToken = activeSession?.token ?? null;
  const hasActiveSession = !!accessToken;

  return {
    users,
    currentUser,
    isAuthenticated,
    hasActiveSession,
    userProfile: getUserProfile(),
    isLoadingUsers,
    isErrorUsers,
    login,
    logout,
    register,
    updateProfile,
    removeUser,
    recoverPassword,
    resetPassword,
    changePassword,
    allValidSessions,
    activeSession,
    accessToken,
    refetchUsers,
  };
}