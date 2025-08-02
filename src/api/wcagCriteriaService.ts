import { fetcher } from './fetcher';
import type { WCAGCriterion } from '@/types/wcagCriteria.types';

const WCAG_URL = 'mocks/data/wcag_criteria.json';

export const wcagCriteriaService = {
  getAll: async (): Promise<WCAGCriterion[]> => {
    return fetcher<WCAGCriterion[]>(WCAG_URL);
  },

  // Estas operaciones quedarían comentadas como futuras integraciones con backend real
  /*
  getByCode: async (code: string): Promise<WCAGCriterion> => {
    const response = await apiClient.get(`/wcag-criteria/${code}`);
    return response.data;
  },
  */
};