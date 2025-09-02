import { useQuery } from '@tanstack/react-query';

import { resultsService } from '@/api/resultsService';
import type { Result } from '@/types/result.types';

export const useResultsByAnalysisId = (analysis_id: number) => {
  return useQuery<Result[]>({
    queryKey: ['results', analysis_id],
    queryFn: () => resultsService.getByAnalysisId(analysis_id),
    enabled: !!analysis_id,
  });
};
