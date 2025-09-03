import { create } from 'zustand';
import { persist, devtools } from 'zustand/middleware';

import type { UserRole, UserStatus } from '@/types/common.types';
import type {
  User,
  CreateUserDTO,
  UpdateUserDTO,
  AuthenticatedUser,
  LoginResponse,
} from '@/types/user.types';

interface UsersState {
  // Estado
  users: User[];
  currentUser: AuthenticatedUser | null;
  isAuthenticated: boolean;
  token: string | null;
  tokenExpiresAt: string | null;
  isLoading: boolean;

  // Acciones de usuarios
  setUsers: (users: User[]) => void;
  addUser: (userData: CreateUserDTO) => void;
  updateUser: (id: number, data: UpdateUserDTO) => void;
  deleteUser: (id: number) => void;

  // Acciones de autenticación
  setCurrentUser: (user: AuthenticatedUser) => void;
  setAuthData: (loginResponse: LoginResponse) => void;
  logout: () => void;
  clearSession: () => void;

  // Utilidades
  getUserProfile: () => AuthenticatedUser | null;
  isTokenExpired: () => boolean;

  // Estado de carga
  setLoading: (loading: boolean) => void;
}

export const useUsersStore = create<UsersState>()(
  devtools(
    persist(
      (set, get) => ({
        // Estado inicial
        users: [],
        currentUser: null,
        isAuthenticated: false,
        token: null,
        tokenExpiresAt: null,
        isLoading: false,

        // Acciones de usuarios
        setUsers: users => set({ users }),

        addUser: userData => {
          const newUser: User = {
            ...userData,
            id: Date.now(), // En producción esto vendrá del backend
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            role: userData.role ?? 'user',
            status: 'active',
            emailConfirmed: false,
            lastLogin: null,
            registrationDate: new Date().toISOString(),
          };
          set(state => ({
            users: [...state.users, newUser],
          }));
        },

        updateUser: (id, data) => {
          set(state => ({
            users: state.users.map(user =>
              user.id === id ? { ...user, ...data, updatedAt: new Date().toISOString() } : user,
            ),
          }));

          // Actualizar currentUser si es el mismo
          const currentUser = get().currentUser;
          if (currentUser && currentUser.id === id) {
            set({
              currentUser: {
                ...currentUser,
                ...data,
                updatedAt: new Date().toISOString(),
              },
            });
          }
        },

        deleteUser: id => {
          set(state => ({
            users: state.users.filter(user => user.id !== id),
          }));

          // Si es el usuario actual, cerrar sesión
          const currentUser = get().currentUser;
          if (currentUser && currentUser.id === id) {
            get().logout();
          }
        },

        // Acciones de autenticación optimizadas
        setCurrentUser: user =>
          set({
            currentUser: user,
            isAuthenticated: true,
          }),

        setAuthData: loginResponse => {
          const { token, expiresAt, user } = loginResponse;

          const authenticatedUser: AuthenticatedUser = {
            ...user,
            role: user.role as UserRole, // Type casting del backend
            status: user.status as UserStatus, // Type casting del backend
            preference: user.preference,
          };

          set({
            currentUser: authenticatedUser,
            isAuthenticated: true,
            token,
            tokenExpiresAt: expiresAt,
          });
        },

        logout: () => {
          set({
            currentUser: null,
            isAuthenticated: false,
            token: null,
            tokenExpiresAt: null,
          });

          // Limpiar sessionStorage y localStorage relacionados con auth
          if (typeof window !== 'undefined') {
            sessionStorage.removeItem('auth-token');
            sessionStorage.removeItem('user-session');
          }
        },

        clearSession: () => {
          get().logout();
        },

        // Utilidades
        getUserProfile: () => {
          const user = get().currentUser;
          return user ? { ...user } : null;
        },

        isTokenExpired: () => {
          const { tokenExpiresAt } = get();
          if (!tokenExpiresAt) return true;

          const now = new Date();
          const expirationDate = new Date(tokenExpiresAt);
          return now >= expirationDate;
        },

        // Estado de carga
        setLoading: loading => set({ isLoading: loading }),
      }),
      {
        name: 'users-store',
        partialize: state => ({
          currentUser: state.currentUser,
          isAuthenticated: state.isAuthenticated,
          token: state.token,
          tokenExpiresAt: state.tokenExpiresAt,
        }),
      },
    ),
    { name: 'UsersStore' },
  ),
);
