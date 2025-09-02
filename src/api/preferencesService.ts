import { toast } from 'sonner';

import { DefaultSettings } from '@/constants/defaultSettings';
import i18n from '@/i18n/config';
import type { ApiResponse } from '@/types/common.types';
import type {
  Preference,
  CreatePreferenceDTO,
  UpdatePreferenceDTO,
} from '@/types/preference.types';

import { apiClient } from './client';

const preferencesService = {
  // === OBTENER TODAS LAS PREFERENCIAS ===
  getAll: async (): Promise<Preference[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Preference[]>>('/preferences');
      return response.data.data ?? [];
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.fetchAll'));
      console.error('getAll error:', error);
      throw error;
    }
  },

  // === OBTENER PREFERENCIA POR ID ===
  getById: async (id: number): Promise<Preference | undefined> => {
    try {
      const response = await apiClient.get<ApiResponse<Preference>>(`/preferences/${id}`);
      return response.data.data;
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.fetchOne'));
      console.error(`getById error (ID: ${id}):`, error);
      return undefined;
    }
  },

  // === OBTENER PREFERENCIAS POR USER ID ===
  getByUserId: async (userId: number): Promise<Preference | undefined> => {
    try {
      const response = await apiClient.get<ApiResponse<Preference>>(
        `/preferences/by-user/${userId}`,
      );
      if (response.data.data) {
        return response.data.data;
      }

      // Si no hay preferencias, devolver configuración por defecto
      const defaultPreference: Preference = {
        id: 0,
        user_id: userId,
        wcag_version: DefaultSettings.wcag_version,
        wcag_level: DefaultSettings.wcag_level,
        language: DefaultSettings.language,
        visual_theme: DefaultSettings.visual_theme,
        report_format: DefaultSettings.report_format,
        notifications_enabled: DefaultSettings.notifications_enabled,
        ai_response_level: DefaultSettings.ai_response_level,
        font_size: DefaultSettings.font_size,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      return defaultPreference;
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.fetchByUserId'));
      console.error(`getByUserId error (User ID: ${userId}):`, error);
      return undefined;
    }
  },

  // === CREAR PREFERENCIA ===
  create: async (data: CreatePreferenceDTO): Promise<Preference | null> => {
    try {
      const response = await apiClient.post<ApiResponse<Preference>>('/preferences', data);
      const newPreference = response.data.data;

      if (newPreference) {
        toast.success(i18n.t('preferencesService.success.created'));
        return newPreference;
      }

      return null;
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.create'));
      console.error('Create preference error:', error);
      throw error;
    }
  },

  // === ACTUALIZAR PREFERENCIA ===
  update: async (id: number, data: UpdatePreferenceDTO): Promise<Preference | null> => {
    try {
      const response = await apiClient.patch<ApiResponse<Preference>>(`/preferences/${id}`, data);
      const updatedPreference = response.data.data;

      if (updatedPreference) {
        toast.success(i18n.t('preferencesService.success.updated'));
        return updatedPreference;
      }

      return null;
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.update'));
      console.error('Update preference error:', error);
      throw error;
    }
  },

  // === ELIMINAR PREFERENCIA ===
  delete: async (id: number): Promise<boolean> => {
    try {
      await apiClient.delete(`/preferences/${id}`);
      toast.success(i18n.t('preferencesService.success.deleted'));
      return true;
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.delete'));
      console.error('Delete preference error:', error);
      throw error;
    }
  },

  // === RESTAURAR CONFIGURACIÓN POR DEFECTO ===
  restoreDefaults: async (userId: number): Promise<Preference | null> => {
    try {
      const response = await apiClient.post<ApiResponse<Preference>>(
        '/preferences/restore-defaults',
        {
          user_id: userId,
        },
      );

      const restoredPreference = response.data.data;
      if (restoredPreference) {
        toast.success(i18n.t('preferencesService.success.restored'));
        return restoredPreference;
      }

      return null;
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.restore'));
      console.error('Restore defaults error:', error);
      throw error;
    }
  },

  // === VALIDACIÓN DE DATOS ===
  validatePreference: (preference: Partial<CreatePreferenceDTO>): boolean => {
    try {
      const validations = [
        // Validar user_id requerido
        preference.user_id && preference.user_id > 0,

        // Validar versión WCAG
        preference.wcag_version && ['2.0', '2.1', '2.2'].includes(preference.wcag_version),

        // Validar nivel de respuesta AI
        !preference.ai_response_level ||
          ['basic', 'detailed', 'comprehensive'].includes(preference.ai_response_level),

        // Validar tamaño de fuente
        !preference.font_size || (preference.font_size >= 12 && preference.font_size <= 24),
      ];

      const isValid = validations.every(Boolean);

      if (!isValid) {
        toast.warning(i18n.t('preferencesService.errors.validation'));
      }

      return isValid;
    } catch (error) {
      console.error('Preference validation error:', error);
      return false;
    }
  },
};

export default preferencesService;
