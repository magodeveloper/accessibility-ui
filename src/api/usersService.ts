import { fetcher } from './fetcher';
import type { User, CreateUserDTO, UpdateUserDTO } from '@/types/user.types';

// Mocked endpoints - usar Promise.resolve() para simular datos
const USERS_URL = '/mocks/users.json';

export const usersService = {
  getAll: async (): Promise<User[]> => {
    return fetcher<User[]>(USERS_URL);
  },

  getById: async (id: number): Promise<User | undefined> => {
    const users = await usersService.getAll();
    return users.find(user => user.id === id);
  },

  // Estas operaciones quedarían comentadas como futuras integraciones con backend real
  /*
  create: async (data: CreateUserDTO): Promise<User> => {
    const response = await apiClient.post<User>('/users', data);
    return response.data;
  },

  update: async (id: number, data: UpdateUserDTO): Promise<User> => {
    const response = await apiClient.put<User>(`/users/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<void> => {
    await apiClient.delete(`/users/${id}`);
  },
  */
};