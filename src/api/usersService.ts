import type { LoginRequest, LoginResponse } from '@/types/auth.types';
import type { ApiResponse } from '@/types/common.types';
import type {
  User,
  PublicUser,
  CreateUserDTO,
  UpdateUserDTO,
  ChangePasswordRequest,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '@/types/user.types';

import { apiClient } from './client';

/**
 * Servicio para gestionar usuarios y autenticación
 * Optimizado con lazy imports, manejo de errores mejorado y funcionalidades avanzadas
 */
export const usersService = {
  /**
   * Obtener todos los usuarios
   */
  getAll: async (): Promise<User[]> => {
    try {
      const response = await apiClient.get<ApiResponse<User[]>>('/users');
      return response.data.data ?? [];
    } catch (error) {
      console.error('👥 UsersService.getAll error:', error);
      return [];
    }
  },

  /**
   * Obtener usuario por ID
   */
  getById: async (id: number): Promise<PublicUser | null> => {
    try {
      const response = await apiClient.get<ApiResponse<PublicUser>>(`/users/${id}`);
      return response.data.data ?? null;
    } catch (error) {
      console.error(`👥 UsersService.getById error (ID: ${id}):`, error);
      return null;
    }
  },

  /**
   * Obtener usuario por email
   */
  getByEmail: async (email: string): Promise<PublicUser | null> => {
    try {
      const response = await apiClient.get<ApiResponse<PublicUser>>(`/users/by-email/${email}`);
      return response.data.data ?? null;
    } catch (error) {
      console.error(`👥 UsersService.getByEmail error (Email: ${email}):`, error);
      return null;
    }
  },

  /**
   * Login de usuario
   */
  login: async (
    credentials: LoginRequest,
    showNotification = true,
  ): Promise<LoginResponse | null> => {
    try {
      const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', credentials);
      const loginData = response.data.data;

      if (loginData && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('usersService.success.login'));
      }

      return loginData ?? null;
    } catch (error) {
      console.error('👥 UsersService.login error:', error);
      throw error;
    }
  },

  /**
   * Logout de usuario
   */
  logout: async (showNotification = true): Promise<boolean> => {
    try {
      await apiClient.post('/auth/logout');

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('usersService.success.logout'));
      }

      return true;
    } catch (error) {
      console.error('👥 UsersService.logout error:', error);
      return false;
    }
  },

  /**
   * Registro de usuario
   */
  register: async (
    userData: CreateUserDTO,
    showNotification = true,
  ): Promise<PublicUser | null> => {
    try {
      // Validar datos antes de enviar
      if (!usersService.validateUserData(userData)) {
        return null;
      }

      const response = await apiClient.post<ApiResponse<PublicUser>>('/auth/register', userData);
      const newUser = response.data.data;

      if (newUser && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('usersService.success.registered'));
      }

      return newUser ?? null;
    } catch (error) {
      console.error('👥 UsersService.register error:', error);
      throw error;
    }
  },

  /**
   * Crear usuario (admin)
   */
  create: async (userData: CreateUserDTO, showNotification = true): Promise<PublicUser | null> => {
    try {
      // Validar datos antes de enviar
      if (!usersService.validateUserData(userData)) {
        return null;
      }

      const response = await apiClient.post<ApiResponse<PublicUser>>('/users', userData);
      const newUser = response.data.data;

      if (newUser && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('usersService.success.created'));
      }

      return newUser ?? null;
    } catch (error) {
      console.error('👥 UsersService.create error:', error);
      throw error;
    }
  },

  /**
   * Actualizar usuario
   */
  update: async (
    id: number,
    data: UpdateUserDTO,
    showNotification = true,
  ): Promise<PublicUser | null> => {
    try {
      const response = await apiClient.patch<ApiResponse<PublicUser>>(`/users/${id}`, data);
      const updatedUser = response.data.data;

      if (updatedUser && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('usersService.success.updated'));
      }

      return updatedUser ?? null;
    } catch (error) {
      console.error(`👥 UsersService.update error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Eliminar usuario
   */
  delete: async (id: number, showNotification = true): Promise<boolean> => {
    try {
      await apiClient.delete(`/users/${id}`);

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('usersService.success.deleted'));
      }

      return true;
    } catch (error) {
      console.error(`👥 UsersService.delete error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Cambiar contraseña
   */
  changePassword: async (
    data: ChangePasswordRequest,
    showNotification = true,
  ): Promise<boolean> => {
    try {
      await apiClient.post('/auth/change-password', data);

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('usersService.success.passwordChanged'));
      }

      return true;
    } catch (error) {
      console.error('👥 UsersService.changePassword error:', error);
      throw error;
    }
  },

  /**
   * Solicitar recuperación de contraseña
   */
  forgotPassword: async (
    data: ForgotPasswordRequest,
    showNotification = true,
  ): Promise<boolean> => {
    try {
      await apiClient.post('/auth/forgot-password', data);

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('usersService.success.passwordResetRequested'));
      }

      return true;
    } catch (error) {
      console.error('👥 UsersService.forgotPassword error:', error);
      throw error;
    }
  },

  /**
   * Restablecer contraseña
   */
  resetPassword: async (data: ResetPasswordRequest, showNotification = true): Promise<boolean> => {
    try {
      await apiClient.post('/auth/reset-password', data);

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('usersService.success.passwordReset'));
      }

      return true;
    } catch (error) {
      console.error('👥 UsersService.resetPassword error:', error);
      throw error;
    }
  },

  /**
   * Confirmar email
   */
  confirmEmail: async (token: string, showNotification = true): Promise<boolean> => {
    try {
      await apiClient.post('/auth/confirm-email', { token });

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('usersService.success.emailConfirmed'));
      }

      return true;
    } catch (error) {
      console.error(`👥 UsersService.confirmEmail error (Token: ${token}):`, error);
      throw error;
    }
  },

  /**
   * Validar token de recuperación
   */
  validateResetToken: async (token: string): Promise<boolean> => {
    try {
      const response = await apiClient.post<ApiResponse<{ valid: boolean }>>(
        '/auth/validate-reset-token',
        { token },
      );

      return response.data.data?.valid || false;
    } catch (error) {
      console.error(`👥 UsersService.validateResetToken error (Token: ${token}):`, error);
      return false;
    }
  },

  /**
   * Verificar disponibilidad de email
   */
  checkEmailAvailability: async (email: string): Promise<boolean> => {
    try {
      const response = await apiClient.post<ApiResponse<{ available: boolean }>>(
        '/auth/check-email',
        { email },
      );

      return response.data.data?.available || false;
    } catch (error) {
      console.error(`👥 UsersService.checkEmailAvailability error (Email: ${email}):`, error);
      return false;
    }
  },

  /**
   * Verificar si el token es válido
   */
  isTokenValid: (): boolean => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return false;

      // Verificar si el token no ha expirado
      const tokenData = JSON.parse(atob(token.split('.')[1]));
      return tokenData.exp > Date.now() / 1000;
    } catch (error) {
      console.error('👥 UsersService.isTokenValid error:', error);
      return false;
    }
  },

  /**
   * Obtener información del token actual
   */
  getTokenInfo: (): { userId?: number; email?: string; exp?: number } | null => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return null;

      const tokenData = JSON.parse(atob(token.split('.')[1]));
      return {
        userId: tokenData.sub,
        email: tokenData.email,
        exp: tokenData.exp,
      };
    } catch (error) {
      console.error('👥 UsersService.getTokenInfo error:', error);
      return null;
    }
  },

  /**
   * Refrescar token de acceso
   */
  refreshToken: async (): Promise<string | null> => {
    try {
      const response =
        await apiClient.post<ApiResponse<{ access_token: string }>>('/auth/refresh-token');

      return response.data.data?.access_token ?? null;
    } catch (error) {
      console.error('👥 UsersService.refreshToken error:', error);
      return null;
    }
  },

  /**
   * Obtener estadísticas de usuarios (admin)
   */
  getStats: async (): Promise<{
    total: number;
    active: number;
    pending: number;
    suspended: number;
    recentRegistrations?: number;
  } | null> => {
    try {
      const response = await apiClient.get<
        ApiResponse<{
          total: number;
          active: number;
          pending: number;
          suspended: number;
          recentRegistrations?: number;
        }>
      >('/users/stats');

      return response.data.data ?? null;
    } catch (error) {
      console.error('👥 UsersService.getStats error:', error);
      return null;
    }
  },

  /**
   * Búsqueda de usuarios con filtros
   */
  search: async (query: {
    search?: string;
    role?: string;
    status?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ users: PublicUser[]; total: number }> => {
    try {
      const response = await apiClient.get<ApiResponse<{ users: PublicUser[]; total: number }>>(
        '/users/search',
        { params: query },
      );

      return response.data.data ?? { users: [], total: 0 };
    } catch (error) {
      console.error('👥 UsersService.search error:', error);
      return { users: [], total: 0 };
    }
  },

  /**
   * Validación avanzada de datos de usuario
   */
  validateUserData: (userData: Partial<CreateUserDTO>): boolean => {
    try {
      const errors: string[] = [];

      // Validar email
      if (!userData.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email)) {
        errors.push('Email válido es requerido');
      }

      // Validar nombre
      if (!userData.name || userData.name.length < 2) {
        errors.push('Nombre debe tener al menos 2 caracteres');
      }

      // Validar contraseña (si se proporciona)
      if (userData.password) {
        if (userData.password.length < 8) {
          errors.push('Contraseña debe tener al menos 8 caracteres');
        }
        if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(userData.password)) {
          errors.push('Contraseña debe contener al menos una mayúscula, una minúscula y un número');
        }
      }

      // Validar rol (si se proporciona)
      if (userData.role && !['admin', 'user', 'moderator'].includes(userData.role)) {
        errors.push('Rol debe ser admin, user o moderator');
      }

      if (errors.length > 0) {
        console.warn('👥 Validation errors:', errors);
        return false;
      }

      return true;
    } catch (error) {
      console.error('👥 UsersService.validateUserData error:', error);
      return false;
    }
  },
};
