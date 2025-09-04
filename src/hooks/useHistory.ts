import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { historyService } from '../api/historyService';
import { useHistoryStore } from '../store/historyStore';
import type {
  CreateHistoryRequest,
  UpdateHistoryRequest,
  HistoryFilter,
} from '../types/history.types';

export interface UseHistoryOptions {
  autoRefresh?: boolean;
  refreshInterval?: number;
  staleTime?: number;
}

const DEFAULT_OPTIONS: UseHistoryOptions = {
  autoRefresh: false,
  refreshInterval: 30000, // 30 segundos
  staleTime: 30000, // 30 segundos
};

export const useHistory = (options: UseHistoryOptions = {}) => {
  const queryClient = useQueryClient();
  const { history, setHistory } = useHistoryStore();

  const mergedOptions = useMemo(() => ({ ...DEFAULT_OPTIONS, ...options }), [options]);

  // ===============================
  // QUERIES
  // ===============================

  // Query para obtener todos los registros de historial
  const allHistoryQuery = useQuery({
    queryKey: ['history', 'all'],
    queryFn: () => historyService.getAll(),
    select: data => data.data || [],
    staleTime: mergedOptions.staleTime,
    refetchInterval: mergedOptions.autoRefresh ? mergedOptions.refreshInterval : false,
  });

  // Query para historial reciente
  const recentHistoryQuery = useQuery({
    queryKey: ['history', 'recent'],
    queryFn: () => historyService.getRecent(10),
    select: data => data.data || [],
    staleTime: mergedOptions.staleTime,
    refetchInterval: mergedOptions.autoRefresh ? mergedOptions.refreshInterval : false,
  });

  // Query para estadísticas del historial
  const historyStatsQuery = useQuery({
    queryKey: ['history', 'statistics'],
    queryFn: () => historyService.getStatistics(),
    select: data => data.data,
    staleTime: mergedOptions.staleTime,
  });

  // ===============================
  // MUTATIONS
  // ===============================

  // Mutation para crear historial
  const createHistoryMutation = useMutation({
    mutationFn: (data: CreateHistoryRequest) => historyService.create(data),
    onSuccess: () => {
      // Invalidar queries relacionadas
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
  });

  // Mutation para actualizar historial
  const updateHistoryMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateHistoryRequest }) =>
      historyService.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
  });

  // Mutation para eliminar historial
  const deleteHistoryMutation = useMutation({
    mutationFn: (id: number) => historyService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
  });

  // Mutation para crear historial en lote
  const createBatchHistoryMutation = useMutation({
    mutationFn: (histories: CreateHistoryRequest[]) => historyService.createBatch(histories),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
  });

  // Mutation para eliminar historial en lote
  const deleteBatchHistoryMutation = useMutation({
    mutationFn: (ids: number[]) => historyService.deleteBatch(ids),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
  });

  // Mutation para eliminar el historial completo
  const deleteAllHistoryMutation = useMutation({
    mutationFn: () => historyService.deleteAll(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
      setHistory([]);
    },
  });

  // Mutation para limpiar registros antiguos
  const cleanupOldRecordsMutation = useMutation({
    mutationFn: (daysOld: number) => historyService.cleanupOldRecords(daysOld),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['history'] });
    },
  });

  // ===============================
  // FUNCIONES DE UTILIDAD
  // ===============================

  const refreshHistory = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['history'] });
  }, [queryClient]);

  const prefetchHistoryByUserId = useCallback(
    async (userId: number) => {
      await queryClient.prefetchQuery({
        queryKey: ['history', 'user', userId],
        queryFn: () => historyService.getByUserId(userId),
        staleTime: mergedOptions.staleTime,
      });
    },
    [queryClient, mergedOptions.staleTime],
  );

  const exportHistory = useCallback(
    async (format: 'json' | 'csv' | 'xlsx' = 'json', filter?: HistoryFilter) => {
      try {
        const response = await historyService.exportHistory(format, filter);
        if (response.data) {
          // Crear URL del blob y descargar
          const url = window.URL.createObjectURL(response.data);
          const link = document.createElement('a');
          link.href = url;
          link.download = `history-export.${format}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        }
        return response;
      } catch (error) {
        console.error('Error exporting history:', error);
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
    history: allHistoryQuery.data || history,
    recentHistory: recentHistoryQuery.data || [],
    historyStats: historyStatsQuery.data,

    // Queries
    allHistoryQuery,
    recentHistoryQuery,
    historyStatsQuery,

    // Mutations
    createHistory: createHistoryMutation.mutateAsync,
    updateHistory: updateHistoryMutation.mutateAsync,
    deleteHistory: deleteHistoryMutation.mutateAsync,
    createBatchHistory: createBatchHistoryMutation.mutateAsync,
    deleteBatchHistory: deleteBatchHistoryMutation.mutateAsync,
    deleteAllHistory: deleteAllHistoryMutation.mutateAsync,
    cleanupOldRecords: cleanupOldRecordsMutation.mutateAsync,

    // Loading states
    isLoading:
      allHistoryQuery.isLoading ||
      createHistoryMutation.isPending ||
      updateHistoryMutation.isPending ||
      deleteHistoryMutation.isPending,
    isCreating: createHistoryMutation.isPending,
    isUpdating: updateHistoryMutation.isPending,
    isDeleting: deleteHistoryMutation.isPending,

    // Error states
    error:
      allHistoryQuery.error ||
      createHistoryMutation.error ||
      updateHistoryMutation.error ||
      deleteHistoryMutation.error,

    // Utility functions
    refreshHistory,
    prefetchHistoryByUserId,
    exportHistory,
  };
};

// Hook específico para historial por usuario
export const useHistoryByUserId = (userId: number, options?: UseHistoryOptions) => {
  const mergedOptions = useMemo(() => ({ ...DEFAULT_OPTIONS, ...options }), [options]);

  return useQuery({
    queryKey: ['history', 'user', userId],
    queryFn: () => historyService.getByUserId(userId),
    enabled: !!userId,
    select: data => data.data || [],
    staleTime: mergedOptions.staleTime,
  });
};

// Hook específico para historial por análisis
export const useHistoryByAnalysisId = (analysisId: number, options?: UseHistoryOptions) => {
  const mergedOptions = useMemo(() => ({ ...DEFAULT_OPTIONS, ...options }), [options]);

  return useQuery({
    queryKey: ['history', 'analysis', analysisId],
    queryFn: () => historyService.getByAnalysisId(analysisId),
    enabled: !!analysisId,
    select: data => data.data || [],
    staleTime: mergedOptions.staleTime,
  });
};

// Hook para historial con filtros
export const useHistoryWithFilters = (filter: HistoryFilter, options?: UseHistoryOptions) => {
  const mergedOptions = useMemo(() => ({ ...DEFAULT_OPTIONS, ...options }), [options]);

  return useQuery({
    queryKey: ['history', 'filtered', filter],
    queryFn: () => historyService.getWithFilters(filter),
    enabled: !!Object.keys(filter).length,
    select: data => data.data || [],
    staleTime: mergedOptions.staleTime,
  });
};
