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
};
