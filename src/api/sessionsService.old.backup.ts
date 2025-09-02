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
      throw error;
    }
  },

  // === OBTENER SESIÓN POR ID ===
  getById: async (id: number): Promise<Session | undefined> => {
    try {
      const response = await apiClient.get<ApiResponse<Session>>(`/sessions/${id}`);
      return response.data.data;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.fetchOne'));
      console.error(`getById sessions error (ID: ${id}):`, error);
      return undefined;
    }
  },

  // === OBTENER SESIONES POR USER ID ===
  getByUserId: async (userId: number): Promise<Session[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Session[]>>(`/sessions/by-user/${userId}`);
      return response.data.data ?? [];
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.fetchByUserId'));
      console.error(`getByUserId sessions error (User ID: ${userId}):`, error);
      return [];
    }
  },

  // === CREAR SESIÓN ===
  create: async (data: CreateSessionDTO): Promise<Session | null> => {
    try {
      const response = await apiClient.post<ApiResponse<Session>>('/sessions', data);
      const newSession = response.data.data;

      if (newSession) {
        toast.success(i18n.t('sessionsService.success.created'));
        return newSession;
      }

      return null;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.create'));
      console.error('Create session error:', error);
      throw error;
    }
  },

  // === ACTUALIZAR SESIÓN ===
  update: async (id: number, data: UpdateSessionDTO): Promise<Session | null> => {
    try {
      const response = await apiClient.patch<ApiResponse<Session>>(`/sessions/${id}`, data);
      const updatedSession = response.data.data;

      if (updatedSession) {
        toast.success(i18n.t('sessionsService.success.updated'));
        return updatedSession;
      }

      return null;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.update'));
      console.error('Update session error:', error);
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
      console.error('Delete session error:', error);
      throw error;
    }
  },

  // === FINALIZAR SESIÓN ===
  endSession: async (id: number): Promise<boolean> => {
    try {
      await apiClient.patch(`/sessions/${id}/end`);
      toast.success(i18n.t('sessionsService.success.ended'));
      return true;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.end'));
      console.error('End session error:', error);
      throw error;
    }
  },

  // === OBTENER TOKEN DE SESIÓN ===
  getSessionToken: async (sessionId: number): Promise<SessionToken | null> => {
    try {
      const response = await apiClient.get<ApiResponse<SessionToken>>(
        `/sessions/${sessionId}/token`,
      );
      return response.data.data ?? null;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.getToken'));
      console.error('Get session token error:', error);
      return null;
    }
  },

  // === RENOVAR TOKEN DE SESIÓN ===
  renewToken: async (sessionId: number): Promise<SessionToken | null> => {
    try {
      const response = await apiClient.post<ApiResponse<SessionToken>>(
        `/sessions/${sessionId}/renew-token`,
      );
      const renewedToken = response.data.data;

      if (renewedToken) {
        toast.success(i18n.t('sessionsService.success.tokenRenewed'));
        return renewedToken;
      }

      return null;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.renewToken'));
      console.error('Renew session token error:', error);
      return null;
    }
  },

  // === VALIDACIÓN DE SESIÓN ===
  validateSession: async (token: string): Promise<boolean> => {
    try {
      const response = await apiClient.post<ApiResponse<{ valid: boolean }>>('/sessions/validate', {
        token,
      });

      return response.data.data?.valid || false;
    } catch (error) {
      console.error('Validate session error:', error);
      return false;
    }
  },

  // === GENERAR HASH DE SESIÓN ===
  generateSessionHash: async (data: string): Promise<string> => {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
  },
};

export default sessionsService;
