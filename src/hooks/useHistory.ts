import { useQuery } from '@tanstack/react-query';

import { historyService } from '@/api/historyService';
import type { History } from '@/types/history.types';

export const useHistoryByUserId = (user_id: number) => {
  return useQuery<History[]>({
    queryKey: ['history', user_id],
    queryFn: () => historyService.getByUserId(user_id),
    enabled: !!user_id,
  });
};
