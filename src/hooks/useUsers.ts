import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { usersService } from '@/api/usersService';
import { useAuthStore } from '@/store/authStore';
import { useUsersStore } from '@/store/usersStore';
import type {
  CreateUserDTO,
  UpdateUserDTO,
  User,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '@/types/user.types';

// Tipos optimizados
interface UserHookOptions {
  enableAutoFetch?: boolean;
  enableNotifications?: boolean;
  cacheTime?: number;
  retryAttempts?: number;
  onUserCreated?: (user: User) => void;
  onUserUpdated?: (user: User) => void;
  onUserDeleted?: (userId: number) => void;
}

interface UserFilters {
  search?: string;
  role?: string;
  isActive?: boolean;
  limit?: number;
  offset?: number;
}

interface UserStats {
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  adminUsers: number;
  regularUsers: number;
}

interface UserValidation {
  isValidEmail: (email: string) => boolean;
  isValidPassword: (password: string) => boolean;
  isValidUserData: (data: Partial<User>) => { isValid: boolean; errors: string[] };
}

// Constantes optimizadas
const DEFAULT_OPTIONS: Required<UserHookOptions> = {
  enableAutoFetch: false,
  enableNotifications: true,
  cacheTime: 5 * 60 * 1000, // 5 minutos
  retryAttempts: 2,
  onUserCreated: () => {},
  onUserUpdated: () => {},
  onUserDeleted: () => {},
};

const QUERY_KEYS = {
  users: ['users'],
  user: (id: number) => ['user', id],
  userProfile: (id: number) => ['user-profile', id],
  userStats: ['user-stats'],
  filteredUsers: (filters: UserFilters) => ['users', 'filtered', filters],
} as const;

const isDev = import.meta.env.DEV;

// Utilidades de validación
const createUserValidation = (): UserValidation => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

  return {
    isValidEmail: (email: string) => emailRegex.test(email),
    isValidPassword: (password: string) => passwordRegex.test(password),
    isValidUserData: (data: Partial<User>) => {
      const errors: string[] = [];

      if (data.email && !emailRegex.test(data.email)) {
        errors.push('Email inválido');
      }

      if (data.name && data.name.length < 2) {
        errors.push('Nombre debe tener al menos 2 caracteres');
      }

      if (data.name && data.name.length > 50) {
        errors.push('Nombre no puede exceder 50 caracteres');
      }

      return {
        isValid: errors.length === 0,
        errors,
      };
    },
  };
};

// Utilidad para calcular estadísticas
const calculateUserStats = (users: User[]): UserStats => {
  const totalUsers = users.length;
  const activeUsers = users.filter(user => user.status !== 'inactive').length;
  const inactiveUsers = totalUsers - activeUsers;
  const adminUsers = users.filter(user => user.role === 'admin').length;
  const regularUsers = totalUsers - adminUsers;

  return {
    totalUsers,
    activeUsers,
    inactiveUsers,
    adminUsers,
    regularUsers,
  };
};

