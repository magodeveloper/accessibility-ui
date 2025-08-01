import { useQuery } from '@tanstack/react-query';
import { analysisService } from '@/api/analysisService';
import type { Analysis } from '@/types/analysis.types';

export const useAnalysis = () => {
  return useQuery<Analysis[]>({
    queryKey: ['analysis'],
    queryFn: () => analysisService.getAll(),
  });
};

export const useAnalysisById = (id: number) => {
  return useQuery<Analysis | undefined>({
    queryKey: ['analysis', id],
    queryFn: () => analysisService.getById(id),
    enabled: !!id,
  });
};