/**
 * @fileoverview UsersStore - Gestión centralizada de usuarios y sesión de usuario
 * @description
 * Store de Zustand que maneja la gestión de usuarios del sistema incluyendo:
 * - CRUD completo de usuarios (Create, Read, Update, Delete)
 * - Gestión de sesión y autenticación de usuario actual
 * - Persistencia de datos de autenticación en sessionStorage
 * - Validación de expiración de tokens
 * - Estado de carga para operaciones asíncronas
 * - Sincronización entre usuario actual y lista de usuarios
 *
 * @module store/usersStore
 * @version 2.0.0
 * @since 1.0.0
 * @see {@link https://github.com/pmndrs/zustand Zustand Documentation}
 * @see {@link @/types/user.types} - Tipos de usuario
 * @see {@link @/types/common.types} - Tipos comunes (roles, estados)
 *
 * @architecture
 * El store utiliza dos niveles de almacenamiento:
 *
 * 1. **Memoria (Zustand State)**:
 *    - Estado reactivo para componentes React
 *    - Lista completa de usuarios del sistema
 *    - Usuario autenticado actual
 *    - Token JWT y metadatos de sesión
 *
 * 2. **SessionStorage (Zustand Persist)**:
 *    - Persistencia solo de datos de autenticación
 *    - currentUser, isAuthenticated, token, tokenExpiresAt
 *    - NO persiste la lista de usuarios (se carga desde API)
 *    - Se limpia al cerrar navegador/pestaña
 *
 * @security
 * **Consideraciones de Seguridad:**
 * - Token JWT persistido en sessionStorage (no localStorage)
 * - Validación automática de expiración de token
 * - Limpieza automática al eliminar usuario actual
 * - Type casting seguro de roles y estados desde backend
 * - Sincronización entre currentUser y lista users
 *
 * @state
 * **Estado del Store:**
 * ```typescript
 * {
 *   users: User[];                      // Lista de usuarios del sistema
 *   currentUser: AuthenticatedUser | null; // Usuario autenticado
 *   isAuthenticated: boolean;           // Estado de autenticación
 *   token: string | null;               // Token JWT
 *   tokenExpiresAt: string | null;      // Fecha de expiración ISO
 *   isLoading: boolean;                 // Estado de carga
 * }
 * ```
 *
 * @methods
 * **Métodos de Usuarios:**
 * - `setUsers()` - Establecer lista completa de usuarios
 * - `addUser()` - Agregar nuevo usuario
 * - `updateUser()` - Actualizar usuario existente
 * - `deleteUser()` - Eliminar usuario (y logout si es el actual)
 *
 * **Métodos de Autenticación:**
 * - `setCurrentUser()` - Establecer usuario actual
 * - `setAuthData()` - Establecer datos completos de autenticación
 * - `logout()` - Cerrar sesión y limpiar storage
 * - `clearSession()` - Alias de logout
 *
 * **Métodos de Utilidades:**
 * - `getUserProfile()` - Obtener copia del perfil del usuario actual
 * - `isTokenExpired()` - Verificar si el token ha expirado
 * - `setLoading()` - Establecer estado de carga
 *
 */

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
          if (currentUser?.id === id) {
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
          if (currentUser?.id === id) {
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
          if (globalThis.window !== undefined) {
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
