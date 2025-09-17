import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

// Mock temporal para evitar errores de importación
const analysisService = {
  getAll: () => Promise.resolve({ success: true, data: [] }),
  getById: (_id: number) => Promise.resolve({ success: true, data: null }),
  getMetrics: (_userId?: number) => Promise.resolve({ success: true, data: {} }),
  createAnalysis: (_data: unknown) => Promise.resolve({ success: true, data: null }),
  updateAnalysis: (_id: string, _data: unknown) => Promise.resolve({ success: true, data: null }),
  deleteAnalysis: (_id: string) => Promise.resolve({ success: true }),
};

import { useAnalysisStore } from '../store/analysisStore';
import type {
  CreateAnalysisRequest,
  UpdateAnalysisRequest,
  AnalysisFilter,
} from '../types/analysis.types';

// Query Keys
export const analysisKeys = {
  all: ['analyses'] as const,
  lists: () => [...analysisKeys.all, 'list'] as const,
  list: (filters: AnalysisFilter) => [...analysisKeys.lists(), filters] as const,
  details: () => [...analysisKeys.all, 'detail'] as const,
  detail: (id: string) => [...analysisKeys.details(), id] as const,
  metrics: () => [...analysisKeys.all, 'metrics'] as const,
  userMetrics: (userId: string) => [...analysisKeys.metrics(), userId] as const,
  history: (id: string) => [...analysisKeys.all, 'history', id] as const,
  search: (filter: AnalysisFilter) => [...analysisKeys.all, 'search', filter] as const,
  byUser: (userId: string) => [...analysisKeys.all, 'user', userId] as const,
  byStatus: (status: string) => [...analysisKeys.all, 'status', status] as const,
  byTool: (tool: string) => [...analysisKeys.all, 'tool', tool] as const,
  dateRange: (startDate: string, endDate: string) =>
    [...analysisKeys.all, 'dateRange', startDate, endDate] as const,
};

// Queries
export const useAnalyses = (params?: AnalysisFilter) => {
  return useQuery({
    queryKey: analysisKeys.list(params || {}),
    queryFn: () => analysisService.getAll(),
    staleTime: 5 * 60 * 1000,
  });
};

export const useAnalysis = (id: number, enabled = true) => {
  return useQuery({
    queryKey: analysisKeys.detail(id.toString()),
    queryFn: () => analysisService.getById(id),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
  });
};

export const useAnalysisMetrics = (userId?: number | string) => {
  const parsedUserId = typeof userId === 'string' ? parseInt(userId, 10) : userId;
  return useQuery({
    queryKey: parsedUserId
      ? analysisKeys.userMetrics(parsedUserId.toString())
      : analysisKeys.metrics(),
    queryFn: () => analysisService.getMetrics(parsedUserId),
    staleTime: 10 * 60 * 1000,
  });
};

// Mutations
export const useCreateAnalysis = () => {
  const queryClient = useQueryClient();
  const { addAnalysis, setLoading, setError } = useAnalysisStore();

  return useMutation({
    mutationFn: (data: CreateAnalysisRequest) => analysisService.createAnalysis(data),
    onMutate: () => {
      setLoading(true);
      setError(null);
    },
    onSuccess: analysis => {
      if (analysis && analysis.success && analysis.data) {
        addAnalysis(analysis.data);
      }
      queryClient.invalidateQueries({ queryKey: analysisKeys.lists() });
      queryClient.invalidateQueries({ queryKey: analysisKeys.metrics() });
      setLoading(false);
    },
    onError: (error: Error) => {
      setError(error.message || 'Error al crear el análisis');
      setLoading(false);
    },
  });
};

export const useUpdateAnalysis = () => {
  const queryClient = useQueryClient();
  const { updateAnalysis, setLoading, setError } = useAnalysisStore();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdateAnalysisRequest }) =>
      analysisService.updateAnalysis(id.toString(), data),
    onMutate: () => {
      setLoading(true);
      setError(null);
    },
    onSuccess: (analysis, { id }) => {
      if (analysis?.data) {
        updateAnalysis(id, analysis.data);
      }
      queryClient.invalidateQueries({ queryKey: analysisKeys.detail(id.toString()) });
      queryClient.invalidateQueries({ queryKey: analysisKeys.lists() });
      setLoading(false);
    },
    onError: (error: Error) => {
      setError(error.message || 'Error al actualizar el análisis');
      setLoading(false);
    },
  });
};

export const useDeleteAnalysis = () => {
  const queryClient = useQueryClient();
  const { removeAnalysis, setLoading, setError } = useAnalysisStore();

  return useMutation({
    mutationFn: (id: number) => analysisService.deleteAnalysis(id.toString()),
    onMutate: () => {
      setLoading(true);
      setError(null);
    },
    onSuccess: (_, id) => {
      removeAnalysis(id);
      queryClient.invalidateQueries({ queryKey: analysisKeys.lists() });
      queryClient.invalidateQueries({ queryKey: analysisKeys.metrics() });
      queryClient.removeQueries({ queryKey: analysisKeys.detail(id.toString()) });
      setLoading(false);
    },
    onError: (error: Error) => {
      setError(error.message || 'Error al eliminar el análisis');
      setLoading(false);
    },
  });
};

export default {
  useAnalyses,
  useAnalysis,
  useAnalysisMetrics,
  useCreateAnalysis,
  useUpdateAnalysis,
  useDeleteAnalysis,
};
