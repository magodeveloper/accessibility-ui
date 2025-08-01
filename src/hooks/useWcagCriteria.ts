import { useQuery } from '@tanstack/react-query';
import { wcagCriteriaService } from '@/api/wcagCriteriaService';
import type { WCAGCriterion } from '@/types/wcagCriteria.types';

export const useWCAGCriteria = () => {
  return useQuery<WCAGCriterion[]>({
    queryKey: ['wcagCriteria'],
    queryFn: () => wcagCriteriaService.getAll(),
  });
};