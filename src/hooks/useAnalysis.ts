import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { AnalysisService } from '../services/analysisService';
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
    queryFn: () => AnalysisService.getAllAnalyses(params),
    staleTime: 5 * 60 * 1000,
  });
};

export const useAnalysis = (id: number, enabled = true) => {
  return useQuery({
    queryKey: analysisKeys.detail(id.toString()),
    queryFn: () => AnalysisService.getAnalysis(id.toString()),
    enabled: enabled && !!id,
    staleTime: 5 * 60 * 1000,
  });
};

export const useAnalysisMetrics = (userId?: string) => {
  return useQuery({
    queryKey: userId ? analysisKeys.userMetrics(userId) : analysisKeys.metrics(),
    queryFn: () => AnalysisService.getAnalysisMetrics(userId),
    staleTime: 10 * 60 * 1000,
  });
};

// Mutations
export const useCreateAnalysis = () => {
  const queryClient = useQueryClient();
  const { addAnalysis, setLoading, setError } = useAnalysisStore();

  return useMutation({
    mutationFn: (data: CreateAnalysisRequest) => AnalysisService.createAnalysis(data),
    onMutate: () => {
      setLoading(true);
      setError(null);
    },
    onSuccess: analysis => {
      addAnalysis(analysis);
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
      AnalysisService.updateAnalysis(id.toString(), data),
    onMutate: () => {
      setLoading(true);
      setError(null);
    },
    onSuccess: (analysis, { id }) => {
      updateAnalysis(id, analysis);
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
    mutationFn: (id: number) => AnalysisService.deleteAnalysis(id.toString()),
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
