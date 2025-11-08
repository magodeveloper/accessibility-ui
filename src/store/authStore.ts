import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { setAuthToken } from '@/api/client';
import { authService } from '@/api/services/authService';
import type { AuthState, LoginResponse } from '@/types/auth.types';
import { SecureStorage } from '@/utils/secureStorage';

interface AuthStore extends AuthState {
  // Acciones de autenticación
  login: (_email: string, _password: string) => Promise<boolean>;
  logout: () => Promise<void>;

  // Gestión de sesión
  setSession: (_data: LoginResponse) => void;
  clearSession: () => void;
  refreshSession: () => Promise<boolean>;
  isSessionValid: () => boolean;
  restoreSession: () => void; // 🆕 Nueva función para restaurar sesión desde SecureStorage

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
          const response = await authService.login({ email, password });
          console.log('📡 AuthStore: Respuesta del servicio:', response);

          if (response) {
            // 🔒 SEGURIDAD: Token se guarda SOLO en SecureStorage (sessionStorage encriptado)
            SecureStorage.setToken(response.token, response.expiresAt);
            setAuthToken(response.token, response.expiresAt);

            // Guardar información de sesión en estado (el token NO se persiste aquí)
            set({
              isAuthenticated: true,
              session: {
                token: response.token, // Este va a memoria, NO a sessionStorage por partialize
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
        } catch (error: unknown) {
          console.error('❌ AuthStore: Error en login:', error);

          // Relanzar el error con el mensaje del backend si está disponible
          if (error && typeof error === 'object') {
            if ('response' in error) {
              const axiosError = error as {
                response?: { data?: { message?: string; error?: string } };
              };
              if (axiosError.response?.data?.message) {
                throw new Error(axiosError.response.data.message);
              } else if (axiosError.response?.data?.error) {
                throw new Error(axiosError.response.data.error);
              }
            }
            if ('message' in error && typeof error.message === 'string') {
              throw error;
            }
          }

          throw new Error('Error al iniciar sesión');
        }
      },

      logout: async (): Promise<void> => {
        try {
          const { user } = get();

          // Intentar hacer logout en el servicio (si falla, no importa)
          if (user?.email) {
            try {
              await authService.logout(user.email);
              console.log('✅ AuthStore: Logout exitoso en backend');
            } catch (backendError) {
              console.warn(
                '⚠️ AuthStore: Error en logout del backend (continuando con limpieza local):',
                backendError,
              );
            }
          }

          // SIEMPRE limpiar SecureStorage y header de Authorization
          SecureStorage.clearToken();
          setAuthToken(null);

          // SIEMPRE limpiar estado local
          set({
            isAuthenticated: false,
            session: null,
            user: null,
            preferences: null,
          });

          console.log('✅ AuthStore: Sesión limpiada localmente');
        } catch (error) {
          console.error('❌ AuthStore: Error crítico en logout:', error);

          // Intentar limpiar de todas formas
          SecureStorage.clearToken();
          setAuthToken(null);
          set({
            isAuthenticated: false,
            session: null,
            user: null,
            preferences: null,
          });
        }
      },

      // === GESTIÓN DE SESIÓN ===
      setSession: (data: LoginResponse) => {
        // Guardar token en SecureStorage y configurar header de Authorization
        SecureStorage.setToken(data.token, data.expiresAt);
        setAuthToken(data.token, data.expiresAt);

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
        // Limpiar SecureStorage y header de Authorization
        SecureStorage.clearToken();
        setAuthToken(null);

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

      // 🆕 Restaurar sesión desde SecureStorage al recargar la app
      restoreSession: () => {
        const { session, isAuthenticated } = get();

        // Solo restaurar si hay sesión persistida pero sin token en memoria
        if (isAuthenticated && session && !session.token) {
          console.log('🔄 AuthStore: Restaurando token desde SecureStorage...');

          // Intentar recuperar token de SecureStorage
          const token = SecureStorage.getToken();

          if (token) {
            // Restaurar token en memoria y axios header
            setAuthToken(token, session.expiresAt);

            set({
              session: {
                ...session,
                token, // Restaurar token en memoria
              },
            });

            console.log('✅ AuthStore: Token restaurado exitosamente');
          } else {
            // Token expirado o no válido, limpiar sesión
            console.log('⚠️ AuthStore: Token no válido, limpiando sesión');
            get().clearSession();
          }
        }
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
      // ⚡ SEGURIDAD: Usar sessionStorage en lugar de localStorage
      // El token JWT NO se persiste aquí (está en SecureStorage con sessionStorage)
      // Solo guardamos datos del usuario y preferencias para evitar pérdida en recarga
      storage: {
        getItem: (name: string) => {
          const value = sessionStorage.getItem(name);
          return value ? JSON.parse(value) : null;
        },
        setItem: (name: string, value: unknown) => {
          sessionStorage.setItem(name, JSON.stringify(value));
        },
        removeItem: (name: string) => {
          sessionStorage.removeItem(name);
        },
      },
      partialize: state => ({
        // 🔒 IMPORTANTE: NO guardar el token en el estado persistido
        // El token se maneja exclusivamente en memoria + SecureStorage
        isAuthenticated: state.isAuthenticated,
        session: state.session
          ? {
              // Guardar solo metadatos, NO el token
              token: '', // Token vacío en storage persistido
              expiresAt: state.session.expiresAt,
              user: state.session.user,
            }
          : null,
        user: state.user,
        preferences: state.preferences,
      }),
    },
  ),
);

// 🔄 Hook para inicializar la sesión al cargar la app
export const initializeAuth = (): void => {
  const store = useAuthStore.getState();
  store.restoreSession();

  // 🔒 Listener para limpiar sesión cuando el token expire
  globalThis.addEventListener('token_expired', () => {
    console.log('⚠️ Token expirado, limpiando sesión...');
    store.clearSession();
  });
};

export default useAuthStore;
