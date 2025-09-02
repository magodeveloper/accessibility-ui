import { useQuery } from '@tanstack/react-query';

import { errorsService } from '@/api/errorsService';
import type { ErrorEntry } from '@/types/error.types';

export const useErrorsByResultId = (result_id: number) => {
  return useQuery<ErrorEntry[]>({
    queryKey: ['errors', result_id],
    queryFn: () => errorsService.getByResultId(result_id),
    enabled: !!result_id,
  });
};
