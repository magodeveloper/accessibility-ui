import type { ApiResponse } from '@/types/common.types';
import type {
  Session,
  CreateSessionDTO,
  UpdateSessionDTO,
  SessionToken,
} from '@/types/session.types';

import { apiClient } from './client';

/**
 * Servicio para gestionar sesiones de usuario
 * Optimizado con lazy imports, manejo avanzado de sesiones y funcionalidades de seguridad
 */
export const sessionsService = {
  /**
   * Obtener todas las sesiones
   */
  getAll: async (): Promise<Session[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Session[]>>('/sessions');
      return response.data.data ?? [];
    } catch (error) {
      console.error('🔐 SessionsService.getAll error:', error);
      return [];
    }
  },

  /**
   * Obtener sesión por ID
   */
  getById: async (id: number): Promise<Session | null> => {
    try {
      const response = await apiClient.get<ApiResponse<Session>>(`/sessions/${id}`);
      return response.data.data ?? null;
    } catch (error) {
      console.error(`🔐 SessionsService.getById error (ID: ${id}):`, error);
      return null;
    }
  },

  /**
   * Obtener sesiones por User ID
   */
  getByUserId: async (userId: number): Promise<Session[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Session[]>>(`/sessions/by-user/${userId}`);
      return response.data.data ?? [];
    } catch (error) {
      console.error(`🔐 SessionsService.getByUserId error (User ID: ${userId}):`, error);
      return [];
    }
  },

  /**
   * Obtener sesiones activas por User ID
   */
  getActiveByUserId: async (userId: number): Promise<Session[]> => {
    try {
      const sessions = await sessionsService.getByUserId(userId);
      const now = new Date();

      return sessions.filter(session => {
        const expiresAt = new Date(session.expires_at);
        return expiresAt > now && session.is_active;
      });
    } catch (error) {
      console.error(`🔐 SessionsService.getActiveByUserId error (User ID: ${userId}):`, error);
      return [];
    }
  },

  /**
   * Crear nueva sesión
   */
  create: async (data: CreateSessionDTO, showNotification = true): Promise<Session | null> => {
    try {
      const response = await apiClient.post<ApiResponse<Session>>('/sessions', data);
      const session = response.data.data;

      if (session && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('sessionsService.success.created'));
      }

      return session ?? null;
    } catch (error) {
      console.error('🔐 SessionsService.create error:', error);
      throw error;
    }
  },

  /**
   * Actualizar sesión
   */
  update: async (
    id: number,
    data: UpdateSessionDTO,
    showNotification = true,
  ): Promise<Session | null> => {
    try {
      const response = await apiClient.put<ApiResponse<Session>>(`/sessions/${id}`, data);
      const session = response.data.data;

      if (session && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('sessionsService.success.updated'));
      }

      return session ?? null;
    } catch (error) {
      console.error(`🔐 SessionsService.update error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Eliminar sesión
   */
  delete: async (id: number, showNotification = true): Promise<boolean> => {
    try {
      await apiClient.delete(`/sessions/${id}`);

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('sessionsService.success.deleted'));
      }

      return true;
    } catch (error) {
      console.error(`🔐 SessionsService.delete error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Validar sesión por token
   */
  validateByToken: async (token: string): Promise<Session | null> => {
    try {
      const response = await apiClient.post<ApiResponse<Session>>('/sessions/validate', {
        token,
      });

      return response.data.data ?? null;
    } catch (error) {
      console.error(`🔐 SessionsService.validateByToken error (Token: ${token}):`, error);
      return null;
    }
  },

  /**
   * Invalidar sesión específica
   */
  invalidate: async (id: number, showNotification = true): Promise<boolean> => {
    try {
      await apiClient.put(`/sessions/${id}/invalidate`);

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('sessionsService.success.invalidated'));
      }

      return true;
    } catch (error) {
      console.error(`🔐 SessionsService.invalidate error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Invalidar todas las sesiones de un usuario
   */
  invalidateByUserId: async (userId: number, showNotification = true): Promise<boolean> => {
    try {
      await apiClient.delete(`/sessions/by-user/${userId}`);

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('sessionsService.success.allInvalidated'));
      }

      return true;
    } catch (error) {
      console.error(`🔐 SessionsService.invalidateByUserId error (User ID: ${userId}):`, error);
      throw error;
    }
  },

  /**
   * Limpiar sesiones expiradas
   */
  cleanExpired: async (showNotification = true): Promise<number> => {
    try {
      const response = await apiClient.delete<ApiResponse<{ count: number }>>('/sessions/expired');
      const cleanedCount = response.data.data?.count || 0;

      if (cleanedCount > 0 && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('sessionsService.success.cleaned', { count: cleanedCount }));
      }

      return cleanedCount;
    } catch (error) {
      console.error('🔐 SessionsService.cleanExpired error:', error);
      throw error;
    }
  },

  /**
   * Extender duración de sesión
   */
  extend: async (
    id: number,
    minutes: number = 15,
    showNotification = true,
  ): Promise<Session | null> => {
    try {
      const session = await sessionsService.getById(id);
      if (!session) {
        throw new Error('Session not found');
      }

      const newExpiresAt = new Date(Date.now() + minutes * 60 * 1000).toISOString();

      const updatedSession = await sessionsService.update(
        id,
        {
          expires_at: newExpiresAt,
          last_activity: new Date().toISOString(),
        },
        false,
      );

      if (updatedSession && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('sessionsService.success.extended'));
      }

      return updatedSession;
    } catch (error) {
      console.error(`🔐 SessionsService.extend error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Obtener estadísticas de sesiones
   */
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

        // Extraer navegador del user agent
        const browser = sessionsService.extractBrowserFromUserAgent(
          session.user_agent ?? undefined,
        );
        byBrowser[browser] = (byBrowser[browser] ?? 0) + 1;
      });

      return {
        total: sessions.length,
        active,
        expired,
        byBrowser,
      };
    } catch (error) {
      console.error(`🔐 SessionsService.getStats error (User ID: ${userId}):`, error);
      return {
        total: 0,
        active: 0,
        expired: 0,
        byBrowser: {},
      };
    }
  },

  /**
   * Crear token de sesión seguro
   */
  createSessionToken: (email: string, expirationMinutes: number = 15): SessionToken => {
    const token = `token-${email}-${Date.now()}-${Math.random().toString(36).substring(2)}`;
    const expires_at = new Date(Date.now() + expirationMinutes * 60 * 1000).toISOString();

    return {
      token,
      expires_at,
    };
  },

  /**
   * Hash de token para almacenamiento seguro
   */
  hashToken: async (token: string): Promise<string> => {
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(token);
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
      return hashHex;
    } catch (error) {
      console.error('🔐 SessionsService.hashToken error:', error);
      // Fallback simple si crypto.subtle no está disponible
      return btoa(token).replace(/[+/=]/g, '');
    }
  },

  /**
   * Login con sesión y token (flujo completo)
   */
  loginWithToken: async (
    data: CreateSessionDTO,
    showNotification = true,
  ): Promise<{ session: Session; token: string } | null> => {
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

      const session = await sessionsService.create(sessionData, showNotification);

      if (!session) {
        return null;
      }

      return {
        session,
        token: sessionToken.token,
      };
    } catch (error) {
      console.error('🔐 SessionsService.loginWithToken error:', error);
      throw error;
    }
  },

  /**
   * Verificar si una sesión está activa y válida
   */
  isSessionValid: (session: Session): boolean => {
    try {
      const now = new Date();
      const expiresAt = new Date(session.expires_at);
      return expiresAt > now && session.is_active;
    } catch (error) {
      console.error('🔐 SessionsService.isSessionValid error:', error);
      return false;
    }
  },

  /**
   * Obtener sesiones próximas a expirar
   */
  getExpiringSoon: async (userId?: number, minutesThreshold: number = 30): Promise<Session[]> => {
    try {
      const sessions = userId
        ? await sessionsService.getActiveByUserId(userId)
        : await sessionsService.getAll();

      const now = new Date();
      const threshold = new Date(now.getTime() + minutesThreshold * 60 * 1000);

      return sessions.filter(session => {
        const expiresAt = new Date(session.expires_at);
        return expiresAt <= threshold && expiresAt > now && session.is_active;
      });
    } catch (error) {
      console.error(`🔐 SessionsService.getExpiringSoon error (User ID: ${userId}):`, error);
      return [];
    }
  },

  /**
   * Extraer navegador del user agent
   */
  extractBrowserFromUserAgent: (userAgent?: string): string => {
    if (!userAgent) return 'Unknown';

    const browsers = [
      { name: 'Chrome', pattern: /Chrome\/[\d.]+/ },
      { name: 'Firefox', pattern: /Firefox\/[\d.]+/ },
      { name: 'Safari', pattern: /Safari\/[\d.]+/ },
      { name: 'Edge', pattern: /Edge\/[\d.]+/ },
      { name: 'Opera', pattern: /Opera\/[\d.]+/ },
    ];

    for (const browser of browsers) {
      if (browser.pattern.test(userAgent)) {
        return browser.name;
      }
    }

    return 'Other';
  },
};
