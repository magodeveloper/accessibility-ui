import { DefaultSettings } from '@/constants/defaultSettings';
import type { ApiResponse } from '@/types/common.types';
import type {
  Preference,
  CreatePreferenceDTO,
  UpdatePreferenceDTO,
} from '@/types/preference.types';

import { apiClient } from './client';

/**
 * Servicio para gestionar preferencias de usuario
 * Optimizado con lazy imports, manejo de errores mejorado y notificaciones inteligentes
 */
export const preferencesService = {
  /**
   * Obtener todas las preferencias
   */
  getAll: async (): Promise<Preference[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Preference[]>>('/preferences');
      return response.data.data ?? [];
    } catch (error) {
      console.error('📋 PreferencesService.getAll error:', error);
      return [];
    }
  },

  /**
   * Obtener preferencia por ID
   */
  getById: async (id: number): Promise<Preference | null> => {
    try {
      const response = await apiClient.get<ApiResponse<Preference>>(`/preferences/${id}`);
      return response.data.data ?? null;
    } catch (error) {
      console.error(`📋 PreferencesService.getById error (ID: ${id}):`, error);
      return null;
    }
  },

  /**
   * Obtener preferencias por User ID con configuración por defecto como fallback
   */
  getByUserId: async (userId: number): Promise<Preference> => {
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
      console.error(`📋 PreferencesService.getByUserId error (User ID: ${userId}):`, error);

      // En caso de error, devolver siempre la configuración por defecto
      return {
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
    }
  },

  /**
   * Crear nueva preferencia
   */
  create: async (
    data: CreatePreferenceDTO,
    showNotification = true,
  ): Promise<Preference | null> => {
    try {
      // Validar datos antes de enviar
      if (!preferencesService.validatePreference(data)) {
        return null;
      }

      const response = await apiClient.post<ApiResponse<Preference>>('/preferences', data);
      const newPreference = response.data.data;

      if (newPreference && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('preferencesService.success.created'));
      }

      return newPreference ?? null;
    } catch (error) {
      console.error('📋 PreferencesService.create error:', error);
      throw error;
    }
  },

  /**
   * Actualizar preferencia existente
   */
  update: async (
    id: number,
    data: UpdatePreferenceDTO,
    showNotification = true,
  ): Promise<Preference | null> => {
    try {
      const response = await apiClient.patch<ApiResponse<Preference>>(`/preferences/${id}`, data);
      const updatedPreference = response.data.data;

      if (updatedPreference && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('preferencesService.success.updated'));
      }

      return updatedPreference ?? null;
    } catch (error) {
      console.error(`📋 PreferencesService.update error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Eliminar preferencia
   */
  delete: async (id: number, showNotification = true): Promise<boolean> => {
    try {
      await apiClient.delete(`/preferences/${id}`);

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('preferencesService.success.deleted'));
      }

      return true;
    } catch (error) {
      console.error(`📋 PreferencesService.delete error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Restaurar configuración por defecto
   */
  restoreDefaults: async (userId: number, showNotification = true): Promise<Preference | null> => {
    try {
      const response = await apiClient.post<ApiResponse<Preference>>(
        '/preferences/restore-defaults',
        { user_id: userId },
      );

      const restoredPreference = response.data.data;

      if (restoredPreference && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('preferencesService.success.restored'));
      }

      return restoredPreference ?? null;
    } catch (error) {
      console.error(`📋 PreferencesService.restoreDefaults error (User ID: ${userId}):`, error);
      throw error;
    }
  },

  /**
   * Exportar preferencias en formato JSON
   */
  exportPreferences: async (userId: number): Promise<string | null> => {
    try {
      const preferences = await preferencesService.getByUserId(userId);
      return JSON.stringify(preferences, null, 2);
    } catch (error) {
      console.error(`📋 PreferencesService.exportPreferences error (User ID: ${userId}):`, error);
      return null;
    }
  },

  /**
   * Importar preferencias desde JSON
   */
  importPreferences: async (
    userId: number,
    preferencesJson: string,
    showNotification = true,
  ): Promise<Preference | null> => {
    try {
      const preferences = JSON.parse(preferencesJson) as CreatePreferenceDTO;
      preferences.user_id = userId; // Asegurar que el user_id sea correcto

      if (!preferencesService.validatePreference(preferences)) {
        if (showNotification) {
          const { toast } = await import('sonner');
          const { default: i18n } = await import('@/i18n/config');
          toast.error(i18n.t('preferencesService.errors.validation'));
        }
        return null;
      }

      // Verificar si ya existe una preferencia para este usuario
      const existingPreference = await preferencesService.getByUserId(userId);

      if (existingPreference.id > 0) {
        return await preferencesService.update(
          existingPreference.id,
          preferences,
          showNotification,
        );
      } else {
        return await preferencesService.create(preferences, showNotification);
      }
    } catch (error) {
      console.error(`📋 PreferencesService.importPreferences error (User ID: ${userId}):`, error);

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.error(i18n.t('preferencesService.errors.import', 'Error al importar preferencias'));
      }

      return null;
    }
  },

  /**
   * Validación mejorada de datos de preferencia
   */
  validatePreference: (preference: Partial<CreatePreferenceDTO>): boolean => {
    try {
      const errors: string[] = [];

      // Validaciones básicas
      if (!preference.user_id || preference.user_id <= 0) {
        errors.push('user_id es requerido y debe ser mayor a 0');
      }

      // Validaciones de valores permitidos
      const validations = [
        {
          field: 'wcag_version',
          value: preference.wcag_version,
          allowed: ['2.0', '2.1', '2.2'],
        },
        {
          field: 'wcag_level',
          value: preference.wcag_level,
          allowed: ['A', 'AA', 'AAA'],
        },
        {
          field: 'language',
          value: preference.language,
          allowed: ['es', 'en'],
        },
        {
          field: 'visual_theme',
          value: preference.visual_theme,
          allowed: ['light', 'dark', 'auto'],
        },
        {
          field: 'report_format',
          value: preference.report_format,
          allowed: ['pdf', 'html', 'json', 'csv'],
        },
        {
          field: 'ai_response_level',
          value: preference.ai_response_level,
          allowed: ['basic', 'detailed', 'comprehensive'],
        },
      ];

      // Aplicar validaciones
      validations.forEach(({ field, value, allowed }) => {
        if (value && !allowed.includes(value)) {
          errors.push(`${field} debe ser uno de: ${allowed.join(', ')}`);
        }
      });

      // Validar tamaño de fuente
      if (preference.font_size && (preference.font_size < 12 || preference.font_size > 24)) {
        errors.push('font_size debe estar entre 12 y 24');
      }

      if (errors.length > 0) {
        console.warn('📋 Validation errors:', errors);
        return false;
      }

      return true;
    } catch (error) {
      console.error('📋 PreferencesService.validatePreference error:', error);
      return false;
    }
  },
};
