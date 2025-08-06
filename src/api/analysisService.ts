import { toast } from 'sonner';
import i18n from '@/i18n/config';
import { fetcher } from './fetcher';

import type {
  Analysis,
  CreateAnalysisDTO,
  UpdateAnalysisDTO,
} from '@/types/analysis.types';

const ANALYSIS_URL = 'mocks/data/analysis.json';

export const analysisService = {
  getAll: async (): Promise<Analysis[]> => {
    try {
      return await fetcher<Analysis[]>(ANALYSIS_URL);
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.fetchAll'));
      console.error('getAll error:', error);
      return [];
    }
  },

  getById: async (id: number): Promise<Analysis | undefined> => {
    try {
      const records = await analysisService.getAll();
      const result = records.find((a) => a.id === id);
      if (!result) toast.warning(i18n.t('analysisService.errors.notFound'));
      return result;
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.fetchOne'));
      console.error(`getById error (ID: ${id}):`, error);
      return undefined;
    }
  },

  create: async (data: CreateAnalysisDTO): Promise<Analysis> => {
    try {
      const newAnalysis: Analysis = {
        ...data,
        id: Date.now(),
        date_analysis: new Date().toISOString(),
        status: 'PENDING',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      toast.success(i18n.t('analysisService.success.created'));
      console.info('Análisis creado (mock):', newAnalysis);
      return newAnalysis;
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.create'));
      console.error('create error:', error);
      throw error;
    }
  },

  update: async (id: number, data: UpdateAnalysisDTO): Promise<Analysis> => {
    try {
      const existing = await analysisService.getById(id);
      if (!existing) throw new Error('Analysis not found');

      const updated: Analysis = {
        ...existing,
        ...data,
        updated_at: new Date().toISOString(),
      };

      toast.success(i18n.t('analysisService.success.updated'));
      console.info('Análisis actualizado (mock):', updated);
      return updated;
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.update'));
      console.error(`update error (ID: ${id}):`, error);
      throw error;
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      toast.success(i18n.t('analysisService.success.deleted'));
      console.info('Análisis eliminado (mock):', id);
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.delete'));
      console.error(`delete error (ID: ${id}):`, error);
      throw error;
    }
  },

  // Operaciones reales con backend (preparadas, comentadas)
  /*
  create: async (data: CreateAnalysisDTO): Promise<Analysis> => {
    try {
      const response = await apiClient.post<Analysis>('/analysis', data);
      toast.success(i18n.t('analysisService.success.created'));
      return response.data;
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.create'));
      throw error;
    }
  },

  update: async (id: number, data: UpdateAnalysisDTO): Promise<Analysis> => {
    try {
      const response = await apiClient.put<Analysis>(`/analysis/${id}`, data);
      toast.success(i18n.t('analysisService.success.updated'));
      return response.data;
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.update'));
      throw error;
    }
  },

  delete: async (id: number): Promise<void> => {
    try {
      await apiClient.delete(`/analysis/${id}`);
      toast.success(i18n.t('analysisService.success.deleted'));
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.delete'));
      throw error;
    }
  },
  */
};