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
  // CRUD básico para consultas (llama directamente al microservicio)
  async getAll(): Promise<AnalysisResponse<Analysis[]>> {
    const response = await apiClient.get<Analysis[]>('/api/Analysis');
    return { success: true, data: response.data };
  },

  async getById(id: number): Promise<AnalysisResponse<Analysis>> {
    const response = await apiClient.get<Analysis>(`/api/Analysis/${id}`);
    return { success: true, data: response.data };
  },

  // Método para crear análisis (llama al middleware que internamente guarda en microservicio)
  async createAnalysis(data: {
    inputType: 'html' | 'url';
    value: string;
    tool: 'axe-core' | 'equal-access' | 'both';
    wcagVersion: string;
    wcagLevel: string;
    userId: number;
  }): Promise<AnalysisResponse<Analysis>> {
    const response = await apiClient.post<Analysis>('/api/analyze', data);
    return { success: true, data: response.data };
  },

  // Método directo para análisis rápido sin guardar (solo middleware)
  async analyzeContent(data: {
    inputType: 'html' | 'url';
    value: string;
    tool: 'axe-core' | 'equal-access' | 'both';
    wcagVersion: string;
    wcagLevel: string;
    userId: number;
  }): Promise<AnalysisResponse<{ results: unknown; summary: unknown }>> {
    const response = await apiClient.post<{ results: unknown; summary: unknown }>(
      '/api/analyze',
      data,
    );
    return { success: true, data: response.data };
  },

  // 🚨 NUEVO: Método para análisis anónimo sin persistencia
  async analyzeAnonymous(data: {
    inputType: 'html' | 'url';
    value: string;
    tool: 'axe-core' | 'equal-access' | 'both';
    wcagVersion: string;
    wcagLevel: string;
  }): Promise<
    AnalysisResponse<{
      results: unknown;
      summary: unknown;
      isAnonymous: true;
    }>
  > {
    const response = await apiClient.post<{
      results: unknown;
      summary: unknown;
      isAnonymous: true;
    }>('/api/analyze/anonymous', data);
    return { success: true, data: response.data };
  },

  // Mantener método create para compatibilidad con formato interno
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
    const response = await apiClient.get<Analysis[]>(`/api/Analysis/by-user`, {
      params: { userId },
    });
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
    const params: Record<string, number> = { limit };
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
  ): Promise<
    AnalysisResponse<{
      totalAnalyses: number;
      completedAnalyses: number;
      averageScore: number;
      topIssues: Array<{ issue: string; count: number }>;
    }>
  > {
    const params: Record<string, string | number> = {};
    if (dateFrom) params.dateFrom = dateFrom;
    if (dateTo) params.dateTo = dateTo;
    if (userId) params.userId = userId;

    const response = await apiClient.get<{
      totalAnalyses: number;
      completedAnalyses: number;
      averageScore: number;
      topIssues: Array<{ issue: string; count: number }>;
    }>('/api/Analysis/statistics', { params });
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
  async compare(ids: number[]): Promise<
    AnalysisResponse<{
      comparisons: Array<{
        id: number;
        title: string;
        score: number;
        issues: number;
        differences: Record<string, number>;
      }>;
      summary: {
        bestScore: number;
        worstScore: number;
        averageScore: number;
        commonIssues: string[];
      };
    }>
  > {
    const response = await apiClient.post<{
      comparisons: Array<{
        id: number;
        title: string;
        score: number;
        issues: number;
        differences: Record<string, number>;
      }>;
      summary: {
        bestScore: number;
        worstScore: number;
        averageScore: number;
        commonIssues: string[];
      };
    }>('/api/Analysis/compare', { ids });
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
  async getToolsConfig(): Promise<
    AnalysisResponse<{
      axe: {
        enabled: boolean;
        rules: Record<string, boolean>;
        tags: string[];
      };
      lighthouse: {
        enabled: boolean;
        categories: string[];
      };
      wcag: {
        level: string;
        version: string;
      };
    }>
  > {
    const response = await apiClient.get<{
      axe: {
        enabled: boolean;
        rules: Record<string, boolean>;
        tags: string[];
      };
      lighthouse: {
        enabled: boolean;
        categories: string[];
      };
      wcag: {
        level: string;
        version: string;
      };
    }>('/api/Analysis/tools-config');
    return { success: true, data: response.data };
  },

  async updateToolsConfig(config: {
    axe?: {
      enabled?: boolean;
      rules?: Record<string, boolean>;
      tags?: string[];
    };
    lighthouse?: {
      enabled?: boolean;
      categories?: string[];
    };
    wcag?: {
      level?: string;
      version?: string;
    };
  }): Promise<
    AnalysisResponse<{
      axe: {
        enabled: boolean;
        rules: Record<string, boolean>;
        tags: string[];
      };
      lighthouse: {
        enabled: boolean;
        categories: string[];
      };
      wcag: {
        level: string;
        version: string;
      };
    }>
  > {
    const response = await apiClient.put<{
      axe: {
        enabled: boolean;
        rules: Record<string, boolean>;
        tags: string[];
      };
      lighthouse: {
        enabled: boolean;
        categories: string[];
      };
      wcag: {
        level: string;
        version: string;
      };
    }>('/api/Analysis/tools-config', config);
    return { success: true, data: response.data };
  },
};
