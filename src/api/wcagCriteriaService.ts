import { toast } from 'sonner';

import i18n from '@/i18n/config';
import type { ApiResponse } from '@/types/common.types';
import type { WCAGCriterion } from '@/types/wcagCriteria.types';

import { apiClient } from './client';

export const wcagCriteriaService = {
  getAll: async (): Promise<WCAGCriterion[]> => {
    try {
      const lang = ['en', 'es'].includes(i18n.language) ? i18n.language : 'en';
      const response = await apiClient.get<ApiResponse<WCAGCriterion[]>>(
        `/wcag-criteria?lang=${lang}`,
      );

      return response.data.data ?? [];
    } catch (error) {
      toast.error(i18n.t('wcagCriteriaService.errors.fetchAll'));
      console.error('Error al obtener criterios WCAG:', error);
      return [];
    }
  },

  // Operaciones reales con backend (preparadas, comentadas)
  /*
  getAll: async (): Promise<WCAGCriterion[]> => {
    try {
      const response = await apiClient.get<WCAGCriterion[]>('/wcag-criteria');
      return response.data;
    } catch (error) {
      toast.error(i18n.t('wcagCriteriaService.errors.fetchAll'));
      throw error;
    }
  },

  getById: async (id: number): Promise<WCAGCriterion> => {
    try {
      const response = await apiClient.get<WCAGCriterion>(`/wcag-criteria/${id}`);
      return response.data;
    } catch (error) {
      toast.error(i18n.t('wcagCriteriaService.errors.fetchOne'));
      throw error;
    }
  },

  create: async (data: CreateWCAGCriterionDTO): Promise<WCAGCriterion> => {
    try {
      const response = await apiClient.post<WCAGCriterion>('/wcag-criteria', data);
      toast.success(i18n.t('wcagCriteriaService.success.create'));
      return response.data;
    } catch (error) {
      toast.error(i18n.t('wcagCriteriaService.errors.create'));
      throw error;
    }
  },

  update: async (id: number, data: UpdateWCAGCriterionDTO): Promise<WCAGCriterion> => {
    try {
      const response = await apiClient.put<WCAGCriterion>(`/wcag-criteria/${id}`, data);
      toast.success(i18n.t('wcagCriteriaService.success.update'));
      return response.data;
    } catch (error) {
      toast.error(i18n.t('wcagCriteriaService.errors.update'));
      throw error;
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      await apiClient.delete(`/wcag-criteria/${id}`);
      toast.success(i18n.t('wcagCriteriaService.success.delete'));
    } catch (error) {
      toast.error(i18n.t('wcagCriteriaService.errors.delete'));
      throw error;
    }
  },
  */
};
