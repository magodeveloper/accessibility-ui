import { fetcher } from './fetcher';
import type { Analysis } from '@/types/analysis.types';

const ANALYSIS_URL = 'mocks/data/analysis.json';

export const analysisService = {
  getAll: async (): Promise<Analysis[]> => {
    return fetcher<Analysis[]>(ANALYSIS_URL);
  },

  getById: async (id: number): Promise<Analysis | undefined> => {
    const records = await analysisService.getAll();
    return records.find(a => a.id === id);
  },

  // Estas operaciones quedarían comentadas como futuras integraciones con backend real
  /*
  create: async (data: CreateAnalysisDTO): Promise<Analysis> => {
    const response = await apiClient.post('/analysis', data);
    return response.data;
  },

  update: async (id: number, data: UpdateAnalysisDTO): Promise<Analysis> => {
    const response = await apiClient.put(`/analysis/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/analysis/${id}`);
  },
  */
};