import type {
  Error,
  CreateErrorRequest,
  UpdateErrorRequest,
  ErrorResponse,
  ErrorFilter,
  ErrorMetrics,
} from '../types/errors.types';

import { apiClient } from './client';

export const errorsService = {
  // CRUD básico
  async getAll(filter?: ErrorFilter): Promise<ErrorResponse<Error[]>> {
    const params = filter ? new URLSearchParams(filter as Record<string, string>).toString() : '';
    const url = params ? `/api/Errors?${params}` : '/api/Errors';
    const response = await apiClient.get<Error[]>(url);
    return { success: true, data: response.data };
  },

  async getById(id: number): Promise<ErrorResponse<Error>> {
    const response = await apiClient.get<Error>(`/api/Errors/${id}`);
    return { success: true, data: response.data };
  },

  async create(data: CreateErrorRequest): Promise<ErrorResponse<Error>> {
    const response = await apiClient.post<Error>('/api/Errors', data);
    return { success: true, data: response.data };
  },

  async update(id: number, data: UpdateErrorRequest): Promise<ErrorResponse<Error>> {
    const response = await apiClient.put<Error>(`/api/Errors/${id}`, data);
    return { success: true, data: response.data };
  },

  async delete(id: number): Promise<ErrorResponse<{ id: number }>> {
    await apiClient.delete(`/api/Errors/${id}`);
    return { success: true, data: { id } };
  },

  // Operaciones en lote
  async deleteMultiple(ids: number[]): Promise<ErrorResponse<{ deletedIds: number[] }>> {
    await apiClient.delete('/api/Errors/batch', { data: { ids } });
    return { success: true, data: { deletedIds: ids } };
  },

  async clear(): Promise<ErrorResponse<{ cleared: boolean }>> {
    await apiClient.delete('/api/Errors/all');
    return { success: true, data: { cleared: true } };
  },

  // Filtros y búsquedas
  async search(query: string): Promise<ErrorResponse<Error[]>> {
    const response = await apiClient.get<Error[]>(
      `/api/Errors/search?q=${encodeURIComponent(query)}`,
    );
    return { success: true, data: response.data };
  },

  async getByResult(resultId: number): Promise<ErrorResponse<Error[]>> {
    const response = await apiClient.get<Error[]>(`/api/Errors/result/${resultId}`);
    return { success: true, data: response.data };
  },

  async getByWCAGCriterion(wcagCriterionId: number): Promise<ErrorResponse<Error[]>> {
    const response = await apiClient.get<Error[]>(`/api/Errors/wcag/${wcagCriterionId}`);
    return { success: true, data: response.data };
  },

  // Métricas y estadísticas
  async getMetrics(): Promise<ErrorResponse<ErrorMetrics>> {
    const response = await apiClient.get<ErrorMetrics>('/api/Errors/metrics');
    return { success: true, data: response.data };
  },

  // Exportación
  async exportToCSV(filter?: ErrorFilter): Promise<ErrorResponse<Blob>> {
    const params = filter ? new URLSearchParams(filter as Record<string, string>).toString() : '';
    const url = params ? `/api/Errors/export/csv?${params}` : '/api/Errors/export/csv';
    const response = await apiClient.get<Blob>(url, {
      responseType: 'blob',
    });
    return { success: true, data: response.data };
  },

  async exportToJSON(filter?: ErrorFilter): Promise<ErrorResponse<Error[]>> {
    const params = filter ? new URLSearchParams(filter as Record<string, string>).toString() : '';
    const url = params ? `/api/Errors/export/json?${params}` : '/api/Errors/export/json';
    const response = await apiClient.get<Error[]>(url);
    return { success: true, data: response.data };
  },

  // Utilidades
  async validateErrorCode(
    code: string,
  ): Promise<ErrorResponse<{ valid: boolean; message?: string }>> {
    const response = await apiClient.post<{ valid: boolean; message?: string }>(
      '/api/Errors/validate-code',
      { code },
    );
    return { success: true, data: response.data };
  },

  async getErrorCodes(): Promise<ErrorResponse<string[]>> {
    const response = await apiClient.get<string[]>('/api/Errors/codes');
    return { success: true, data: response.data };
  },
};

export default errorsService;
