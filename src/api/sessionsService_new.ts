import { toast } from 'sonner';

import i18n from '@/i18n/config';
import type { ApiResponse } from '@/types/common.types';
import type { Session, CreateSessionDTO, UpdateSessionDTO } from '@/types/session.types';

import { apiClient } from './client';

export const sessionsService = {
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
};

export default sessionsService;
