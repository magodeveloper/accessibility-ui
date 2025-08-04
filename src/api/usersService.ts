import { toast } from 'sonner';
import i18n from '@/i18n/config';
import { fetcher } from './fetcher';
import { preferencesService } from './preferencesService';
import { DefaultSettings } from '@/constants/defaultSettings';

import type {
  User,
  AuthenticatedUser,
  CreateUserDTO,
  UpdateUserDTO,
  ChangePasswordRequest,
} from '@/types/user.types';

// Ruta del archivo mock de usuarios
const USERS_URL = 'mocks/data/users.json';

export const usersService = {
  /**
   * Obtener todos los usuarios (mock)
   */
  getAll: async (): Promise<User[]> => {
    try {
      const users = await fetcher<User[]>(USERS_URL);
      return users;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.fetchAll'));
      console.error('getAll error:', error);
      return [];
    }
  },

  /**
   * Obtener un usuario por ID (mock)
   */
  getById: async (id: number): Promise<User | undefined> => {
    try {
      const users = await usersService.getAll();
      const user = users.find((u) => u.id === id);
      if (!user) {
        toast.warning(i18n.t('usersService.errors.notFound'));
      }
      return user;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.fetchOne'));
      console.error(`getById error (ID: ${id}):`, error);
      return undefined;
    }
  },

  /**
   * Obtener un usuario por email y contraseña (mock)
   */
  getByEmail: async (email: string, password: string): Promise<User | undefined> => {
    try {
      const users = await usersService.getAll();
      const user = users.find((u) => u.email === email && u.password === password);
      if (!user) {
        toast.warning(i18n.t('usersService.errors.notFound'));
      }
      return user;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.fetchOne'));
      console.error(`getByEmail error (${email}):`, error);
      return undefined;
    }
  },

  /**
   * Obtener usuario autenticado (mock)
   */
  getAuthenticated: async (email: string, password: string): Promise<AuthenticatedUser | undefined> => {
    try {
      const user = await usersService.getByEmail(email, password);
      if (!user) return undefined;

      const expires = new Date(Date.now() + 60 * 60 * 1000); // +1h
      const preferences = await preferencesService.getByUserId(user.id) ?? DefaultSettings;

      return {
        ...user,
        preferences,
        sessions: [
          {
            token: `token-${user.email}-${Date.now()}`,
            expires_at: expires.toISOString(),
          },
        ],
      };
    } catch (error) {
      toast.error(i18n.t('usersService.errors.authenticated'));
      console.error(`getAuthenticated error (${email}):`, error);
      return undefined;
    }
  },

  /**
   * Crear nuevo usuario (mock)
   */
  create: async (data: CreateUserDTO): Promise<User> => {
    try {
      const newUser: User = {
        ...data,
        id: data.id ?? Date.now(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        role: data.role ?? 'USER',
      };
      toast.success(i18n.t('usersService.success.created'));
      return newUser;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.create'));
      console.error('create error:', error);
      throw error;
    }
  },

  /**
   * Actualizar usuario (mock)
   */
  update: async (id: number, data: UpdateUserDTO): Promise<User> => {
    try {
      const user = await usersService.getById(id);
      if (!user) {
        toast.warning(i18n.t('usersService.errors.notFound'));
        throw new Error('User not found');
      }
      const updatedUser = {
        ...user,
        ...data,
        updated_at: new Date().toISOString(),
      };
      toast.success(i18n.t('usersService.success.updated'));
      return updatedUser;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.update'));
      console.error(`update error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Eliminar usuario (mock)
   */
  delete: async (id: number): Promise<void> => {
    try {
      toast.success(i18n.t('usersService.success.deleted'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.delete'));
      console.error(`delete error (ID: ${id}):`, error);
    }
  },

  /**
   * Enviar correo de recuperación de contraseña (mock)
   */
  forgotPassword: async (email: string): Promise<void> => {
    try {
      toast.info(i18n.t('usersService.success.recoverySent'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.recovery'));
      console.error(`forgotPassword error (${email}):`, error);
    }
  },

  /**
   * Restablecer contraseña con token (mock)
   */
  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    try {
      // Simula el uso de newPassword para evitar el error de variable no usada
      console.log(`Reset password for token: ${token} with new password: ${newPassword}`);
      toast.success(i18n.t('usersService.success.passwordReset'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.reset'));
      console.error(`resetPassword error (token: ${token}):`, error);
    }
  },

  /**
   * Cambiar contraseña autenticado (mock)
   */
  changePassword: async (id: number, payload: ChangePasswordRequest): Promise<void> => {
    try {
      // Simula el uso de payload para evitar el error de variable no usada
      console.log(`Change password for user ID: ${id} with payload:`, payload);
      toast.success(i18n.t('usersService.success.passwordChanged'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.changePassword'));
      console.error(`changePassword error (ID: ${id}):`, error);
    }
  },

  // Operaciones reales con backend (preparadas, comentadas)
  /*
  create: async (data: CreateUserDTO): Promise<User> => {
    try {
      const response = await apiClient.post<User>('/users', data);
      toast.success(i18n.t('usersService.success.created'));
      return response.data;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.create'));
      throw error;
    }
  },

  update: async (id: number, data: UpdateUserDTO): Promise<User> => {
    try {
      const response = await apiClient.put<User>(`/users/${id}`, data);
      toast.success(i18n.t('usersService.success.updated'));
      return response.data;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.update'));
      throw error;
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      await apiClient.delete(`/users/${id}`);
      toast.success(i18n.t('usersService.success.deleted'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.delete'));
    }
  },

  forgotPassword: async (email: string): Promise<void> => {
    try {
      await apiClient.post('/users/forgot-password', { email });
      toast.success(i18n.t('usersService.success.recoverySent'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.recovery'));
    }
  },

  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    try {
      await apiClient.post('/users/reset-password', { token, new_password: newPassword });
      toast.success(i18n.t('usersService.success.passwordReset'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.reset'));
    }
  },

  changePassword: async (id: number, data: ChangePasswordRequest): Promise<void> => {
    try {
      await apiClient.put(`/users/${id}/change-password`, data);
      toast.success(i18n.t('usersService.success.passwordChanged'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.changePassword'));
    }
  },
  */
};