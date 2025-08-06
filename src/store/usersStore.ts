import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  User,
  CreateUserDTO,
  UpdateUserDTO,
  AuthenticatedUser,
} from '@/types/user.types';

interface UsersState {
  users: User[]; 
  currentUser: AuthenticatedUser | null;       
  setUsers: (users: User[]) => void;
  addUser: (userData: CreateUserDTO) => void;
  updateUser: (id: number, data: UpdateUserDTO) => void;
  deleteUser: (id: number) => void;
  setCurrentUser: (user: AuthenticatedUser) => void;
  logoutUser: () => void;
  getUserProfile: () => AuthenticatedUser | null;
}

export const useUsersStore = create<UsersState>()(
  persist(
    (set, get) => ({
      users: [],
      currentUser: null,

      setUsers: (users) => set({ users }),

      addUser: (userData) => {
        const newUser: User = {
          ...userData,
          id: userData.id ?? Date.now(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          role: userData.role ?? 'USER',
        };
        set((state) => ({ users: [...state.users, newUser] }));
      },

      updateUser: (id, data) => {
        set((state) => ({
          users: state.users.map((user) =>
            user.id === id
              ? { ...user, ...data, updated_at: new Date().toISOString() }
              : user
          ),
        }));
      },

      deleteUser: (id) => {
        set((state) => ({
          users: state.users.filter((user) => user.id !== id),
        }));
      },

      setCurrentUser: (user) => set({ currentUser: user }),

      logoutUser: () => set({ currentUser: null }),

      getUserProfile: () => {
        const user = get().currentUser;
        return user ? { ...user } : null;
      },
    }),
    {
      name: 'user-store',
      partialize: (state) => ({
        currentUser: state.currentUser,
      }),
    }
  )
);