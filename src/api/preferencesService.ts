import { fetcher } from './fetcher';
import type { Preference } from '@/types/preference.types';

const PREFERENCES_URL = '/mocks/preferences.json';

export const preferencesService = {
  getAll: async (): Promise<Preference[]> => {
    return fetcher<Preference[]>(PREFERENCES_URL);
  },
  getByUserId: async (user_id: number): Promise<Preference | undefined> => {
    const preferences = await preferencesService.getAll();
    return preferences.find(p => p.user_id === user_id);
  },
  // Futuras operaciones reales
  /*
  update: async (user_id: number, data: Partial<Preference>) => {
    return apiClient.put(`/preferences/${user_id}`, data);
  },
  */
};