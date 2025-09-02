import { toast } from 'sonner';

import i18n from '@/i18n/config';
import type { ApiResponse } from '@/types/common.types';
import type {
  Session,
  CreateSessionDTO,
  UpdateSessionDTO,
  SessionToken,
} from '@/types/session.types';

import { apiClient } from './client';

const sessionsService = {
  // === OBTENER TODAS LAS SESIONES ===
  getAll: async (): Promise<Session[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Session[]>>('/sessions');
      return response.data.data ?? [];
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.fetchAll'));
      console.error('getAll sessions error:', error);
      return [];
    }
  },

  // === OBTENER SESIÓN POR ID ===
  getById: async (id: number): Promise<Session | undefined> => {
    try {
      const response = await apiClient.get<ApiResponse<Session>>(`/sessions/${id}`);
      return response.data.data;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.fetchOne'));
      console.error(`getById session error (ID: ${id}):`, error);
      return undefined;
    }
  },

  // === OBTENER SESIONES POR USER ID ===
  getByUserId: async (userId: number): Promise<Session[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Session[]>>(`/sessions/by-user/${userId}`);
      return response.data.data ?? [];
    } catch (error) {
      console.error(`getByUserId sessions error (User ID: ${userId}):`, error);
      return [];
    }
  },

  // === OBTENER SESIONES ACTIVAS POR USER ID ===
  getActiveByUserId: async (userId: number): Promise<Session[]> => {
    try {
      const sessions = await sessionsService.getByUserId(userId);
      const now = new Date();

      return sessions.filter(session => {
        const expiresAt = new Date(session.expires_at);
        return expiresAt > now && session.is_active;
      });
    } catch (error) {
      console.error(`getActiveByUserId sessions error (User ID: ${userId}):`, error);
      return [];
    }
  },

  // === CREAR SESIÓN ===
  create: async (data: CreateSessionDTO): Promise<Session> => {
    try {
      const response = await apiClient.post<ApiResponse<Session>>('/sessions', data);
      toast.success(i18n.t('sessionsService.success.created'));
      return response.data.data;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.create'));
      console.error('Create session error:', error);
      throw error;
    }
  },

  // === ACTUALIZAR SESIÓN ===
  update: async (id: number, data: UpdateSessionDTO): Promise<Session> => {
    try {
      const response = await apiClient.put<ApiResponse<Session>>(`/sessions/${id}`, data);
      toast.success(i18n.t('sessionsService.success.updated'));
      return response.data.data;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.update'));
      console.error(`Update session error (ID: ${id}):`, error);
      throw error;
    }
  },

  // === ELIMINAR SESIÓN ===
  delete: async (id: number): Promise<void> => {
    try {
      await apiClient.delete(`/sessions/${id}`);
      toast.success(i18n.t('sessionsService.success.deleted'));
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.delete'));
      console.error(`Delete session error (ID: ${id}):`, error);
      throw error;
    }
  },

  // === VALIDAR SESIÓN POR TOKEN ===
  validateByToken: async (token: string): Promise<Session | undefined> => {
    try {
      const response = await apiClient.post<ApiResponse<Session>>('/sessions/validate', {
        token,
      });

      return response.data.data;
    } catch (error) {
      console.error('Validate session by token error:', error);
      return undefined;
    }
  },

  // === INVALIDAR SESIÓN ===
  invalidate: async (id: number): Promise<void> => {
    try {
      await apiClient.put(`/sessions/${id}/invalidate`);
      toast.success(i18n.t('sessionsService.success.invalidated'));
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.invalidate'));
      console.error(`Invalidate session error (ID: ${id}):`, error);
      throw error;
    }
  },

  // === INVALIDAR TODAS LAS SESIONES DE UN USUARIO ===
  invalidateByUserId: async (userId: number): Promise<void> => {
    try {
      await apiClient.delete(`/sessions/by-user/${userId}`);
      toast.success(i18n.t('sessionsService.success.allInvalidated'));
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.invalidateAll'));
      console.error(`Invalidate sessions by user error (User ID: ${userId}):`, error);
      throw error;
    }
  },

  // === LIMPIAR SESIONES EXPIRADAS ===
  cleanExpired: async (): Promise<number> => {
    try {
      const response = await apiClient.delete<ApiResponse<{ count: number }>>('/sessions/expired');
      const cleanedCount = response.data.data?.count || 0;

      if (cleanedCount > 0) {
        toast.success(i18n.t('sessionsService.success.cleaned', { count: cleanedCount }));
      }

      return cleanedCount;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.clean'));
      console.error('Clean expired sessions error:', error);
      throw error;
    }
  },

  // === EXTENDER SESIÓN ===
  extend: async (id: number, minutes: number = 15): Promise<Session> => {
    try {
      const session = await sessionsService.getById(id);
      if (!session) throw new Error('Session not found');

      const newExpiresAt = new Date(Date.now() + minutes * 60 * 1000).toISOString();

      const updatedSession = await sessionsService.update(id, {
        expires_at: newExpiresAt,
        last_activity: new Date().toISOString(),
      });

      toast.success(i18n.t('sessionsService.success.extended'));
      return updatedSession;
    } catch (error) {
      toast.error(i18n.t('sessionsService.errors.extend'));
      console.error(`Extend session error (ID: ${id}):`, error);
      throw error;
    }
  },

  // === OBTENER ESTADÍSTICAS DE SESIONES ===
  getStats: async (
    userId?: number,
  ): Promise<{
    total: number;
    active: number;
    expired: number;
    byBrowser: Record<string, number>;
  }> => {
    try {
      let sessions: Session[] = [];

      if (userId) {
        sessions = await sessionsService.getByUserId(userId);
      } else {
        sessions = await sessionsService.getAll();
      }

      const now = new Date();
      let active = 0;
      let expired = 0;
      const byBrowser: Record<string, number> = {};

      sessions.forEach(session => {
        const expiresAt = new Date(session.expires_at);

        if (expiresAt > now && session.is_active) {
          active++;
        } else {
          expired++;
        }

        // Extraer navegador del user agent (simplificado)
        const browser = session.user_agent?.split(' ').pop() ?? 'Unknown';
        byBrowser[browser] = (byBrowser[browser] ?? 0) + 1;
      });

      return {
        total: sessions.length,
        active,
        expired,
        byBrowser,
      };
    } catch (error) {
      console.error('Get sessions stats error:', error);
      return {
        total: 0,
        active: 0,
        expired: 0,
        byBrowser: {},
      };
    }
  },

  // === CREAR TOKEN DE SESIÓN ===
  createSessionToken: (email: string, expirationMinutes: number = 15): SessionToken => {
    const token = `token-${email}-${Date.now()}-${Math.random().toString(36).substring(2)}`;
    const expires_at = new Date(Date.now() + expirationMinutes * 60 * 1000).toISOString();

    return {
      token,
      expires_at,
    };
  },

  // === HASH DE TOKEN (para almacenamiento seguro) ===
  hashToken: async (token: string): Promise<string> => {
    // En un entorno real, usar una función de hash criptográfica
    // Por ahora, usamos una simulación simple
    const encoder = new TextEncoder();
    const data = encoder.encode(token);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
  },

  // === LOGIN CON SESIÓN Y TOKEN ===
  loginWithToken: async (data: CreateSessionDTO): Promise<{ session: Session; token: string }> => {
    try {
      // Crear token antes de la sesión
      const sessionToken = sessionsService.createSessionToken(data.user_id.toString());

      // Hash del token para almacenar en la sesión
      const tokenHash = await sessionsService.hashToken(sessionToken.token);

      // Crear la sesión con el hash del token
      const sessionData = {
        ...data,
        token_hash: tokenHash,
        expires_at: sessionToken.expires_at,
      };

      const session = await sessionsService.create(sessionData);

      return {
        session,
        token: sessionToken.token,
      };
    } catch (error) {
      console.error('Login with token error:', error);
      throw error;
    }
  },
};

// Exportaciones
export { sessionsService };
export default sessionsService;
