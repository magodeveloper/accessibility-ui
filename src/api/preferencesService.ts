import { toast } from 'sonner';
import i18n from '@/i18n/config';
import { fetcher } from './fetcher';

import type {
  Preference,
  CreatePreferenceDTO,
  UpdatePreferenceDTO,
} from '@/types/preference.types';

const PREFERENCES_URL = 'mocks/data/preferences.json';

export const preferencesService = {
  /**
   * Obtener todas las preferencias (mock local)
   */
  getAll: async (): Promise<Preference[]> => {
    try {
      const preferences = await fetcher<Preference[]>(PREFERENCES_URL);
      return preferences;
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.fetchAll'));
      console.error('Error al obtener preferencias:', error);
      return [];
    }
  },

  /**
   * Obtener preferencias por ID de usuario (mock local)
   */
  getByUserId: async (user_id: number): Promise<Preference | undefined> => {
    try {
      const preferences = await preferencesService.getAll();
      const preference = preferences.find((p) => p.user_id === user_id);
      if (!preference) {
        toast.warning(i18n.t('preferencesService.errors.notFound'));
      }
      return preference;
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.fetchOne'));
      console.error(`Error al obtener preferencias del usuario ${user_id}:`, error);
      return undefined;
    }
  },

  /**
   * Actualizar preferencias de usuario (mock local)
   */
  update: async (user_id: number, data: UpdatePreferenceDTO): Promise<Preference> => {
    try {
      const updatedPreference: Preference = {
        ...data,
        user_id,
        id: Date.now(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      } as Preference;

      toast.success(i18n.t('preferencesService.success.update'));
      console.info('Preferencias actualizadas (mock):', updatedPreference);
      return updatedPreference;
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.update'));
      console.error(`Error al actualizar preferencias del usuario ${user_id}:`, error);
      throw error;
    }
  },

  /**
   * Crear preferencias para un nuevo usuario (mock local)
   */
  create: async (data: CreatePreferenceDTO): Promise<Preference> => {
    try {
      const newPreference: Preference = {
        ...data,
        id: Date.now(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      toast.success(i18n.t('preferencesService.success.create'));
      console.info('Preferencias creadas (mock):', newPreference);
      return newPreference;
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.create'));
      console.error('Error al crear preferencias:', error);
      throw error;
    }
  },

  /**
   * Eliminar preferencias de un usuario (mock local)
   */
  delete: async (user_id: number): Promise<void> => {
    try {
      toast.success(i18n.t('preferencesService.success.delete'));
      console.info('Preferencias eliminadas (mock):', user_id);
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.delete'));
      console.error(`Error al eliminar preferencias del usuario ${user_id}:`, error);
      throw error;
    }
  },

  // Operaciones reales con backend (preparadas, comentadas)
  /*
  create: async (data: CreatePreferenceDTO): Promise<Preference> => {
    try {
      const response = await apiClient.post<Preference>('/preferences', data);
      toast.success(i18n.t('preferencesService.success.create'));
      return response.data;
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.create'));
      throw error;
    }
  },

  update: async (user_id: number, data: UpdatePreferenceDTO): Promise<Preference> => {
    try {
      const response = await apiClient.put<Preference>(`/preferences/${user_id}`, data);
      toast.success(i18n.t('preferencesService.success.update'));
      return response.data;
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.update'));
      throw error;
    }
  },

  delete: async (user_id: number): Promise<void> => {
    try {
      await apiClient.delete(`/preferences/${user_id}`);
      toast.success(i18n.t('preferencesService.success.delete'));
    } catch (error) {
      toast.error(i18n.t('preferencesService.errors.delete'));
      throw error;
    }
  },
  */
};