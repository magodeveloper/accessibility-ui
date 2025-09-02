import { toast } from 'sonner';

import i18n from '@/i18n/config';
import type { Analysis, CreateAnalysisDTO, UpdateAnalysisDTO } from '@/types/analysis.types';
import type { ApiResponse } from '@/types/common.types';

import { apiClient } from './client';

export const analysisService = {
  getAll: async (): Promise<Analysis[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Analysis[]>>('/analysis');
      return response.data.data ?? [];
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.fetchAll'));
      console.error('getAll error:', error);
      return [];
    }
  },

  getById: async (id: number): Promise<Analysis | undefined> => {
    try {
      const response = await apiClient.get<ApiResponse<Analysis>>(`/analysis/${id}`);
      return response.data.data;
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.fetchOne'));
      console.error(`getById error (ID: ${id}):`, error);
      return undefined;
    }
  },

  getByUserId: async (userId: number): Promise<Analysis[]> => {
    try {
      const response = await apiClient.get<ApiResponse<Analysis[]>>(`/analysis/by-user/${userId}`);
      return response.data.data ?? [];
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.fetchByUserId'));
      console.error(`getByUserId error (User ID: ${userId}):`, error);
      return [];
    }
  },

  create: async (data: CreateAnalysisDTO): Promise<Analysis | null> => {
    try {
      const response = await apiClient.post<ApiResponse<Analysis>>('/analysis', data);
      const newAnalysis = response.data.data;

      if (newAnalysis) {
        toast.success(i18n.t('analysisService.success.created'));
        return newAnalysis;
      }

      return null;
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.create'));
      console.error('Create analysis error:', error);
      throw error;
    }
  },

  update: async (id: number, data: UpdateAnalysisDTO): Promise<Analysis | null> => {
    try {
      const response = await apiClient.patch<ApiResponse<Analysis>>(`/analysis/${id}`, data);
      const updatedAnalysis = response.data.data;

      if (updatedAnalysis) {
        toast.success(i18n.t('analysisService.success.updated'));
        return updatedAnalysis;
      }

      return null;
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.update'));
      console.error('Update analysis error:', error);
      throw error;
    }
  },

  delete: async (id: number): Promise<boolean> => {
    try {
      await apiClient.delete(`/analysis/${id}`);
      toast.success(i18n.t('analysisService.success.deleted'));
      return true;
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.delete'));
      console.error('Delete analysis error:', error);
      throw error;
    }
  },

  startAnalysis: async (id: number): Promise<boolean> => {
    try {
      await apiClient.post(`/analysis/${id}/start`);
      toast.success(i18n.t('analysisService.success.started'));
      return true;
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.start'));
      console.error('Start analysis error:', error);
      throw error;
    }
  },

  cancelAnalysis: async (id: number): Promise<boolean> => {
    try {
      await apiClient.post(`/analysis/${id}/cancel`);
      toast.success(i18n.t('analysisService.success.cancelled'));
      return true;
    } catch (error) {
      toast.error(i18n.t('analysisService.errors.cancel'));
      console.error('Cancel analysis error:', error);
      throw error;
    }
  },
};

export default analysisService;
