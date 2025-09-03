import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useCallback } from 'react';

import { analysisService } from '@/api/analysisService';
import { useNotificationContext } from '@/contexts/NotificationContext';
import { useAnalysisStore } from '@/store/analysisStore';
import type {
  Analysis,
  CreateAnalysisDTO,
  UpdateAnalysisDTO,
  DeleteAnalysisDTO,
} from '@/types/analysis.types';

/**
 * Hook personalizado para gestión completa de análisis de accesibilidad
 * Proporciona funcionalidades CRUD, cache, estado global y notificaciones
 * Integrado con TanStack Query para optimización de rendimiento
 */
export function useAnalysis() {
  const {
    analyses,
    selectedAnalysis,
    setAnalyses,
    setSelectedAnalysis,
    addAnalysis,
    updateAnalysis: updateAnalysisInStore,
    deleteAnalysis: deleteAnalysisFromStore,
  } = useAnalysisStore();

  const queryClient = useQueryClient();
  const { showSuccess, showError } = useNotificationContext();

  // Query para obtener todos los análisis
  const {
    data: allAnalyses,
    isLoading: isLoadingAnalyses,
    isError: isErrorAnalyses,
    error: analysesError,
    refetch: refetchAnalyses,
  } = useQuery<Analysis[]>({
    queryKey: ['analysis'],
    queryFn: () => analysisService.getAll(),
    staleTime: 1000 * 60 * 10, // 10 minutos
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });

  // Sincronizar datos con el store cuando cambian
  useEffect(() => {
    if (allAnalyses) {
      setAnalyses(allAnalyses);
    }
  }, [allAnalyses, setAnalyses]);

  // Mostrar error si hay problemas cargando análisis
  useEffect(() => {
    if (isErrorAnalyses && analysesError) {
      showError(
        'Error al cargar análisis',
        'No se pudieron cargar los análisis. Verifica tu conexión.',
      );
    }
  }, [isErrorAnalyses, analysesError, showError]);

  /**
   * Buscar análisis por ID con manejo optimizado de cache
   */
  const findById = useCallback(
    async (id: number): Promise<Analysis | undefined> => {
      try {
        const result = await analysisService.getById(id);
        if (result) {
          setSelectedAnalysis(result);
          return result;
        }
        return undefined;
      } catch (error) {
        console.error('Error finding analysis by ID:', error);
        showError('Error', `No se pudo cargar el análisis con ID ${id}`);
        return undefined;
      }
    },
    [setSelectedAnalysis, showError],
  );

  /**
   * Obtener análisis con cache inteligente
   */
  const getCachedAnalysis = useCallback(
    (id: number): Analysis | undefined => {
      return analyses.find(analysis => analysis.id === id);
    },
    [analyses],
  );

  /**
   * Buscar análisis por ID con cache inteligente
   */
  const getAnalysisById = useCallback(
    async (id: number): Promise<Analysis | undefined> => {
      // Primero intentar obtener del cache local
      const cached = getCachedAnalysis(id);
      if (cached) return cached;

      // Si no está en cache, buscar remotamente
      return await findById(id);
    },
    [getCachedAnalysis, findById],
  );

  // Mutación para crear análisis
  const createMutation = useMutation({
    mutationFn: async (data: CreateAnalysisDTO) => {
      const result = await analysisService.create(data);
      return result;
    },
    onSuccess: created => {
      if (created) {
        addAnalysis(created);
        showSuccess('Análisis creado', 'El análisis se ha creado exitosamente');
      }
      queryClient.invalidateQueries({ queryKey: ['analysis'] });
    },
    onError: error => {
      console.error('Error creating analysis:', error);
      showError('Error al crear análisis', 'No se pudo crear el análisis. Inténtalo de nuevo.');
    },
  });

  // Mutación para actualizar análisis
  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateAnalysisDTO }) => {
      const result = await analysisService.update(id, data);
      return result;
    },
    onSuccess: updated => {
      if (updated) {
        const cleanData: UpdateAnalysisDTO = mapToUpdateDTO(updated);
        updateAnalysisInStore(updated.id, cleanData);
        showSuccess('Análisis actualizado', 'Los cambios se han guardado correctamente');
      }
      queryClient.invalidateQueries({ queryKey: ['analysis'] });
    },
    onError: error => {
      console.error('Error updating analysis:', error);
      showError('Error al actualizar', 'No se pudieron guardar los cambios. Inténtalo de nuevo.');
    },
  });

  // Mutación para eliminar análisis
  const deleteMutation = useMutation({
    mutationFn: async (payload: number | DeleteAnalysisDTO) => {
      const id = typeof payload === 'number' ? payload : payload.id;
      await analysisService.delete(id);
      return id;
    },
    onSuccess: deletedId => {
      deleteAnalysisFromStore(deletedId);
      showSuccess('Análisis eliminado', 'El análisis se ha eliminado correctamente');
      queryClient.invalidateQueries({ queryKey: ['analysis'] });
    },
    onError: error => {
      console.error('Error deleting analysis:', error);
      showError('Error al eliminar', 'No se pudo eliminar el análisis. Inténtalo de nuevo.');
    },
  });

  /**
   * Filtrar análisis por estado
   */
  const getAnalysesByStatus = useCallback(
    (status: string): Analysis[] => {
      return analyses.filter(analysis => analysis.status === status);
    },
    [analyses],
  );

  /**
   * Obtener estadísticas de análisis
   */
  const getAnalysisStats = useCallback(() => {
    const total = analyses.length;
    const byStatus = analyses.reduce(
      (acc, analysis) => {
        acc[analysis.status] = (acc[analysis.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    const completed = byStatus.completed || 0;
    const failed = byStatus.failed || 0;
    const pending = byStatus.pending || 0;
    const running = byStatus.running || 0;

    return {
      total,
      completed,
      failed,
      pending,
      running,
      byStatus,
      completionRate: total > 0 ? ((completed / total) * 100).toFixed(1) : '0',
    };
  }, [analyses]);

  return {
    // Estado
    analyses,
    selectedAnalysis,
    isLoadingAnalyses,
    isErrorAnalyses,

    // Funciones de consulta
    refetchAnalyses,
    findById,
    getAnalysisById,
    getCachedAnalysis,
    getAnalysesByStatus,

    // Estadísticas
    getAnalysisStats,

    // Mutaciones
    createAnalysis: createMutation.mutateAsync,
    updateAnalysis: updateMutation.mutateAsync,
    deleteAnalysis: deleteMutation.mutateAsync,

    // Estados de mutaciones
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,

    // Errores de mutaciones
    createError: createMutation.error,
    updateError: updateMutation.error,
    deleteError: deleteMutation.error,
  };
}

/**
 * Mapear objeto Analysis completo a DTO de actualización
 */
function mapToUpdateDTO(data: Analysis): UpdateAnalysisDTO {
  return {
    status: data.status,
    summary_result: data.summary_result ?? undefined,
    error_message: data.error_message ?? undefined,
    result_json: data.result_json ?? undefined,
    duration_ms: data.duration_ms ?? undefined,
    tool_used: data.tool_used,
    wcag_version: data.wcag_version,
    wcag_level: data.wcag_level,
  };
}
