import type {
  Result,
  CreateResultRequest,
  UpdateResultRequest,
  ResultResponse,
  ResultFilter,
  ResultMetrics,
} from '../types/results.types';

import { apiClient } from './client';

export const resultsService = {
  // CRUD básico
  async getAll(filter?: ResultFilter): Promise<ResultResponse<Result[]>> {
    const params = filter ? new URLSearchParams(filter as Record<string, string>).toString() : '';
    const url = params ? `/api/Results?${params}` : '/api/Results';
    const response = await apiClient.get<Result[]>(url);
    return { success: true, data: response.data };
  },

  async getById(id: number): Promise<ResultResponse<Result>> {
    const response = await apiClient.get<Result>(`/api/Results/${id}`);
    return { success: true, data: response.data };
  },

  async create(data: CreateResultRequest): Promise<ResultResponse<Result>> {
    const response = await apiClient.post<Result>('/api/Results', data);
    return { success: true, data: response.data };
  },

  async update(id: number, data: UpdateResultRequest): Promise<ResultResponse<Result>> {
    const response = await apiClient.put<Result>(`/api/Results/${id}`, data);
    return { success: true, data: response.data };
  },

  async delete(id: number): Promise<ResultResponse<{ id: number }>> {
    await apiClient.delete(`/api/Results/${id}`);
    return { success: true, data: { id } };
  },

  // Operaciones en lote
  async deleteMultiple(ids: number[]): Promise<ResultResponse<{ deletedIds: number[] }>> {
    await apiClient.delete('/api/Results/batch', { data: { ids } });
    return { success: true, data: { deletedIds: ids } };
  },

  async clear(): Promise<ResultResponse<{ cleared: boolean }>> {
    await apiClient.delete('/api/Results/all');
    return { success: true, data: { cleared: true } };
  },

  // Filtros y búsquedas
  async search(query: string): Promise<ResultResponse<Result[]>> {
    const response = await apiClient.get<Result[]>(
      `/api/Results/search?q=${encodeURIComponent(query)}`,
    );
    return { success: true, data: response.data };
  },

  async getByAnalysis(analysisId: number): Promise<ResultResponse<Result[]>> {
    const response = await apiClient.get<Result[]>(`/api/Results/analysis/${analysisId}`);
    return { success: true, data: response.data };
  },

  async getByLevel(level: string): Promise<ResultResponse<Result[]>> {
    const response = await apiClient.get<Result[]>(`/api/Results/level/${level}`);
    return { success: true, data: response.data };
  },

  async getBySeverity(severity: string): Promise<ResultResponse<Result[]>> {
    const response = await apiClient.get<Result[]>(`/api/Results/severity/${severity}`);
    return { success: true, data: response.data };
  },

  async getByWCAGCriterion(wcagCriterionId: number): Promise<ResultResponse<Result[]>> {
    const response = await apiClient.get<Result[]>(`/api/Results/wcag/${wcagCriterionId}`);
    return { success: true, data: response.data };
  },

  // Métricas y estadísticas
  async getMetrics(): Promise<ResultResponse<ResultMetrics>> {
    const response = await apiClient.get<ResultMetrics>('/api/Results/metrics');
    return { success: true, data: response.data };
  },

  async getMetricsByAnalysis(analysisId: number): Promise<ResultResponse<ResultMetrics>> {
    const response = await apiClient.get<ResultMetrics>(
      `/api/Results/metrics/analysis/${analysisId}`,
    );
    return { success: true, data: response.data };
  },

  // Exportación
  async exportToCSV(filter?: ResultFilter): Promise<ResultResponse<Blob>> {
    const params = filter ? new URLSearchParams(filter as Record<string, string>).toString() : '';
    const url = params ? `/api/Results/export/csv?${params}` : '/api/Results/export/csv';
    const response = await apiClient.get<Blob>(url, {
      responseType: 'blob',
    });
    return { success: true, data: response.data };
  },

  async exportToJSON(filter?: ResultFilter): Promise<ResultResponse<Result[]>> {
    const params = filter ? new URLSearchParams(filter as Record<string, string>).toString() : '';
    const url = params ? `/api/Results/export/json?${params}` : '/api/Results/export/json';
    const response = await apiClient.get<Result[]>(url);
    return { success: true, data: response.data };
  },

  async exportToPDF(filter?: ResultFilter): Promise<ResultResponse<Blob>> {
    const params = filter ? new URLSearchParams(filter as Record<string, string>).toString() : '';
    const url = params ? `/api/Results/export/pdf?${params}` : '/api/Results/export/pdf';
    const response = await apiClient.get<Blob>(url, {
      responseType: 'blob',
    });
    return { success: true, data: response.data };
  },

  // Utilidades
  async validateResult(
    data: Partial<Result>,
  ): Promise<ResultResponse<{ valid: boolean; message?: string }>> {
    const response = await apiClient.post<{ valid: boolean; message?: string }>(
      '/api/Results/validate',
      data,
    );
    return { success: true, data: response.data };
  },

  async getSummary(): Promise<
    ResultResponse<{
      total: number;
      byLevel: Record<string, number>;
      bySeverity: Record<string, number>;
    }>
  > {
    const response = await apiClient.get<{
      total: number;
      byLevel: Record<string, number>;
      bySeverity: Record<string, number>;
    }>('/api/Results/summary');
    return { success: true, data: response.data };
  },
};

export default resultsService;
