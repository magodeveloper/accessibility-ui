import type { Report } from '@/types/report.types';

import { fetcher } from './fetcher';

const REPORTS_URL = 'mocks/data/reports.json';

export const reportsService = {
  getAll: async (): Promise<Report[]> => {
    return fetcher<Report[]>(REPORTS_URL);
  },

  getByAnalysisId: async (analysis_id: number): Promise<Report[]> => {
    const records = await reportsService.getAll();
    return records.filter(r => r.analysis_id === analysis_id);
  },

  // Estas operaciones quedarían comentadas como futuras integraciones con backend real
  /*
  download: async (id: number): Promise<Blob> => {
    const response = await apiClient.get(`/reports/${id}/download`, { responseType: 'blob' });
    return response.data;
  },
  */
};
