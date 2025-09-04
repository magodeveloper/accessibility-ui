import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { reportsService } from '../api/reportsService';
import { useReportsStore } from '../store/reportsStore';
import type { ReportFormat } from '../types/common.types';
import type {
  CreateReportRequest,
  UpdateReportRequest,
  ReportFilter,
  ReportDownloadRequest,
} from '../types/report.types';

export interface UseReportsOptions {
  autoRefresh?: boolean;
  refreshInterval?: number;
  staleTime?: number;
}

const DEFAULT_OPTIONS: UseReportsOptions = {
  autoRefresh: false,
  refreshInterval: 60000, // 1 minuto
  staleTime: 60000, // 1 minuto
};

export const useReports = (options: UseReportsOptions = {}) => {
  const queryClient = useQueryClient();
  const { reports, setReports } = useReportsStore();

  const mergedOptions = useMemo(() => ({ ...DEFAULT_OPTIONS, ...options }), [options]);

  // ===============================
  // QUERIES
  // ===============================

  // Query para obtener todos los reportes
  const allReportsQuery = useQuery({
    queryKey: ['reports', 'all'],
    queryFn: () => reportsService.getAll(),
    select: data => data.data || [],
    staleTime: mergedOptions.staleTime,
    refetchInterval: mergedOptions.autoRefresh ? mergedOptions.refreshInterval : false,
  });

  // Query para reportes recientes
  const recentReportsQuery = useQuery({
    queryKey: ['reports', 'recent'],
    queryFn: () => reportsService.getRecent(10),
    select: data => data.data || [],
    staleTime: mergedOptions.staleTime,
    refetchInterval: mergedOptions.autoRefresh ? mergedOptions.refreshInterval : false,
  });

  // Query para estadísticas de reportes
  const reportsStatsQuery = useQuery({
    queryKey: ['reports', 'statistics'],
    queryFn: () => reportsService.getStatistics(),
    select: data => data.data,
    staleTime: mergedOptions.staleTime,
  });

  // Query para plantillas de reportes
  const templatesQuery = useQuery({
    queryKey: ['reports', 'templates'],
    queryFn: () => reportsService.getTemplates(),
    select: data => data.data || [],
    staleTime: 5 * 60 * 1000, // 5 minutos - las plantillas cambian poco
  });

  // ===============================
  // MUTATIONS
  // ===============================

  // Mutation para crear reporte
  const createReportMutation = useMutation({
    mutationFn: (data: CreateReportRequest) => reportsService.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });

  // Mutation para actualizar reporte
  const updateReportMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateReportRequest }) =>
      reportsService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });

  // Mutation para eliminar reporte
  const deleteReportMutation = useMutation({
    mutationFn: (id: number) => reportsService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });

  // Mutation para generar reporte
  const generateReportMutation = useMutation({
    mutationFn: ({
      analysisId,
      format,
      options,
    }: {
      analysisId: number;
      format: ReportFormat;
      options?: { includeGraphics?: boolean; includeRecommendations?: boolean };
    }) => reportsService.generateReport(analysisId, format, options),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });

  // Mutation para crear reportes en lote
  const createBatchReportsMutation = useMutation({
    mutationFn: (reports: CreateReportRequest[]) => reportsService.createBatch(reports),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });

  // Mutation para eliminar reportes en lote
  const deleteBatchReportsMutation = useMutation({
    mutationFn: (ids: number[]) => reportsService.deleteBatch(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });

  // Mutation para eliminar todos los reportes
  const deleteAllReportsMutation = useMutation({
    mutationFn: () => reportsService.deleteAll(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
      setReports([]);
    },
  });

  // Mutation para convertir formato
  const convertFormatMutation = useMutation({
    mutationFn: ({ id, targetFormat }: { id: number; targetFormat: ReportFormat }) =>
      reportsService.convertFormat(id, targetFormat),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });

  // Mutation para generar desde plantilla
  const generateFromTemplateMutation = useMutation({
    mutationFn: ({
      templateId,
      analysisId,
      customization,
    }: {
      templateId: string;
      analysisId: number;
      customization?: Record<string, unknown>;
    }) => reportsService.generateFromTemplate(templateId, analysisId, customization),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });

  // Mutation para limpiar reportes antiguos
  const cleanupOldReportsMutation = useMutation({
    mutationFn: (daysOld: number) => reportsService.cleanupOldReports(daysOld),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reports'] });
    },
  });

  // ===============================
  // FUNCIONES DE UTILIDAD
  // ===============================

  const refreshReports = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['reports'] });
  }, [queryClient]);

  const prefetchReportsByAnalysisId = useCallback(
    async (analysisId: number) => {
      await queryClient.prefetchQuery({
        queryKey: ['reports', 'analysis', analysisId],
        queryFn: () => reportsService.getByAnalysisId(analysisId),
        staleTime: mergedOptions.staleTime,
      });
    },
    [queryClient, mergedOptions.staleTime],
  );

  const downloadReport = useCallback(async (request: ReportDownloadRequest) => {
    try {
      const response = await reportsService.downloadReport(request);
      if (response.data) {
        // Crear URL del blob y descargar
        const url = window.URL.createObjectURL(response.data);
        const link = document.createElement('a');
        link.href = url;
        link.download = `report-${request.id}.${request.format || 'pdf'}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }
      return response;
    } catch (error) {
      console.error('Error downloading report:', error);
      throw error;
    }
  }, []);

  const shareReport = useCallback(
    async (
      id: number,
      options: { email?: string; expirationDays?: number; allowDownload?: boolean },
    ) => {
      try {
        const response = await reportsService.shareReport(id, options);
        return response;
      } catch (error) {
        console.error('Error sharing report:', error);
        throw error;
      }
    },
    [],
  );

  const exportReports = useCallback(
    async (filter: ReportFilter, exportFormat: 'zip' | 'tar' = 'zip') => {
      try {
        const response = await reportsService.exportReports(filter, exportFormat);
        if (response.data) {
          // Crear URL del blob y descargar
          const url = window.URL.createObjectURL(response.data);
          const link = document.createElement('a');
          link.href = url;
          link.download = `reports-export.${exportFormat}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        }
        return response;
      } catch (error) {
        console.error('Error exporting reports:', error);
        throw error;
      }
    },
    [],
  );

  // ===============================
  // RETURN
  // ===============================

  return {
    // Data
    reports: allReportsQuery.data || reports,
    recentReports: recentReportsQuery.data || [],
    reportsStats: reportsStatsQuery.data,
    templates: templatesQuery.data || [],

    // Queries
    allReportsQuery,
    recentReportsQuery,
    reportsStatsQuery,
    templatesQuery,

    // Mutations
    createReport: createReportMutation.mutateAsync,
    updateReport: updateReportMutation.mutateAsync,
    deleteReport: deleteReportMutation.mutateAsync,
    generateReport: generateReportMutation.mutateAsync,
    createBatchReports: createBatchReportsMutation.mutateAsync,
    deleteBatchReports: deleteBatchReportsMutation.mutateAsync,
    deleteAllReports: deleteAllReportsMutation.mutateAsync,
    convertFormat: convertFormatMutation.mutateAsync,
    generateFromTemplate: generateFromTemplateMutation.mutateAsync,
    cleanupOldReports: cleanupOldReportsMutation.mutateAsync,

    // Loading states
    isLoading:
      allReportsQuery.isLoading ||
      createReportMutation.isPending ||
      updateReportMutation.isPending ||
      deleteReportMutation.isPending,
    isCreating: createReportMutation.isPending,
    isUpdating: updateReportMutation.isPending,
    isDeleting: deleteReportMutation.isPending,
    isGenerating: generateReportMutation.isPending,

    // Error states
    error:
      allReportsQuery.error ||
      createReportMutation.error ||
      updateReportMutation.error ||
      deleteReportMutation.error,

    // Utility functions
    refreshReports,
    prefetchReportsByAnalysisId,
    downloadReport,
    shareReport,
    exportReports,
  };
};

