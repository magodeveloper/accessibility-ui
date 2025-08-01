import { useQuery } from '@tanstack/react-query';
import { usersService } from '@/api/usersService';
import type { User } from '@/types/user.types';

export const useUsers = () => {
  return useQuery<User[]>({
    queryKey: ['users'],
    queryFn: () => usersService.getAll(),
  });
};

export const useUserById = (id: number) => {
  return useQuery<User | undefined>({
    queryKey: ['user', id],
    queryFn: () => usersService.getById(id),
    enabled: !!id,
  });
};