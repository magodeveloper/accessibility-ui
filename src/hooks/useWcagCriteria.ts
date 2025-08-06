import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { usePreferences } from './usePreferences';
import type { WCAGCriterion } from '@/types/wcagCriteria.types';
import { wcagCriteriaService } from '@/api/wcagCriteriaService';
import { useWCAGCriteriaStore } from '@/store/wcagCriteriaStore';

export function useWcagCriteria() {
  const { language = 'en' } = usePreferences();
  const { criteria, setCriteria, resetCriteria } = useWCAGCriteriaStore();

  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery<WCAGCriterion[]>({
    queryKey: ['wcag_criteria', language],
    queryFn: () => wcagCriteriaService.getAll(),
    staleTime: 1000 * 60 * 15, // 15 minutos
  });

  useEffect(() => {
    if (data) setCriteria(data);
  }, [data, setCriteria]);

  return {
    criteria,
    isLoading,
    isError,
    refetchCriteria: refetch,
    resetCriteria,
  };
}