// Hook específico para reportes por análisis
export const useReportsByAnalysisId = (analysisId: number, options?: UseReportsOptions) => {
  const mergedOptions = useMemo(() => ({ ...DEFAULT_OPTIONS, ...options }), [options]);

  return useQuery({
    queryKey: ['reports', 'analysis', analysisId],
    queryFn: () => reportsService.getByAnalysisId(analysisId),
    enabled: !!analysisId,
    select: data => data.data || [],
    staleTime: mergedOptions.staleTime,
  });
};

// Hook específico para reportes por formato
export const useReportsByFormat = (format: ReportFormat, options?: UseReportsOptions) => {
  const mergedOptions = useMemo(() => ({ ...DEFAULT_OPTIONS, ...options }), [options]);

  return useQuery({
    queryKey: ['reports', 'format', format],
    queryFn: () => reportsService.getByFormat(format),
    enabled: !!format,
    select: data => data.data || [],
    staleTime: mergedOptions.staleTime,
  });
};

// Hook para reportes con filtros
export const useReportsWithFilters = (filter: ReportFilter, options?: UseReportsOptions) => {
  const mergedOptions = useMemo(() => ({ ...DEFAULT_OPTIONS, ...options }), [options]);

  return useQuery({
    queryKey: ['reports', 'filtered', filter],
    queryFn: () => reportsService.getWithFilters(filter),
    enabled: !!Object.keys(filter).length,
    select: data => data.data || [],
    staleTime: mergedOptions.staleTime,
  });
};
