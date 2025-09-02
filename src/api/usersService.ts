import { toast } from 'sonner';

import i18n from '@/i18n/config';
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

export const usersService = {
  // === OBTENER TODOS LOS USUARIOS ===
  getAll: async (): Promise<User[]> => {
    try {
      const response = await apiClient.get<ApiResponse<User[]>>('/users');
      return response.data.data ?? [];
    } catch (error) {
      toast.error(i18n.t('usersService.errors.fetchAll'));
      console.error('getAll error:', error);
      return [];
    }
  },

  // === OBTENER USUARIO POR ID ===
  getById: async (id: number): Promise<PublicUser | undefined> => {
    try {
      const response = await apiClient.get<ApiResponse<PublicUser>>(`/users/${id}`);
      return response.data.data;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.fetchOne'));
      console.error(`getById error (ID: ${id}):`, error);
      return undefined;
    }
  },

  // === OBTENER USUARIO POR EMAIL ===
  getByEmail: async (email: string): Promise<PublicUser | undefined> => {
    try {
      const response = await apiClient.get<ApiResponse<PublicUser>>(`/users/by-email/${email}`);
      return response.data.data;
    } catch (error) {
      console.error(`getByEmail error (Email: ${email}):`, error);
      return undefined;
    }
  },

  // === LOGIN DE USUARIO ===
  login: async (credentials: LoginRequest): Promise<LoginResponse | null> => {
    try {
      const response = await apiClient.post<ApiResponse<LoginResponse>>('/auth/login', credentials);
      const loginData = response.data.data;

      if (loginData) {
        toast.success(i18n.t('usersService.success.login'));
        return loginData;
      }

      return null;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.login'));
      console.error('Login error:', error);
      throw error;
    }
  },

  // === LOGOUT DE USUARIO ===
  logout: async (): Promise<void> => {
    try {
      await apiClient.post('/auth/logout');
      toast.success(i18n.t('usersService.success.logout'));
    } catch (error) {
      console.error('Logout error:', error);
      // No mostrar error de logout al usuario, solo log interno
    }
  },

  // === REGISTRO DE USUARIO ===
  register: async (userData: CreateUserDTO): Promise<PublicUser | null> => {
    try {
      const response = await apiClient.post<ApiResponse<PublicUser>>('/auth/register', userData);
      const newUser = response.data.data;

      if (newUser) {
        toast.success(i18n.t('usersService.success.registered'));
        return newUser;
      }

      return null;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.register'));
      console.error('Register error:', error);
      throw error;
    }
  },

  // === ACTUALIZAR USUARIO ===
  update: async (id: number, data: UpdateUserDTO): Promise<PublicUser | null> => {
    try {
      const response = await apiClient.patch<ApiResponse<PublicUser>>(`/users/${id}`, data);
      const updatedUser = response.data.data;

      if (updatedUser) {
        toast.success(i18n.t('usersService.success.updated'));
        return updatedUser;
      }

      return null;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.update'));
      console.error('Update user error:', error);
      throw error;
    }
  },

  // === ELIMINAR USUARIO ===
  delete: async (id: number): Promise<boolean> => {
    try {
      await apiClient.delete(`/users/${id}`);
      toast.success(i18n.t('usersService.success.deleted'));
      return true;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.delete'));
      console.error('Delete user error:', error);
      throw error;
    }
  },

  // === CAMBIAR CONTRASEÑA ===
  changePassword: async (data: ChangePasswordRequest): Promise<boolean> => {
    try {
      await apiClient.post('/auth/change-password', data);
      toast.success(i18n.t('usersService.success.passwordChanged'));
      return true;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.changePassword'));
      console.error('Change password error:', error);
      throw error;
    }
  },

  // === SOLICITAR RECUPERACIÓN DE CONTRASEÑA ===
  forgotPassword: async (data: ForgotPasswordRequest): Promise<boolean> => {
    try {
      await apiClient.post('/auth/forgot-password', data);
      toast.success(i18n.t('usersService.success.passwordResetRequested'));
      return true;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.forgotPassword'));
      console.error('Forgot password error:', error);
      throw error;
    }
  },

  // === RESTABLECER CONTRASEÑA ===
  resetPassword: async (data: ResetPasswordRequest): Promise<boolean> => {
    try {
      await apiClient.post('/auth/reset-password', data);
      toast.success(i18n.t('usersService.success.passwordReset'));
      return true;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.resetPassword'));
      console.error('Reset password error:', error);
      throw error;
    }
  },

  // === VALIDAR TOKEN DE RECUPERACIÓN ===
  validateResetToken: async (token: string): Promise<boolean> => {
    try {
      const response = await apiClient.post<ApiResponse<{ valid: boolean }>>(
        '/auth/validate-reset-token',
        {
          token,
        },
      );

      return response.data.data?.valid || false;
    } catch (error) {
      console.error('Validate reset token error:', error);
      return false;
    }
  },

  // === VERIFICAR DISPONIBILIDAD DE EMAIL ===
  checkEmailAvailability: async (email: string): Promise<boolean> => {
    try {
      const response = await apiClient.post<ApiResponse<{ available: boolean }>>(
        '/auth/check-email',
        {
          email,
        },
      );

      return response.data.data?.available || false;
    } catch (error) {
      console.error('Check email availability error:', error);
      return false;
    }
  },

  // === CREAR USUARIO ===
  create: async (userData: CreateUserDTO): Promise<PublicUser | null> => {
    try {
      const response = await apiClient.post<ApiResponse<PublicUser>>('/users', userData);
      const newUser = response.data.data;

      if (newUser) {
        toast.success(i18n.t('usersService.success.created'));
        return newUser;
      }

      return null;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.create'));
      console.error('Create user error:', error);
      throw error;
    }
  },

  // === CONFIRMAR EMAIL ===
  confirmEmail: async (token: string): Promise<boolean> => {
    try {
      await apiClient.post('/auth/confirm-email', { token });
      toast.success(i18n.t('usersService.success.emailConfirmed'));
      return true;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.confirmEmail'));
      console.error('Confirm email error:', error);
      throw error;
    }
  },

  // === VALIDAR TOKEN ===
  isTokenValid: (): boolean => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) return false;

      // Verificar si el token no ha expirado (básica)
      const tokenData = JSON.parse(atob(token.split('.')[1]));
      return tokenData.exp > Date.now() / 1000;
    } catch (error) {
      console.error('Token validation error:', error);
      return false;
    }
  },

  // === VALIDACIÓN DE DATOS DE USUARIO ===
  validateUserData: (userData: Partial<CreateUserDTO>): boolean => {
    try {
      const validations = [
        // Email válido
        userData.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(userData.email),

        // Nombre requerido
        userData.name && userData.name.length >= 2,

        // Contraseña segura (si se proporciona)
        !userData.password || userData.password.length >= 8,
      ];

      return validations.every(Boolean);
    } catch (error) {
      console.error('User data validation error:', error);
      return false;
    }
  },
};

export default usersService;
