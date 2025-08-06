import { toast } from 'sonner';
import i18n from '@/i18n/config';
import { fetcher } from './fetcher';

import type { Session, CreateSessionDTO } from '@/types/session.types';

const SESSIONS_URL = 'mocks/data/sessions.json';

export const sessionsService = {
  getAll: async (): Promise<Session[]> => {
    try {
      const sessions = await fetcher<Session[]>(SESSIONS_URL);
      return sessions;
    } catch (error) {
      toast.error(i18n.t('session.errors.fetchAll'));
      console.error('Error al obtener sesiones:', error);
      return [];
    }
  },

  getByUserId: async (user_id: number): Promise<Session | undefined> => {
    try {
      const sessions = await sessionsService.getAll();
      const session = sessions.find((s) => s.user_id === user_id);
      if (!session) {
        toast.warning(i18n.t('sessionsService.session.errors.notFound'));
      }
      return session;
    } catch (error) {
      toast.error(i18n.t('sessionsService.session.errors.fetchOne'));
      console.error(`Error al obtener sesión del usuario ${user_id}:`, error);
      return undefined;
    }
  },

  create: async (data: CreateSessionDTO): Promise<Session> => {
    try {
      const newSession: Session = {
        ...data,
        id: Date.now(),
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      toast.success(i18n.t('sessionsService.session.success.create'));
      console.info('Sesión creada (mock):', newSession);
      return newSession;
    } catch (error) {
      toast.error(i18n.t('sessionsService.session.errors.create'));
      console.error('Error al crear sesión:', error);
      throw error;
    }
  },

  delete: async (sessionId: number): Promise<void> => {
    try {
      toast.success(i18n.t('sessionsService.session.success.delete'));
      console.info('Sesión eliminada (mock):', sessionId);
    } catch (error) {
      toast.error(i18n.t('sessionsService.session.errors.delete'));
      console.error(`Error al eliminar sesión ${sessionId}:`, error);
      throw error;
    }
  },

  // Operaciones reales con backend (preparadas, comentadas)
  /*
  getAll: async (): Promise<Session[]> => {
    try {
      const response = await apiClient.get<Session[]>('/sessions');
      return response.data;
    } catch (error) {
      toast.error(i18n.t('sessionsService.session.errors.fetchAll'));
      throw error;
    }
  },

  getByUserId: async (user_id: number): Promise<Session | undefined> => {
    try {
      const response = await apiClient.get<Session>(`/sessions/user/${user_id}`);
      return response.data;
    } catch (error) {
      toast.error(i18n.t('sessionsService.session.errors.fetchOne'));
      throw error;
    }
  },

  create: async (data: CreateSessionDTO): Promise<Session> => {
    try {
      const response = await apiClient.post<Session>('/sessions', data);
      toast.success(i18n.t('sessionsService.session.success.create'));
      return response.data;
    } catch (error) {
      toast.error(i18n.t('sessionsService.session.errors.create'));
      throw error;
    }
  },

  delete: async (sessionId: number): Promise<void> => {
    try {
      await apiClient.delete(`/sessions/${sessionId}`);
      toast.success(i18n.t('sessionsService.session.success.delete'));
    } catch (error) {
      toast.error(i18n.t('sessionsService.session.errors.delete'));
      throw error;
    }
  },
  */
};