import type { ErrorEntry } from '@/types/error.types';

import { fetcher } from './fetcher';

const ERRORS_URL = 'mocks/data/errors.json';

export const errorsService = {
  getAll: async (): Promise<ErrorEntry[]> => {
    return fetcher<ErrorEntry[]>(ERRORS_URL);
  },

  getByResultId: async (result_id: number): Promise<ErrorEntry[]> => {
    const records = await errorsService.getAll();
    return records.filter(e => e.result_id === result_id);
  },

  // Estas operaciones quedarían comentadas como futuras integraciones con backend real
  /*
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/errors/${id}`);
  },
  */
};
