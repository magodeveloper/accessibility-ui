import { fetcher } from './fetcher';
import type { Session } from '@/types/session.types';

const SESSIONS_URL = '/mocks/sessions.json';

export const sessionsService = {
  getAll: async (): Promise<Session[]> => {
    return fetcher<Session[]>(SESSIONS_URL);
  },
  getByUserId: async (user_id: number): Promise<Session | undefined> => {
    const sessions = await sessionsService.getAll();
    return sessions.find(s => s.user_id === user_id);
  },
  // Futuras operaciones reales
  /*
  create: async (data: CreateSessionDTO) => {
    return apiClient.post('/sessions', data);
  },
  delete: async (sessionId: number) => {
    return apiClient.delete(`/sessions/${sessionId}`);
  },
  */
};