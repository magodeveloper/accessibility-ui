import type { ReportFormat } from '../types/common.types';
import type {
  Report,
  CreateReportRequest,
  UpdateReportRequest,
  ReportResponse,
  ReportFilter,
  ReportStatistics,
  ReportDownloadRequest,
} from '../types/report.types';

import { apiClient } from './client';

export const reportsService = {
  // CRUD básico
  async getAll(): Promise<ReportResponse<Report[]>> {
    const response = await apiClient.get<Report[]>('/api/Report');
    return { success: true, data: response.data };
  },

  async getById(id: number): Promise<ReportResponse<Report>> {
    const response = await apiClient.get<Report>(`/api/Report/${id}`);
    return { success: true, data: response.data };
  },

  async create(data: CreateReportRequest): Promise<ReportResponse<Report>> {
    const response = await apiClient.post<Report>('/api/Report', data);
    return { success: true, data: response.data };
  },

  async update(id: number, data: UpdateReportRequest): Promise<ReportResponse<Report>> {
    const response = await apiClient.put<Report>(`/api/Report/${id}`, data);
    return { success: true, data: response.data };
  },

  async delete(id: number): Promise<void> {
    await apiClient.delete(`/api/Report/${id}`);
  },

  // Operaciones especializadas basadas en el backend
  async getByAnalysisId(analysisId: number): Promise<ReportResponse<Report[]>> {
    const response = await apiClient.get<Report[]>(`/api/Report/by-analysis/${analysisId}`);
    return { success: true, data: response.data };
  },

  async getByGenerationDate(date: string): Promise<ReportResponse<Report[]>> {
    const response = await apiClient.get<Report[]>(`/api/Report/by-date/${date}`);
    return { success: true, data: response.data };
  },

  async getByFormat(format: ReportFormat): Promise<ReportResponse<Report[]>> {
    const response = await apiClient.get<Report[]>(`/api/Report/by-format/${format}`);
    return { success: true, data: response.data };
  },

  // Operaciones con filtros
  async getWithFilters(filter: ReportFilter): Promise<ReportResponse<Report[]>> {
    const response = await apiClient.post<Report[]>('/api/Report/filter', filter);
    return { success: true, data: response.data };
  },

  // Reportes recientes
  async getRecent(limit = 10, analysisId?: number): Promise<ReportResponse<Report[]>> {
    const params: Record<string, number> = { limit };
    if (analysisId) params.analysisId = analysisId;

    const response = await apiClient.get<Report[]>('/api/Report/recent', { params });
    return { success: true, data: response.data };
  },

  // Descarga de reportes
  async downloadReport(request: ReportDownloadRequest): Promise<ReportResponse<Blob>> {
    const params: Record<string, string | boolean | number> = { id: request.id };
    if (request.format) params.format = request.format;
    if (request.includeMetadata) params.includeMetadata = request.includeMetadata;

    const response = await apiClient.get<Blob>(`/api/Report/${request.id}/download`, {
      params,
      responseType: 'blob',
    });
    return { success: true, data: response.data };
  },

  // Generación de reportes
  async generateReport(
    analysisId: number,
    format: ReportFormat,
    options?: { includeGraphics?: boolean; includeRecommendations?: boolean },
  ): Promise<ReportResponse<Report>> {
    const response = await apiClient.post<Report>('/api/Report/generate', {
      analysisId,
      format,
      ...options,
    });
    return { success: true, data: response.data };
  },

  // Operaciones batch
  async createBatch(reports: CreateReportRequest[]): Promise<ReportResponse<Report[]>> {
    const response = await apiClient.post<Report[]>('/api/Report/batch', { reports });
    return { success: true, data: response.data };
  },

  async deleteBatch(ids: number[]): Promise<void> {
    await apiClient.delete('/api/Report/batch', { data: { ids } });
  },

  async deleteAll(): Promise<void> {
    await apiClient.delete('/api/Report/all');
  },

  // Estadísticas de reportes
  async getStatistics(
    dateFrom?: string,
    dateTo?: string,
    analysisId?: number,
  ): Promise<ReportResponse<ReportStatistics>> {
    const params: Record<string, string | number> = {};
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;
    if (analysisId) params.analysisId = analysisId;

    const response = await apiClient.get<ReportStatistics>('/api/Report/statistics', { params });
    return { success: true, data: response.data };
  },

  // Validación y verificación
  async validateReport(id: number): Promise<ReportResponse<{ valid: boolean; message?: string }>> {
    const response = await apiClient.post<{ valid: boolean; message?: string }>(
      `/api/Report/${id}/validate`,
    );
    return { success: true, data: response.data };
  },

  async checkFileExists(
    id: number,
  ): Promise<ReportResponse<{ exists: boolean; filePath?: string }>> {
    const response = await apiClient.get<{ exists: boolean; filePath?: string }>(
      `/api/Report/${id}/check-file`,
    );
    return { success: true, data: response.data };
  },

  // Conversión entre formatos
  async convertFormat(id: number, targetFormat: ReportFormat): Promise<ReportResponse<Report>> {
    const response = await apiClient.post<Report>(`/api/Report/${id}/convert`, {
      targetFormat,
    });
    return { success: true, data: response.data };
  },

  // Compartir reportes
  async shareReport(
    id: number,
    options: { email?: string; expirationDays?: number; allowDownload?: boolean },
  ): Promise<ReportResponse<{ shareUrl: string; expiresAt: string }>> {
    const response = await apiClient.post<{ shareUrl: string; expiresAt: string }>(
      `/api/Report/${id}/share`,
      options,
    );
    return { success: true, data: response.data };
  },

  // Plantillas de reportes
  async getTemplates(): Promise<
    ReportResponse<Array<{ id: string; name: string; format: ReportFormat }>>
  > {
    const response =
      await apiClient.get<Array<{ id: string; name: string; format: ReportFormat }>>(
        '/api/Report/templates',
      );
    return { success: true, data: response.data };
  },

  async generateFromTemplate(
    templateId: string,
    analysisId: number,
    customization?: Record<string, unknown>,
  ): Promise<ReportResponse<Report>> {
    const response = await apiClient.post<Report>('/api/Report/generate-from-template', {
      templateId,
      analysisId,
      customization,
    });
    return { success: true, data: response.data };
  },

  // Limpieza y mantenimiento
  async cleanupOldReports(daysOld = 90): Promise<ReportResponse<{ deletedCount: number }>> {
    const response = await apiClient.delete<{ deletedCount: number }>('/api/Report/cleanup', {
      params: { daysOld },
    });
    return { success: true, data: response.data };
  },

  async optimizeStorage(): Promise<ReportResponse<{ optimizedCount: number; savedBytes: number }>> {
    const response = await apiClient.post<{ optimizedCount: number; savedBytes: number }>(
      '/api/Report/optimize-storage',
    );
    return { success: true, data: response.data };
  },

  // Exportación masiva
  async exportReports(
    filter: ReportFilter,
    exportFormat: 'zip' | 'tar' = 'zip',
  ): Promise<ReportResponse<Blob>> {
    const response = await apiClient.post<Blob>(
      '/api/Report/export-bulk',
      { filter, exportFormat },
      { responseType: 'blob' },
    );
    return { success: true, data: response.data };
  },
};
