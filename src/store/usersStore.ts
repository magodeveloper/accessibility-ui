import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { User, CreateUserDTO, UpdateUserDTO, AuthenticatedUser } from '@/types/user.types';

interface UsersState {
  users: User[];
  currentUser: AuthenticatedUser | null;
  setUsers: (_users: User[]) => void;
  addUser: (_userData: CreateUserDTO) => void;
  updateUser: (_id: number, _data: UpdateUserDTO) => void;
  deleteUser: (_id: number) => void;
  setCurrentUser: (_user: AuthenticatedUser) => void;
  logoutUser: () => void;
  getUserProfile: () => AuthenticatedUser | null;
}

export const useUsersStore = create<UsersState>()(
  persist(
    (set, get) => ({
      users: [],
      currentUser: null,

      setUsers: _users => set({ users: _users }),

      addUser: _userData => {
        const newUser: User = {
          ..._userData,
          id: Date.now(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          role: _userData.role ?? 'user',
          status: 'active',
          email_confirmed: false,
          last_login: null,
          registration_date: new Date().toISOString(),
        };
        set(state => ({ users: [...state.users, newUser] }));
      },

      updateUser: (_id, _data) => {
        set(state => ({
          users: state.users.map(_user =>
            _user.id === _id ? { ..._user, ..._data, updated_at: new Date().toISOString() } : _user,
          ),
        }));
      },

      deleteUser: _id => {
        set(state => ({
          users: state.users.filter(_user => _user.id !== _id),
        }));
      },

      setCurrentUser: _user => set({ currentUser: _user }),

      logoutUser: () => set({ currentUser: null }),

      getUserProfile: () => {
        const _user = get().currentUser;
        return _user ? { ..._user } : null;
      },
    }),
    {
      name: 'user-store',
      partialize: state => ({
        currentUser: state.currentUser,
      }),
    },
  ),
);
