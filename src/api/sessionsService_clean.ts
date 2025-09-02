import { toast } from 'sonner';

import i18n from '@/i18n/config';
import type { ApiResponse } from '@/types/common.types';
import type {
  Session,
  CreateSessionDTO,
  UpdateSessionDTO,
  SessionToken,
} from '@/types/session.types';

import { apiClient } from './client';

const sessionsService = {
  // === OBTENER TODAS LAS SESIONES ===
  getAll: async (): Promise<Session[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Session[]>>('/sessions');
      return response.data.data ?? [];
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.fetchAll'));
      console.error('getAll sessions error:', error);
      return [];
    }
  },

  // === OBTENER SESIÓN POR ID ===
  getById: async (id: number): Promise<Session | null> => {
    try {
      const response = await apiClient.get<ApiResponse<Session>>(`/sessions/${id}`);
      return response.data.data ?? null;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.fetchOne'));
      console.error(`getById session error (ID: ${id}):`, error);
      return null;
    }
  },

  // === OBTENER SESIONES POR USER ID ===
  getByUserId: async (userId: number): Promise<Session[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Session[]>>(`/sessions/by-user/${userId}`);
      return response.data.data ?? [];
    } catch (error) {
      console.error(`getByUserId sessions error (User ID: ${userId}):`, error);
      return [];
    }
  },

  // === CREAR SESIÓN ===
  create: async (data: CreateSessionDTO): Promise<Session | null> => {
    try {
      const response = await apiClient.post<ApiResponse<Session>>('/sessions', data);
      const session = response.data.data;
      if (session) {
        toast.success(i18n.t('sessionsService.success.created'));
        return session;
      }
      return null;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.create'));
      console.error('create session error:', error);
      throw error;
    }
  },

  // === ACTUALIZAR SESIÓN ===
  update: async (id: number, data: UpdateSessionDTO): Promise<Session | null> => {
    try {
      const response = await apiClient.put<ApiResponse<Session>>(`/sessions/${id}`, data);
      const session = response.data.data;
      if (session) {
        toast.success(i18n.t('sessionsService.success.updated'));
        return session;
      }
      return null;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.update'));
      console.error(`update session error (ID: ${id}):`, error);
      throw error;
    }
  },

  // === ELIMINAR SESIÓN ===
  delete: async (id: number): Promise<boolean> => {
    try {
      await apiClient.delete(`/sessions/${id}`);
      toast.success(i18n.t('sessionsService.success.deleted'));
      return true;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.delete'));
      console.error(`delete session error (ID: ${id}):`, error);
      return false;
    }
  },

  // === INVALIDAR SESIÓN ===
  invalidate: async (id: number): Promise<boolean> => {
    try {
      await apiClient.patch(`/sessions/${id}/invalidate`);
      toast.success(i18n.t('sessionsService.success.invalidated'));
      return true;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.invalidate'));
      console.error(`invalidate session error (ID: ${id}):`, error);
      return false;
    }
  },

  // === GENERAR TOKEN DE SESIÓN ===
  createSessionToken: (): SessionToken => {
    const token = crypto.randomUUID() + '.' + Date.now().toString(36);
    const expires_at = new Date();
    expires_at.setHours(expires_at.getHours() + 24); // 24 horas

    return {
      token,
      expires_at: expires_at.toISOString(),
    };
  },

  // === LOGIN CON TOKEN ===
  loginWithToken: async (data: CreateSessionDTO): Promise<{ session: Session; token: string }> => {
    try {
      // Crear token
      const sessionToken = sessionsService.createSessionToken();

      // Crear la sesión con el token
      const sessionData = {
        ...data,
        expires_at: sessionToken.expires_at,
      };

      const session = await sessionsService.create(sessionData);

      if (!session) {
        throw new Error('Failed to create session');
      }

      return {
        session,
        token: sessionToken.token,
      };
    } catch (error) {
      console.error('Login with token error:', error);
      throw error;
    }
  },
};

export { sessionsService };
