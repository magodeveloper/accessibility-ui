import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import usersService from '@/api/usersService';
import { useAuthStore } from '@/store/authStore';
import { useUsersStore } from '@/store/usersStore';
import type {
  CreateUserDTO,
  UpdateUserDTO,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '@/types/user.types';

export function useUsers() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Store de autenticación global
  const {
    isAuthenticated,
    user: currentUser,
    preferences,
    session,
    login: loginAction,
    logout: logoutAction,
    updateUser: updateUserGlobal,
    isSessionValid,
  } = useAuthStore();

  // Store local de usuarios (para gestión de lista)
  const { users, setUsers, updateUser, deleteUser, getUserProfile } = useUsersStore();

  // Consulta de usuarios
  const {
    data: usersData,
    isLoading: isLoadingUsers,
    isError: isErrorUsers,
    refetch: refetchUsers,
  } = useQuery({
    queryKey: ['users'],
    queryFn: usersService.getAll,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });

  useEffect(() => {
    if (usersData) {
      setUsers(usersData);
    }
  }, [usersData, setUsers]);

  // === ACCIONES DE AUTENTICACIÓN ===
  const login = async (email: string, password: string) => {
    const success = await loginAction(email, password);
    if (success) {
      toast.success('Sesión iniciada exitosamente');
      navigate('/dashboard');
    }
    return success;
  };

  const logout = async () => {
    await logoutAction();
    toast.success('Sesión cerrada exitosamente');
    navigate('/login');
  };

  // === ACCIONES DE USUARIO ===
  const register = async (data: CreateUserDTO) => {
    const newUser = await usersService.create(data);
    queryClient.invalidateQueries({ queryKey: ['users'] });
    return newUser;
  };

  const updateProfile = async (id: number, data: UpdateUserDTO) => {
    const updated = await usersService.update(id, data);

    // Actualizar store local
    if (updated) {
      updateUser(id, updated as UpdateUserDTO);
    }

    // Si es el usuario actual, actualizar el store global
    if (currentUser && currentUser.id === id) {
      if (updated) {
        updateUserGlobal(updated);
      }
    }

    queryClient.invalidateQueries({ queryKey: ['users'] });
    return updated;
  };

  const removeUser = async (id: number) => {
    await usersService.delete(id);
    deleteUser(id);
    queryClient.invalidateQueries({ queryKey: ['users'] });
  };

  const recoverPassword = async (payload: ForgotPasswordRequest) => {
    await usersService.forgotPassword(payload);
    toast.success('Se ha enviado un enlace de recuperación a tu email');
  };

  const resetPassword = async (payload: ResetPasswordRequest) => {
    await usersService.resetPassword(payload);
    toast.success('Contraseña restablecida exitosamente');
    navigate('/login');
  };

  const changePassword = async (payload: ChangePasswordRequest) => {
    await usersService.changePassword(payload);
    toast.success('Contraseña cambiada exitosamente');
  };

  const confirmEmail = async (token: string) => {
    await usersService.confirmEmail(token);
    toast.success('Email confirmado exitosamente');
    navigate('/login');
  };

  // === MUTACIONES ===
  const registerMutation = useMutation({
    mutationFn: register,
    onSuccess: () => {
      toast.success('Usuario registrado exitosamente');
    },
    onError: error => {
      toast.error('Error al registrar usuario');
      console.error('Registration error:', error);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateUserDTO }) => updateProfile(id, data),
    onSuccess: () => {
      toast.success('Perfil actualizado exitosamente');
    },
    onError: error => {
      toast.error('Error al actualizar perfil');
      console.error('Update error:', error);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: removeUser,
    onSuccess: () => {
      toast.success('Usuario eliminado exitosamente');
    },
    onError: error => {
      toast.error('Error al eliminar usuario');
      console.error('Delete error:', error);
    },
  });

  return {
    // Estado de autenticación
    isAuthenticated,
    currentUser,
    preferences,
    token: session?.token ?? null,
    expiresAt: session?.expiresAt ?? null,
    isSessionValid,

    // Lista de usuarios
    users,
    isLoadingUsers,
    isErrorUsers,

    // Acciones de autenticación
    login,
    logout,

    // Acciones de usuario
    register: registerMutation.mutateAsync,
    updateProfile: updateMutation.mutateAsync,
    removeUser: deleteMutation.mutateAsync,
    recoverPassword,
    resetPassword,
    changePassword,
    confirmEmail,

    // Estado de mutaciones
    isRegistering: registerMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,

    // Utilidades
    getUserProfile,
    refetchUsers,
  };
}