// Hook principal optimizado
export function useUsers(options: UserHookOptions = {}) {
  const mergedOptions = useMemo(() => ({ ...DEFAULT_OPTIONS, ...options }), [options]);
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

  // Store local de usuarios
  const { users, setUsers, updateUser, deleteUser, getUserProfile } = useUsersStore();

  // Validaciones y estadísticas
  const validation = useMemo(() => createUserValidation(), []);
  const userStats = useMemo(() => calculateUserStats(users), [users]);

  // Query optimizada para usuarios
  const usersQuery = useQuery({
    queryKey: QUERY_KEYS.users,
    queryFn: async () => {
      try {
        const data = await usersService.getAll();
        if (isDev) {
          console.log('Users fetched:', data?.length);
        }
        return data;
      } catch (error) {
        if (mergedOptions.enableNotifications) {
          toast.error('Error al cargar usuarios');
        }
        throw error;
      }
    },
    enabled: mergedOptions.enableAutoFetch && isAuthenticated,
    staleTime: mergedOptions.cacheTime,
    retry: mergedOptions.retryAttempts,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
  });

  // Sincronizar datos con store local
  useEffect(() => {
    if (usersQuery.data && Array.isArray(usersQuery.data)) {
      setUsers(usersQuery.data);
    }
  }, [usersQuery.data, setUsers]);

  // === ACCIONES DE AUTENTICACIÓN OPTIMIZADAS ===
  const login = useCallback(
    async (email: string, password: string) => {
      if (!validation.isValidEmail(email)) {
        toast.error('Email inválido');
        return false;
      }

      const success = await loginAction(email, password);
      if (success) {
        if (mergedOptions.enableNotifications) {
          toast.success('Sesión iniciada exitosamente');
        }
        navigate('/dashboard');
      }
      return success;
    },
    [loginAction, navigate, validation, mergedOptions],
  );

  const logout = useCallback(async () => {
    await logoutAction();
    if (mergedOptions.enableNotifications) {
      toast.success('Sesión cerrada exitosamente');
    }
    navigate('/login');
  }, [logoutAction, navigate, mergedOptions]);

  // === MUTACIONES OPTIMIZADAS ===
  const createUserMutation = useMutation({
    mutationFn: async (data: CreateUserDTO) => {
      const validationResult = validation.isValidUserData(data);
      if (!validationResult.isValid) {
        throw new Error(validationResult.errors.join(', '));
      }
      return await usersService.create(data);
    },
    onSuccess: newUser => {
      if (newUser) {
        queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users });
        mergedOptions.onUserCreated(newUser);
        if (mergedOptions.enableNotifications) {
          toast.success('Usuario creado exitosamente');
        }
      }
    },
    onError: error => {
      if (mergedOptions.enableNotifications) {
        toast.error(`Error al crear usuario: ${error.message}`);
      }
      console.error('Create user error:', error);
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateUserDTO }) => {
      const validationResult = validation.isValidUserData(data);
      if (!validationResult.isValid) {
        throw new Error(validationResult.errors.join(', '));
      }
      return await usersService.update(id, data);
    },
    onSuccess: (updatedUser, { id }) => {
      if (updatedUser) {
        updateUser(id, updatedUser as UpdateUserDTO);

        // Si es el usuario actual, actualizar el store global
        if (currentUser && currentUser.id === id) {
          updateUserGlobal(updatedUser);
        }

        mergedOptions.onUserUpdated(updatedUser);
      }

      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users });
      if (mergedOptions.enableNotifications) {
        toast.success('Usuario actualizado exitosamente');
      }
    },
    onError: error => {
      if (mergedOptions.enableNotifications) {
        toast.error(`Error al actualizar usuario: ${error.message}`);
      }
      console.error('Update user error:', error);
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (id: number) => {
      await usersService.delete(id);
      return id;
    },
    onSuccess: deletedId => {
      deleteUser(deletedId);
      mergedOptions.onUserDeleted(deletedId);
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.users });
      if (mergedOptions.enableNotifications) {
        toast.success('Usuario eliminado exitosamente');
      }
    },
    onError: error => {
      if (mergedOptions.enableNotifications) {
        toast.error('Error al eliminar usuario');
      }
      console.error('Delete user error:', error);
    },
  });

  // === ACCIONES DE CONTRASEÑA ===
  const forgotPasswordMutation = useMutation({
    mutationFn: async (payload: ForgotPasswordRequest) => {
      if (!validation.isValidEmail(payload.email)) {
        throw new Error('Email inválido');
      }
      await usersService.forgotPassword(payload);
    },
    onSuccess: () => {
      if (mergedOptions.enableNotifications) {
        toast.success('Se ha enviado un enlace de recuperación a tu email');
      }
    },
    onError: error => {
      if (mergedOptions.enableNotifications) {
        toast.error(`Error: ${error.message}`);
      }
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: async (payload: ResetPasswordRequest) => {
      if (!validation.isValidPassword(payload.new_password)) {
        throw new Error(
          'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial',
        );
      }
      await usersService.resetPassword(payload);
    },
    onSuccess: () => {
      if (mergedOptions.enableNotifications) {
        toast.success('Contraseña restablecida exitosamente');
      }
      navigate('/login');
    },
    onError: error => {
      if (mergedOptions.enableNotifications) {
        toast.error(`Error: ${error.message}`);
      }
    },
  });

  const changePasswordMutation = useMutation({
    mutationFn: async (payload: ChangePasswordRequest) => {
      if (!validation.isValidPassword(payload.new_password)) {
        throw new Error('La nueva contraseña no cumple con los requisitos de seguridad');
      }
      await usersService.changePassword(payload);
    },
    onSuccess: () => {
      if (mergedOptions.enableNotifications) {
        toast.success('Contraseña cambiada exitosamente');
      }
    },
    onError: error => {
      if (mergedOptions.enableNotifications) {
        toast.error(`Error: ${error.message}`);
      }
    },
  });

  const confirmEmailMutation = useMutation({
    mutationFn: (token: string) => usersService.confirmEmail(token),
    onSuccess: () => {
      if (mergedOptions.enableNotifications) {
        toast.success('Email confirmado exitosamente');
      }
      navigate('/login');
    },
    onError: error => {
      if (mergedOptions.enableNotifications) {
        toast.error('Error al confirmar email');
      }
      console.error('Confirm email error:', error);
    },
  });

  // === FUNCIONES UTILITARIAS ===
  const searchUsers = useCallback(
    (searchTerm: string) => {
      if (!searchTerm.trim()) return users;

      return users.filter(
        user =>
          user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          user.email.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    },
    [users],
  );

  const filterUsers = useCallback(
    (filters: UserFilters) => {
      let filtered = users;

      if (filters.search) {
        filtered = searchUsers(filters.search);
      }

      if (filters.role) {
        filtered = filtered.filter(user => user.role === filters.role);
      }

      if (filters.isActive !== undefined) {
        filtered = filtered.filter(user =>
          filters.isActive ? user.status === 'active' : user.status === 'inactive',
        );
      }

      if (filters.limit) {
        const offset = filters.offset || 0;
        filtered = filtered.slice(offset, offset + filters.limit);
      }

      return filtered;
    },
    [users, searchUsers],
  );

  const loadUsers = useCallback(async () => {
    return usersQuery.refetch();
  }, [usersQuery]);

  const refreshUser = useCallback(
    async (userId: number) => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.user(userId) });
    },
    [queryClient],
  );

  return {
    // === ESTADO DE AUTENTICACIÓN ===
    isAuthenticated,
    currentUser,
    preferences,
    token: session?.token ?? null,
    expiresAt: session?.expiresAt ?? null,
    isSessionValid,

    // === DATOS DE USUARIOS ===
    users,
    userStats,
    isLoadingUsers: usersQuery.isLoading,
    isErrorUsers: usersQuery.isError,
    usersError: usersQuery.error,

    // === ACCIONES DE AUTENTICACIÓN ===
    login,
    logout,

    // === ACCIONES DE USUARIO ===
    createUser: createUserMutation.mutateAsync,
    updateUser: updateUserMutation.mutateAsync,
    deleteUser: deleteUserMutation.mutateAsync,

    // === ACCIONES DE CONTRASEÑA ===
    forgotPassword: forgotPasswordMutation.mutateAsync,
    resetPassword: resetPasswordMutation.mutateAsync,
    changePassword: changePasswordMutation.mutateAsync,
    confirmEmail: confirmEmailMutation.mutateAsync,

    // === ESTADOS DE CARGA ===
    isCreating: createUserMutation.isPending,
    isUpdating: updateUserMutation.isPending,
    isDeleting: deleteUserMutation.isPending,
    isForgettingPassword: forgotPasswordMutation.isPending,
    isResettingPassword: resetPasswordMutation.isPending,
    isChangingPassword: changePasswordMutation.isPending,
    isConfirmingEmail: confirmEmailMutation.isPending,

    // === UTILIDADES ===
    validation,
    searchUsers,
    filterUsers,
    getUserProfile,
    loadUsers,
    refreshUser,
    refetchUsers: usersQuery.refetch,
  };
}
