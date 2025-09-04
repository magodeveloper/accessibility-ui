import type {
  History,
  CreateHistoryRequest,
  UpdateHistoryRequest,
  HistoryResponse,
  HistoryFilter,
} from '../types/history.types';

import { apiClient } from './client';

export const historyService = {
  // CRUD básico
  async getAll(): Promise<HistoryResponse<History[]>> {
    const response = await apiClient.get<History[]>('/api/History');
    return { success: true, data: response.data };
  },

  async getById(id: number): Promise<HistoryResponse<History>> {
    const response = await apiClient.get<History>(`/api/History/${id}`);
    return { success: true, data: response.data };
  },

  async create(data: CreateHistoryRequest): Promise<HistoryResponse<History>> {
    const response = await apiClient.post<History>('/api/History', data);
    return { success: true, data: response.data };
  },

  async update(id: number, data: UpdateHistoryRequest): Promise<HistoryResponse<History>> {
    const response = await apiClient.put<History>(`/api/History/${id}`, data);
    return { success: true, data: response.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/api/History/${id}`);
  },

  // Operaciones especializadas basadas en el backend
  async getByUserId(userId: number): Promise<HistoryResponse<History[]>> {
    const response = await apiClient.get<History[]>(`/api/History/by-user/${userId}`);
    return { success: true, data: response.data };
  },

  async getByAnalysisId(analysisId: number): Promise<HistoryResponse<History[]>> {
    const response = await apiClient.get<History[]>(`/api/History/by-analysis/${analysisId}`);
    return { success: true, data: response.data };
  },

  // Operaciones con filtros
  async getWithFilters(filter: HistoryFilter): Promise<HistoryResponse<History[]>> {
    const response = await apiClient.post<History[]>('/api/History/filter', filter);
    return { success: true, data: response.data };
  },

  // Historial reciente
  async getRecent(limit = 10, userId?: number): Promise<HistoryResponse<History[]>> {
    const params: Record<string, number> = { limit };
    if (userId) params.userId = userId;

    const response = await apiClient.get<History[]>('/api/History/recent', { params });
    return { success: true, data: response.data };
  },

  // Operaciones batch
  async createBatch(histories: CreateHistoryRequest[]): Promise<HistoryResponse<History[]>> {
    const response = await apiClient.post<History[]>('/api/History/batch', { histories });
    return { success: true, data: response.data };
  },

  async deleteBatch(ids: number[]): Promise<void> {
    await apiClient.delete('/api/History/batch', { data: { ids } });
  },

  async deleteAll(): Promise<void> {
    await apiClient.delete('/api/History/all');
  },

  // Operaciones de estadísticas
  async getStatistics(
    dateFrom?: string,
    dateTo?: string,
    userId?: number,
  ): Promise<
    HistoryResponse<{
      totalRecords: number;
      recordsByUser: Array<{ userId: number; count: number }>;
      recordsByAnalysis: Array<{ analysisId: number; count: number }>;
      dailyActivity: Array<{ date: string; count: number }>;
    }>
  > {
    const params: Record<string, string | number> = {};
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;
    if (userId) params.userId = userId;

    const response = await apiClient.get<{
      totalRecords: number;
      recordsByUser: Array<{ userId: number; count: number }>;
      recordsByAnalysis: Array<{ analysisId: number; count: number }>;
      dailyActivity: Array<{ date: string; count: number }>;
    }>('/api/History/statistics', { params });
    return { success: true, data: response.data };
  },

  // Operaciones de limpieza
  async cleanupOldRecords(daysOld = 90): Promise<HistoryResponse<{ deletedCount: number }>> {
    const response = await apiClient.delete<{ deletedCount: number }>('/api/History/cleanup', {
      params: { daysOld },
    });
    return { success: true, data: response.data };
  },

  // Exportación
  async exportHistory(
    format: 'json' | 'csv' | 'xlsx' = 'json',
    filter?: HistoryFilter,
  ): Promise<HistoryResponse<Blob>> {
    const params: Record<string, string> = { format };
    if (filter) {
      Object.assign(params, filter);
    }

    const response = await apiClient.get<Blob>('/api/History/export', {
      params,
      responseType: 'blob',
    });
    return { success: true, data: response.data };
  },
};
