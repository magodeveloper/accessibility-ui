import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { usersService } from '../api/usersService';
import { useUsersStore } from '../store/usersStore';
import type { UserRole, UserStatus } from '../types/common.types';
import type {
  User,
  AuthenticatedUser,
  CreateUserDTO,
  CreateUserWithPreferencesDTO,
  UpdateUserWithPreferencesDTO,
  LoginRequest,
  LoginResponse,
  LogoutResponse,
  ResetPasswordRequest,
} from '../types/user.types';

interface UserHookOptions {
  enableAutoRefresh?: boolean;
  refreshInterval?: number;
  onUserUpdated?: (user: User) => void;
  enableNotifications?: boolean;
}

const DEFAULT_OPTIONS: Required<UserHookOptions> = {
  enableAutoRefresh: false,
  refreshInterval: 5 * 60 * 1000, // 5 minutos
  onUserUpdated: () => {},
  enableNotifications: true,
};

// Hook principal para gestión de usuarios
export const useUsers = (options: UserHookOptions = {}) => {
  const queryClient = useQueryClient();
  const {
    currentUser,
    users,
    isAuthenticated,
    isLoading: storeIsLoading,
    setCurrentUser,
    logout,
  } = useUsersStore();

  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };

  // ===============================
  // QUERIES
  // ===============================

  // Query para obtener todos los usuarios (admin)
  const usersQuery = useQuery({
    queryKey: ['users'],
    queryFn: () => usersService.getAll(),
    enabled: currentUser?.role === 'admin',
    select: data => data || [],
    staleTime: 5 * 60 * 1000, // 5 minutos
    refetchInterval: mergedOptions.enableAutoRefresh ? mergedOptions.refreshInterval : false,
  });

  // ===============================
  // MUTATIONS
  // ===============================

  // Mutation para crear usuario
  const createUserMutation = useMutation({
    mutationFn: (data: CreateUserDTO) => usersService.create(data),
    onSuccess: response => {
      if (response) {
        queryClient.invalidateQueries({ queryKey: ['users'] });
        if (mergedOptions.enableNotifications) {
          console.log('User created successfully');
        }
      }
    },
    onError: error => {
      console.error('Create user failed:', error);
    },
  });

  // Mutation para crear usuario con preferencias
  const createUserWithPreferencesMutation = useMutation({
    mutationFn: (data: CreateUserWithPreferencesDTO) => usersService.createWithPreferences(data),
    onSuccess: response => {
      if (response) {
        queryClient.invalidateQueries({ queryKey: ['users'] });
        if (mergedOptions.enableNotifications) {
          console.log('User with preferences created successfully');
        }
      }
    },
    onError: error => {
      console.error('Create user with preferences failed:', error);
    },
  });

  // Mutation para actualizar usuario con preferencias
  const updateUserWithPreferencesMutation = useMutation({
    mutationFn: ({ email, data }: { email: string; data: UpdateUserWithPreferencesDTO }) =>
      usersService.updateWithPreferences(email, data),
    onSuccess: response => {
      if (response) {
        queryClient.invalidateQueries({ queryKey: ['users'] });
        if (mergedOptions.enableNotifications) {
          console.log('User with preferences updated successfully');
        }
      }
    },
    onError: error => {
      console.error('Update user with preferences failed:', error);
    },
  });

  // Mutation para login
  const loginMutation = useMutation({
    mutationFn: (data: LoginRequest) => usersService.login(data),
    onSuccess: (response: LoginResponse) => {
      if (response?.user) {
        const authenticatedUser: AuthenticatedUser = {
          id: response.user.id,
          nickname: response.user.nickname,
          name: response.user.name,
          lastname: response.user.lastname,
          email: response.user.email,
          role: response.user.role as UserRole,
          status: response.user.status as UserStatus,
          emailConfirmed: response.user.emailConfirmed,
          lastLogin: response.user.lastLogin,
          registrationDate: response.user.registrationDate,
          createdAt: response.user.createdAt,
          updatedAt: response.user.updatedAt,
          preference: response.user.preference || {
            id: 0,
            theme: 'light',
            language: 'en',
            wcagVersion: '2.1',
            contrastLevel: 'AA',
            fontSize: 'medium',
            keyboardNavigation: true,
            screenReaderSupport: false,
            colorBlindSupport: false,
            animationReduction: false,
            dataRetention: true,
            emailNotifications: true,
            userId: response.user.id,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        };
        setCurrentUser(authenticatedUser);
        queryClient.invalidateQueries({ queryKey: ['user', 'current'] });
        if (mergedOptions.enableNotifications) {
          console.log('Login successful');
        }
      }
    },
    onError: error => {
      console.error('Login failed:', error);
    },
  });

  // Mutation para logout
  const logoutMutation = useMutation({
    mutationFn: (email: string) => usersService.logout(email),
    onSuccess: (response: LogoutResponse) => {
      if (response) {
        logout();
        queryClient.clear();
        if (mergedOptions.enableNotifications) {
          console.log('Logout successful');
        }
      }
    },
    onError: error => {
      console.error('Logout failed:', error);
    },
  });

  // Mutation para resetear contraseña
  const resetPasswordMutation = useMutation({
    mutationFn: (data: ResetPasswordRequest) => usersService.resetPassword(data),
    onSuccess: () => {
      if (mergedOptions.enableNotifications) {
        console.log('Password reset email sent');
      }
    },
    onError: error => {
      console.error('Reset password failed:', error);
    },
  });

  // ===============================
  // UTILITY FUNCTIONS
  // ===============================

  // Verificar si el usuario actual tiene un rol específico
  const hasRole = useCallback(
    (role: string) => {
      return currentUser?.role === role;
    },
    [currentUser],
  );

  // Verificar si el usuario actual puede realizar una acción
  const canPerformAction = useCallback(
    (action: string) => {
      if (!currentUser) return false;

      switch (action) {
        case 'create_user':
        case 'delete_user':
        case 'view_all_users':
          return currentUser.role === 'admin';
        case 'update_user':
          return ['admin', 'moderator'].includes(currentUser.role);
        default:
          return false;
      }
    },
    [currentUser],
  );

  // ===============================
  // RETURN OBJECT
  // ===============================

  return {
    // Datos
    users: usersQuery.data || users || [],
    currentUser,

    // Estados de loading
    isLoading: usersQuery.isLoading || storeIsLoading,
    isUsersLoading: usersQuery.isLoading,

    // Estados de error
    error: usersQuery.error,
    usersError: usersQuery.error,

    // Estado de autenticación
    isAuthenticated,

    // Acciones de mutation
    createUser: createUserMutation.mutate,
    createUserWithPreferences: createUserWithPreferencesMutation.mutate,
    updateUserWithPreferences: updateUserWithPreferencesMutation.mutate,
    login: loginMutation.mutate,
    logout: logoutMutation.mutate,
    resetPassword: resetPasswordMutation.mutate,

    // Estados de mutations
    isCreateLoading: createUserMutation.isPending,
    isCreateWithPreferencesLoading: createUserWithPreferencesMutation.isPending,
    isUpdateWithPreferencesLoading: updateUserWithPreferencesMutation.isPending,
    isLoginLoading: loginMutation.isPending,
    isLogoutLoading: logoutMutation.isPending,
    isResetPasswordLoading: resetPasswordMutation.isPending,

    // Errores de mutations
    createError: createUserMutation.error,
    createWithPreferencesError: createUserWithPreferencesMutation.error,
    updateWithPreferencesError: updateUserWithPreferencesMutation.error,
    loginError: loginMutation.error,
    logoutError: logoutMutation.error,
    resetPasswordError: resetPasswordMutation.error,

    // Utilidades
    hasRole,
    canPerformAction,

    // Query utilities
    refetchUsers: usersQuery.refetch,
  };
};

// Hook específico para obtener usuario por ID
export const useUser = (id: number) => {
  return useQuery({
    queryKey: ['user', id],
    queryFn: () => usersService.getById(id),
    enabled: !!id,
    select: data => data,
  });
};
