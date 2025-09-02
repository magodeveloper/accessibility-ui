import { useQuery } from '@tanstack/react-query';

import { reportsService } from '@/api/reportsService';
import type { Report } from '@/types/report.types';

export const useReportsByAnalysisId = (analysis_id: number) => {
  return useQuery<Report[]>({
    queryKey: ['reports', analysis_id],
    queryFn: () => reportsService.getByAnalysisId(analysis_id),
    enabled: !!analysis_id,
  });
};
