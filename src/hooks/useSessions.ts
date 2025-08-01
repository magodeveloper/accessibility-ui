import { useQuery } from '@tanstack/react-query';
import { sessionsService } from '@/api/sessionsService';
import type { Session } from '@/types/session.types';

export const useUserSession = (user_id: number) => {
  return useQuery<Session | undefined>({
    queryKey: ['session', user_id],
    queryFn: () => sessionsService.getByUserId(user_id),
    enabled: !!user_id,
  });
};