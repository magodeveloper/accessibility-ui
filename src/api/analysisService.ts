import type {
  Analysis,
  CreateAnalysisRequest,
  UpdateAnalysisRequest,
  AnalysisResponse,
  AnalysisFilter,
  AnalysisMetrics,
} from '../types/analysis.types';

import { apiClient } from './client';

export const analysisService = {
  // CRUD básico
  async getAll(): Promise<AnalysisResponse<Analysis[]>> {
    const response = await apiClient.get<Analysis[]>('/api/Analysis');
    return { success: true, data: response.data };
  },

  async getById(id: number): Promise<AnalysisResponse<Analysis>> {
    const response = await apiClient.get<Analysis>(`/api/Analysis/${id}`);
    return { success: true, data: response.data };
  },

  async create(data: CreateAnalysisRequest): Promise<AnalysisResponse<Analysis>> {
    const response = await apiClient.post<Analysis>('/api/Analysis', data);
    return { success: true, data: response.data };
  },

  async update(id: number, data: UpdateAnalysisRequest): Promise<AnalysisResponse<Analysis>> {
    const response = await apiClient.put<Analysis>(`/api/Analysis/${id}`, data);
    return { success: true, data: response.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/api/Analysis/${id}`);
  },

  // Operaciones por usuario
  async getByUserId(userId: number): Promise<AnalysisResponse<Analysis[]>> {
    const response = await apiClient.get<Analysis[]>(`/api/Analysis/user/${userId}`);
    return { success: true, data: response.data };
  },

  // Operaciones con filtros
  async getWithFilters(filter: AnalysisFilter): Promise<AnalysisResponse<Analysis[]>> {
    const response = await apiClient.post<Analysis[]>('/api/Analysis/filter', filter);
    return { success: true, data: response.data };
  },

  // Operaciones especializadas
  async startAnalysis(id: number): Promise<AnalysisResponse<Analysis>> {
    const response = await apiClient.post<Analysis>(`/api/Analysis/${id}/start`);
    return { success: true, data: response.data };
  },

  async cancelAnalysis(id: number): Promise<AnalysisResponse<Analysis>> {
    const response = await apiClient.post<Analysis>(`/api/Analysis/${id}/cancel`);
    return { success: true, data: response.data };
  },

  async duplicate(id: number): Promise<AnalysisResponse<Analysis>> {
    const response = await apiClient.post<Analysis>(`/api/Analysis/${id}/duplicate`);
    return { success: true, data: response.data };
  },

  async exportAnalysis(
    id: number,
    format: 'json' | 'pdf' | 'html' = 'json',
  ): Promise<AnalysisResponse<Blob>> {
    const response = await apiClient.get<Blob>(`/api/Analysis/${id}/export`, {
      params: { format },
      responseType: 'blob',
    });
    return { success: true, data: response.data };
  },

  // Análisis recientes
  async getRecent(limit = 10, userId?: number): Promise<AnalysisResponse<Analysis[]>> {
    const params: any = { limit };
    if (userId) params.userId = userId;

    const response = await apiClient.get<Analysis[]>('/api/Analysis/recent', { params });
    return { success: true, data: response.data };
  },

  // Progreso de análisis
  async getProgress(id: number): Promise<AnalysisResponse<{ progress: number; status: string }>> {
    const response = await apiClient.get<{ progress: number; status: string }>(
      `/api/Analysis/${id}/progress`,
    );
    return { success: true, data: response.data };
  },

  // Métricas y estadísticas
  async getMetrics(userId?: number): Promise<AnalysisResponse<AnalysisMetrics>> {
    const params = userId ? { userId } : {};
    const response = await apiClient.get<AnalysisMetrics>('/api/Analysis/metrics', { params });
    return { success: true, data: response.data };
  },

  async getStatistics(
    dateFrom?: string,
    dateTo?: string,
    userId?: number,
  ): Promise<AnalysisResponse<any>> {
    const params: any = {};
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;
    if (userId) params.userId = userId;

    const response = await apiClient.get<any>('/api/Analysis/statistics', { params });
    return { success: true, data: response.data };
  },

  // Validación
  async validateUrl(url: string): Promise<AnalysisResponse<{ valid: boolean; message?: string }>> {
    const response = await apiClient.post<{ valid: boolean; message?: string }>(
      '/api/Analysis/validate-url',
      { url },
    );
    return { success: true, data: response.data };
  },

  // Operaciones batch
  async createBatch(analyses: CreateAnalysisRequest[]): Promise<AnalysisResponse<Analysis[]>> {
    const response = await apiClient.post<Analysis[]>('/api/Analysis/batch', { analyses });
    return { success: true, data: response.data };
  },

  async deleteBatch(ids: number[]): Promise<void> {
    await apiClient.delete('/api/Analysis/batch', { data: { ids } });
  },

  async updateBatch(
    updates: Array<{ id: number; data: UpdateAnalysisRequest }>,
  ): Promise<AnalysisResponse<Analysis[]>> {
    const response = await apiClient.put<Analysis[]>('/api/Analysis/batch', { updates });
    return { success: true, data: response.data };
  },

  // Búsqueda avanzada
  async search(query: string, filters?: AnalysisFilter): Promise<AnalysisResponse<Analysis[]>> {
    const response = await apiClient.post<Analysis[]>('/api/Analysis/search', {
      query,
      filters,
    });
    return { success: true, data: response.data };
  },

  // Comparar análisis
  async compare(ids: number[]): Promise<AnalysisResponse<any>> {
    const response = await apiClient.post<any>('/api/Analysis/compare', { ids });
    return { success: true, data: response.data };
  },

  // Programar análisis
  async schedule(
    analysisData: CreateAnalysisRequest,
    scheduleTime: string,
  ): Promise<AnalysisResponse<Analysis>> {
    const response = await apiClient.post<Analysis>('/api/Analysis/schedule', {
      ...analysisData,
      scheduleTime,
    });
    return { success: true, data: response.data };
  },

  // Obtener análisis programados
  async getScheduled(userId?: number): Promise<AnalysisResponse<Analysis[]>> {
    const params = userId ? { userId } : {};
    const response = await apiClient.get<Analysis[]>('/api/Analysis/scheduled', { params });
    return { success: true, data: response.data };
  },

  // Reporte de análisis
  async generateReport(
    filters: AnalysisFilter,
    format: 'pdf' | 'excel' = 'pdf',
  ): Promise<AnalysisResponse<Blob>> {
    const response = await apiClient.post<Blob>('/api/Analysis/report', filters, {
      params: { format },
      responseType: 'blob',
    });
    return { success: true, data: response.data };
  },

  // Configuración de herramientas
  async getToolsConfig(): Promise<AnalysisResponse<any>> {
    const response = await apiClient.get<any>('/api/Analysis/tools-config');
    return { success: true, data: response.data };
  },

  async updateToolsConfig(config: any): Promise<AnalysisResponse<any>> {
    const response = await apiClient.put<any>('/api/Analysis/tools-config', config);
    return { success: true, data: response.data };
  },
};
