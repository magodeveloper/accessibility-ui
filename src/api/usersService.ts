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
  SessionToken,
} from '@/types/user.types';

const USERS_URL = 'mocks/data/users.json';

export const usersService = {
  getAll: async (): Promise<User[]> => {
    try {
      return await fetcher<User[]>(USERS_URL);
    } catch (error) {
      toast.error(i18n.t('usersService.errors.fetchAll'));
      console.error('getAll error:', error);
      return [];
    }
  },

  getById: async (id: number): Promise<User | undefined> => {
    try {
      const users = await usersService.getAll();
      const user = users.find((u) => u.id === id);
      if (!user) toast.warning(i18n.t('usersService.errors.notFound'));
      return user;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.fetchOne'));
      console.error(`getById error (ID: ${id}):`, error);
      return undefined;
    }
  },

  getByEmail: async (email: string, password: string): Promise<User | undefined> => {
    try {
      const users = await usersService.getAll();
      const user = users.find((u) => u.email === email && u.password === password);
      if (!user) toast.warning(i18n.t('usersService.errors.notFound'));
      return user;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.fetchOne'));
      console.error(`getByEmail error (${email}):`, error);
      return undefined;
    }
  },

  getAuthenticated: async (email: string, password: string): Promise<AuthenticatedUser | undefined> => {
    try {
      const user = await usersService.getByEmail(email, password);
      if (!user) return undefined;

      const preferences = await preferencesService.getByUserId(user.id) ?? DefaultSettings;

      await usersService.invalidateSessions(user.email);

      // Crear nueva sesión válida (15 minutos de expiración)
      const newSession: SessionToken = {
        token: `token-${user.email}-${Date.now()}`,
        expires_at: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutos
      };

      const authUser: AuthenticatedUser = {
        ...user,
        preferences,
        sessions: [newSession],
      };
      return authUser;
    } catch (error) {
      toast.error(i18n.t('usersService.errors.authenticated'));
      console.error(`getAuthenticated error (${email}):`, error);
      return undefined;
    }
  },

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

  update: async (id: number, data: UpdateUserDTO): Promise<User> => {
    try {
      const user = await usersService.getById(id);
      if (!user) throw new Error('User not found');

      const updatedUser: User = {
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

  delete: async (id: number): Promise<void> => {
    try {
      toast.success(i18n.t('usersService.success.deleted'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.delete'));
      console.error(`delete error (ID: ${id}):`, error);
    }
  },

  forgotPassword: async (email: string): Promise<void> => {
    try {
      toast.info(i18n.t('usersService.success.recoverySent'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.recovery'));
      console.error(`forgotPassword error (${email}):`, error);
    }
  },

  resetPassword: async (token: string, newPassword: string): Promise<void> => {
    try {
      console.info(`Reset password for token: ${token} => ${newPassword}`);
      toast.success(i18n.t('usersService.success.passwordReset'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.reset'));
      console.error(`resetPassword error (token: ${token}):`, error);
    }
  },

  changePassword: async (id: number, payload: ChangePasswordRequest): Promise<void> => {
    try {
      console.info(`Change password for user ID: ${id}`, payload);
      toast.success(i18n.t('usersService.success.passwordChanged'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.changePassword'));
      console.error(`changePassword error (ID: ${id}):`, error);
    }
  },

  invalidateSessions: async (email: string): Promise<void> => {
    try {
      const activeSessionsStr = localStorage.getItem('activeSessions');
      const activeSessions: Record<string, string[]> = activeSessionsStr ? JSON.parse(activeSessionsStr) : {};

      // Elimina las sesiones del email dado
      delete activeSessions[email];

      localStorage.setItem('activeSessions', JSON.stringify(activeSessions));

      console.info(`Invalidate all sessions for: ${email}`);
      toast.success(i18n.t('usersService.success.sessionsCleared'));
    } catch (error) {
      toast.error(i18n.t('usersService.errors.sessionClear'));
      console.error(`invalidateSessions error (${email}):`, error);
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