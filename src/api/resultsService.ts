import { fetcher } from './fetcher';
import type { Result } from '@/types/result.types';

const RESULTS_URL = 'mocks/data/results.json';

export const resultsService = {
  getAll: async (): Promise<Result[]> => {
    return fetcher<Result[]>(RESULTS_URL);
  },

  getByAnalysisId: async (analysis_id: number): Promise<Result[]> => {
    const records = await resultsService.getAll();
    return records.filter(r => r.analysis_id === analysis_id);
  },

  // Estas operaciones quedarían comentadas como futuras integraciones con backend real
  /*
  create: async (data: CreateResultDTO): Promise<Result> => {
    const response = await apiClient.post('/results', data);
    return response.data;
  },
  */
};