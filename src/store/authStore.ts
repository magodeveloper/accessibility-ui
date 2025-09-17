import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { usersService } from '@/api/usersService';
import type { AuthState, LoginResponse } from '@/types/auth.types';

interface AuthStore extends AuthState {
  // Acciones de autenticación
  login: (_email: string, _password: string) => Promise<boolean>;
  logout: () => Promise<void>;

  // Gestión de sesión
  setSession: (_data: LoginResponse) => void;
  clearSession: () => void;
  refreshSession: () => Promise<boolean>;
  isSessionValid: () => boolean;

  // Gestión de usuario
  updateUser: (_userData: Partial<LoginResponse['user']>) => void;
  updatePreferences: (_preferences: Partial<LoginResponse['user']['preference']>) => void;

  // Utilidades
  getToken: () => string | null;
  getExpirationDate: () => Date | null;
  getTimeUntilExpiration: () => number;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      // Estado inicial de autenticación
      isAuthenticated: false,
      session: null,
      user: null,
      preferences: null,

      // === ACCIONES DE AUTENTICACIÓN ===
      login: async (email: string, password: string): Promise<boolean> => {
        try {
          console.log('🔍 AuthStore: Iniciando login con', { email });
          const response = await usersService.login({ email, password });
          console.log('📡 AuthStore: Respuesta del servicio:', response);

          if (response) {
            // Guardar toda la información de la sesión
            set({
              isAuthenticated: true,
              session: {
                token: response.token,
                expiresAt: response.expiresAt,
                user: response.user,
              },
              user: response.user,
              preferences: response.user.preference,
            });

            console.log('✅ AuthStore: Login exitoso, sesión guardada');
            return true;
          }

          console.log('❌ AuthStore: Respuesta vacía del servicio');
          return false;
        } catch (error) {
          console.error('❌ AuthStore: Error en login:', error);
          return false;
        }
      },

      logout: async (): Promise<void> => {
        try {
          // Hacer logout en el servicio
          const { user } = get();
          if (user?.email) {
            await usersService.logout(user.email);
          }

          // Limpiar estado local
          set({
            isAuthenticated: false,
            session: null,
            user: null,
            preferences: null,
          });
        } catch (error) {
          console.error('Error en logout:', error);
        }
      },

      // === GESTIÓN DE SESIÓN ===
      setSession: (data: LoginResponse) => {
        set({
          isAuthenticated: true,
          session: {
            token: data.token,
            expiresAt: data.expiresAt,
            user: data.user,
          },
          user: data.user,
          preferences: data.user.preference,
        });
      },

      clearSession: () => {
        set({
          isAuthenticated: false,
          session: null,
          user: null,
          preferences: null,
        });
      },

      refreshSession: async (): Promise<boolean> => {
        const { session, user } = get();

        if (!session || !user) {
          return false;
        }

        // Verificar si el token sigue siendo válido usando la fecha de expiración local
        const now = new Date();
        const expires = new Date(session.expiresAt);
        if (expires <= now) {
          get().clearSession();
          return false;
        }

        return true;
      },

      isSessionValid: (): boolean => {
        const { session } = get();

        if (!session) {
          return false;
        }

        try {
          const now = new Date();
          const expires = new Date(session.expiresAt);
          const isValid = expires > now;

          if (!isValid) {
            get().clearSession();
          }

          return isValid;
        } catch (error) {
          console.error('Error verificando sesión:', error);
          return false;
        }
      },

      // === GESTIÓN DE USUARIO ===
      updateUser: (userData: Partial<LoginResponse['user']>) => {
        const { user, session } = get();

        if (!user || !session) {
          return;
        }

        const updatedUser = { ...user, ...userData };

        set({
          user: updatedUser,
          session: {
            ...session,
            user: updatedUser,
          },
        });
      },

      updatePreferences: (preferences: Partial<LoginResponse['user']['preference']>) => {
        const { user, session } = get();

        if (!user || !session || !user.preference) {
          return;
        }

        const updatedPreferences = { ...user.preference, ...preferences };
        const updatedUser = { ...user, preference: updatedPreferences };

        set({
          preferences: updatedPreferences,
          user: updatedUser,
          session: {
            ...session,
            user: updatedUser,
          },
        });
      },

      // === UTILIDADES ===
      getToken: (): string | null => {
        const { session } = get();
        return session?.token ?? null;
      },

      getExpirationDate: (): Date | null => {
        const { session } = get();

        if (!session) {
          return null;
        }

        try {
          return new Date(session.expiresAt);
        } catch (error) {
          console.error('Error obteniendo fecha de expiración:', error);
          return null;
        }
      },

      getTimeUntilExpiration: (): number => {
        const expirationDate = get().getExpirationDate();

        if (!expirationDate) {
          return 0;
        }

        const now = new Date();
        const timeUntilExpiration = expirationDate.getTime() - now.getTime();

        return Math.max(0, timeUntilExpiration);
      },
    }),
    {
      name: 'auth-storage',
      partialize: state => ({
        isAuthenticated: state.isAuthenticated,
        session: state.session,
        user: state.user,
        preferences: state.preferences,
      }),
    },
  ),
);

export default useAuthStore;
