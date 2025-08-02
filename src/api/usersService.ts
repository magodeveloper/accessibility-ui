import { toast } from 'sonner';
import i18n from '@/i18n/config';
import { fetcher } from './fetcher';
import { preferencesService } from './preferencesService';
import { DefaultSettings } from '@/constants/defaultSettings';

import type {
  User,
  AuthenticatedUser,
} from '@/types/user.types';
import { id } from 'zod/v4/locales';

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
      console.error('Error al obtener usuarios:', error);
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
      console.error(`Error al obtener usuario con ID ${id}:`, error);
      return undefined;
    }
  },

    /**
   * Obtener un usuario por ID (mock)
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
      console.error(`Error al obtener usuario con ID ${id}:`, error);
      return undefined;
    }
  },

  /**
   * Obtener un usuario autenticado con token activo (mock)
   */
  getAuthenticated: async (email: string, password: string): Promise<AuthenticatedUser | undefined> => {
    try {
      const user = await usersService.getByEmail(email, password);
      if (!user) return undefined;

      const now = new Date();
      const expires = new Date(now.getTime() + 1000 * 60 * 60); // +1h

      // Simulate fetching preferences
      const preferences = await preferencesService.getByUserId(user.id) ?? {
        wcag_version: DefaultSettings.wcag_version,
        wcag_level: DefaultSettings.wcag_level,
        language: DefaultSettings.language,
        visual_theme: DefaultSettings.visual_theme,
        report_format: DefaultSettings.report_format,
        notifications_enabled: DefaultSettings.notifications_enabled,
        ai_response_level: DefaultSettings.ai_response_level,
        font_size: DefaultSettings.font_size,
      };
      // Return a valid AuthenticatedUser object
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
      console.error(`Error al autenticar usuario ${id}:`, error);
      return undefined;
    }
  },

  // Operaciones futuras con backend real
  /*
  create: async (data: CreateUserDTO): Promise<User> => {
    const response = await apiClient.post<User>('/users', data);
    return response.data;
  },

  update: async (id: number, data: UpdateUserDTO): Promise<User> => {
    const response = await apiClient.put<User>(`/users/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },
  */
};