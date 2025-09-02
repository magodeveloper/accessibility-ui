import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';

import { analysisService } from '@/api/analysisService';
import { useAnalysisStore } from '@/store/analysisStore';
import type {
  Analysis,
  CreateAnalysisDTO,
  UpdateAnalysisDTO,
  DeleteAnalysisDTO,
} from '@/types/analysis.types';

export function useAnalysis() {
  const {
    analyses,
    selectedAnalysis,
    setAnalyses,
    setSelectedAnalysis,
    addAnalysis,
    updateAnalysis,
    deleteAnalysis,
  } = useAnalysisStore();

  const queryClient = useQueryClient();

  const {
    data: allAnalyses,
    isLoading: isLoadingAnalyses,
    isError: isErrorAnalyses,
    refetch: refetchAnalyses,
  } = useQuery<Analysis[]>({
    queryKey: ['analysis'],
    queryFn: () => analysisService.getAll(),
    staleTime: 1000 * 60 * 10,
  });

  useEffect(() => {
    if (allAnalyses) {
      setAnalyses(allAnalyses);
    }
  }, [allAnalyses, setAnalyses]);

  const findById = async (id: number): Promise<Analysis | undefined> => {
    const result = await analysisService.getById(id);
    if (result) setSelectedAnalysis(result);
    return result;
  };

  const createMutation = useMutation({
    mutationFn: async (data: CreateAnalysisDTO) => {
      return await analysisService.create(data);
    },
    onSuccess: created => {
      if (created) {
        addAnalysis(created as CreateAnalysisDTO);
      }
      queryClient.invalidateQueries({ queryKey: ['analysis'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: UpdateAnalysisDTO }) => {
      return await analysisService.update(id, data);
    },
    onSuccess: updated => {
      if (updated) {
        const cleanData: UpdateAnalysisDTO = mapToUpdateDTO(updated);
        updateAnalysis(updated.id, cleanData);
      }
      queryClient.invalidateQueries({ queryKey: ['analysis'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (payload: number | DeleteAnalysisDTO) => {
      const id = typeof payload === 'number' ? payload : payload.id;
      await analysisService.delete(id);
      return id;
    },
    onSuccess: deletedId => {
      deleteAnalysis(deletedId);
      queryClient.invalidateQueries({ queryKey: ['analysis'] });
    },
  });

  return {
    analyses,
    selectedAnalysis,
    isLoadingAnalyses,
    isErrorAnalyses,
    refetchAnalyses,
    findById,
    createAnalysis: createMutation.mutateAsync,
    updateAnalysis: updateMutation.mutateAsync,
    deleteAnalysis: deleteMutation.mutateAsync,
  };
}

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
