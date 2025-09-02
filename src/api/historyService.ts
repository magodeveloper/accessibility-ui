import type { History } from '@/types/history.types';

import { fetcher } from './fetcher';

const HISTORY_URL = 'mocks/data/history.json';

export const historyService = {
  getAll: async (): Promise<History[]> => {
    return fetcher<History[]>(HISTORY_URL);
  },

  getByUserId: async (user_id: number): Promise<History[]> => {
    const records = await historyService.getAll();
    return records.filter(h => h.user_id === user_id);
  },

  // Estas operaciones quedarían comentadas como futuras integraciones con backend real
  /*
  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/history/${id}`);
  },
  */
};
