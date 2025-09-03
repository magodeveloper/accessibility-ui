import type { Analysis, CreateAnalysisDTO, UpdateAnalysisDTO } from '@/types/analysis.types';
import type { ApiResponse } from '@/types/common.types';

import { apiClient } from './client';

// Configuración del servicio
const ANALYSIS_ENDPOINTS = {
  base: '/analysis',
  byUser: (userId: number) => `/analysis/by-user/${userId}`,
  byId: (id: number) => `/analysis/${id}`,
  start: (id: number) => `/analysis/${id}/start`,
  cancel: (id: number) => `/analysis/${id}/cancel`,
  pause: (id: number) => `/analysis/${id}/pause`,
  resume: (id: number) => `/analysis/${id}/resume`,
} as const;

/**
 * Servicio para gestionar análisis de accesibilidad
 * Optimizado con manejo de errores mejorado, tipos consistentes y configuración flexible
 */
export const analysisService = {
  /**
   * Obtener todos los análisis del usuario actual
   */
  getAll: async (): Promise<Analysis[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Analysis[]>>(ANALYSIS_ENDPOINTS.base);
      return response.data.data ?? [];
    } catch (error) {
      console.error('📊 AnalysisService.getAll error:', error);
      return [];
    }
  },

  /**
   * Obtener un análisis específico por ID
   */
  getById: async (id: number): Promise<Analysis | null> => {
    try {
      const response = await apiClient.get<ApiResponse<Analysis>>(ANALYSIS_ENDPOINTS.byId(id));
      return response.data.data ?? null;
    } catch (error) {
      console.error(`📊 AnalysisService.getById error (ID: ${id}):`, error);
      return null;
    }
  },

  /**
   * Obtener análisis de un usuario específico
   */
  getByUserId: async (userId: number): Promise<Analysis[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Analysis[]>>(
        ANALYSIS_ENDPOINTS.byUser(userId),
      );
      return response.data.data ?? [];
    } catch (error) {
      console.error(`📊 AnalysisService.getByUserId error (User ID: ${userId}):`, error);
      return [];
    }
  },

  /**
   * Crear un nuevo análisis
   */
  create: async (data: CreateAnalysisDTO, showNotification = true): Promise<Analysis | null> => {
    try {
      const response = await apiClient.post<ApiResponse<Analysis>>(ANALYSIS_ENDPOINTS.base, data);
      const newAnalysis = response.data.data;

      if (newAnalysis && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('analysisService.success.created'));
      }

      return newAnalysis ?? null;
    } catch (error) {
      console.error('📊 AnalysisService.create error:', error);
      throw error;
    }
  },

  /**
   * Actualizar un análisis existente
   */
  update: async (
    id: number,
    data: UpdateAnalysisDTO,
    showNotification = true,
  ): Promise<Analysis | null> => {
    try {
      const response = await apiClient.patch<ApiResponse<Analysis>>(
        ANALYSIS_ENDPOINTS.byId(id),
        data,
      );
      const updatedAnalysis = response.data.data;

      if (updatedAnalysis && showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('analysisService.success.updated'));
      }

      return updatedAnalysis ?? null;
    } catch (error) {
      console.error(`📊 AnalysisService.update error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Eliminar un análisis
   */
  delete: async (id: number, showNotification = true): Promise<boolean> => {
    try {
      await apiClient.delete(ANALYSIS_ENDPOINTS.byId(id));

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('analysisService.success.deleted'));
      }

      return true;
    } catch (error) {
      console.error(`📊 AnalysisService.delete error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Iniciar un análisis
   */
  startAnalysis: async (id: number, showNotification = true): Promise<boolean> => {
    try {
      await apiClient.post(ANALYSIS_ENDPOINTS.start(id));

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('analysisService.success.started'));
      }

      return true;
    } catch (error) {
      console.error(`📊 AnalysisService.startAnalysis error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Cancelar un análisis en progreso
   */
  cancelAnalysis: async (id: number, showNotification = true): Promise<boolean> => {
    try {
      await apiClient.post(ANALYSIS_ENDPOINTS.cancel(id));

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('analysisService.success.cancelled'));
      }

      return true;
    } catch (error) {
      console.error(`📊 AnalysisService.cancelAnalysis error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Pausar un análisis en progreso
   */
  pauseAnalysis: async (id: number, showNotification = true): Promise<boolean> => {
    try {
      await apiClient.post(ANALYSIS_ENDPOINTS.pause(id));

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('analysisService.success.paused', 'Análisis pausado exitosamente'));
      }

      return true;
    } catch (error) {
      console.error(`📊 AnalysisService.pauseAnalysis error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Reanudar un análisis pausado
   */
  resumeAnalysis: async (id: number, showNotification = true): Promise<boolean> => {
    try {
      await apiClient.post(ANALYSIS_ENDPOINTS.resume(id));

      if (showNotification) {
        const { toast } = await import('sonner');
        const { default: i18n } = await import('@/i18n/config');
        toast.success(i18n.t('analysisService.success.resumed', 'Análisis reanudado exitosamente'));
      }

      return true;
    } catch (error) {
      console.error(`📊 AnalysisService.resumeAnalysis error (ID: ${id}):`, error);
      throw error;
    }
  },

  /**
   * Obtener el progreso de un análisis en tiempo real
   */
  getProgress: async (
    id: number,
  ): Promise<{
    progress: number;
    status: string;
    message?: string;
  } | null> => {
    try {
      const response = await apiClient.get<
        ApiResponse<{ progress: number; status: string; message?: string }>
      >(`${ANALYSIS_ENDPOINTS.byId(id)}/progress`);
      return response.data.data ?? null;
    } catch (error) {
      console.error(`📊 AnalysisService.getProgress error (ID: ${id}):`, error);
      return null;
    }
  },

  /**
   * Exportar análisis en diferentes formatos
   */
  exportAnalysis: async (
    id: number,
    format: 'pdf' | 'json' | 'csv' | 'html' = 'json',
  ): Promise<Blob | null> => {
    try {
      const response = await apiClient.get(`${ANALYSIS_ENDPOINTS.byId(id)}/export`, {
        params: { format },
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      console.error(
        `📊 AnalysisService.exportAnalysis error (ID: ${id}, format: ${format}):`,
        error,
      );
      return null;
    }
  },

  /**
   * Obtener estadísticas de análisis del usuario
   */
  getStats: async (
    userId?: number,
  ): Promise<{
    total: number;
    completed: number;
    pending: number;
    failed: number;
    avgCompletionTime?: number;
  } | null> => {
    try {
      const endpoint = userId
        ? `${ANALYSIS_ENDPOINTS.base}/stats/${userId}`
        : `${ANALYSIS_ENDPOINTS.base}/stats`;
      const response = await apiClient.get<
        ApiResponse<{
          total: number;
          completed: number;
          pending: number;
          failed: number;
          avgCompletionTime?: number;
        }>
      >(endpoint);

      return response.data.data ?? null;
    } catch (error) {
      console.error(`📊 AnalysisService.getStats error (User ID: ${userId}):`, error);
      return null;
    }
  },
};

export default analysisService;
