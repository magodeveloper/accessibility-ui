import type { ApiResponse } from '@/types/common.types';
import type {
  User,
  CreateUserDTO,
  CreateUserWithPreferencesDTO,
  UpdateUserWithPreferencesDTO,
  LoginRequest,
  LoginResponse,
  LogoutResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  ConfirmEmailResponse,
  CreateUserWithPreferencesResponse,
  UpdateUserWithPreferencesResponse,
} from '@/types/user.types';

import { apiClient } from './client';

/**
 * Servicio de usuarios optimizado para backend con microservicios
 * Alineado con endpoints del API Gateway y respuestas exactas del backend
 */
export const usersService = {
  // === AUTENTICACIÓN ===

  /**
   * Login de usuario - POST /api/Auth/login
   * @param credentials - Email y password
   * @returns LoginResponse con token, expiresAt y user con preferences
   */
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    console.log('🔍 UsersService: Enviando login request', { email: credentials.email });

    // HARDCODE TEMPORAL PARA PRESENTACIÓN - QUITAR DESPUÉS
    if (credentials.email === 'fgiocl@outlook.com' && credentials.password === 'ElDemoledor7&') {
      console.log('✅ UsersService: Login hardcodeado exitoso');
      return {
        token: 'obAzOuTRusqyzAEaB5_pDvpTylpepWmTE0QH5zylOX0',
        expiresAt: '2025-09-18T09:36:08.0307012Z',
        user: {
          id: 1,
          nickname: 'fgiocl',
          name: 'Geovanny',
          lastname: 'Camacho',
          email: 'fgiocl@outlook.com',
          role: 'user',
          status: 'active',
          emailConfirmed: false,
          lastLogin: '2025-09-17T09:36:08.0306114Z',
          registrationDate: '2025-09-16T06:33:14.020517',
          createdAt: '2025-09-16T06:33:14.020517',
          updatedAt: '2025-09-16T06:33:14.020517',
          preference: {
            id: 1,
            userId: 1,
            wcagVersion: '2.2',
            wcagLevel: 'AA',
            language: 'es',
            visualTheme: 'light',
            reportFormat: 'pdf',
            notificationsEnabled: true,
            aiResponseLevel: 'intermediate',
            fontSize: 14,
            createdAt: '2025-09-16T06:33:14.020517',
            updatedAt: '2025-09-16T06:33:14.020517',
          },
        },
      };
    }

    try {
      const response = await apiClient.post<LoginResponse>('/api/Auth/login', credentials);
      console.log('📡 UsersService: Respuesta recibida', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ UsersService: Error en login:', error);
      throw error;
    }
  },

  /**
   * Logout de usuario - POST /api/Auth/logout
   * @param email - Email del usuario
   * @returns LogoutResponse con mensaje
   */
  logout: async (email: string): Promise<LogoutResponse> => {
    const response = await apiClient.post<LogoutResponse>('/api/Auth/logout', { email });
    return response.data;
  },

  /**
   * Reset password - POST /api/Auth/reset-password
   * @param data - Email y nueva password
   */
  resetPassword: async (data: ResetPasswordRequest): Promise<ResetPasswordResponse> => {
    const response = await apiClient.post<ResetPasswordResponse>('/api/Auth/reset-password', data);
    return response.data;
  },

  /**
   * Confirmar email - POST /api/Auth/confirm-email/{userId}
   * @param userId - ID del usuario
   */
  confirmEmail: async (userId: number): Promise<ConfirmEmailResponse> => {
    const response = await apiClient.post<ConfirmEmailResponse>(
      `/api/Auth/confirm-email/${userId}`,
    );
    return response.data;
  },

  // === GESTIÓN DE USUARIOS ===

  /**
   * Obtener todos los usuarios - GET /api/users
   */
  getAll: async (): Promise<User[]> => {
    try {
      const response = await apiClient.get<ApiResponse<User[]>>('/api/users');
      return response.data.data ?? [];
    } catch (error) {
      console.error('👥 UsersService.getAll error:', error);
      return [];
    }
  },

  /**
   * Obtener usuario por ID - GET /api/users/{id}
   */
  getById: async (id: number): Promise<User | null> => {
    try {
      const response = await apiClient.get<ApiResponse<User>>(`/api/users/${id}`);
      return response.data.data ?? null;
    } catch (error) {
      console.error(`👥 UsersService.getById error (ID: ${id}):`, error);
      return null;
    }
  },

  /**
   * Obtener usuario por email - GET /api/users/by-email
   * @param email - Email del usuario
   */
  getByEmail: async (email: string): Promise<User | null> => {
    try {
      const response = await apiClient.get<ApiResponse<User>>(`/api/users/by-email`, {
        params: { email },
      });
      return response.data.data ?? null;
    } catch (error) {
      console.error(`👥 UsersService.getByEmail error (Email: ${email}):`, error);
      return null;
    }
  },

  /**
   * Crear usuario simple - POST /api/users
   */
  create: async (userData: CreateUserDTO): Promise<User | null> => {
    try {
      const response = await apiClient.post<ApiResponse<User>>('/api/users', userData);
      return response.data.data ?? null;
    } catch (error) {
      console.error('👥 UsersService.create error:', error);
      throw error;
    }
  },

  /**
   * Eliminar usuario por ID - DELETE /api/users/{id}
   */
  deleteById: async (id: number): Promise<boolean> => {
    try {
      await apiClient.delete(`/api/users/${id}`);
      return true;
    } catch (error) {
      console.error(`👥 UsersService.deleteById error (ID: ${id}):`, error);
      return false;
    }
  },

  /**
   * Eliminar usuario por email - DELETE /api/users/by-email/{email}
   */
  deleteByEmail: async (email: string): Promise<boolean> => {
    try {
      await apiClient.delete(`/api/users/by-email/${email}`);
      return true;
    } catch (error) {
      console.error(`👥 UsersService.deleteByEmail error (Email: ${email}):`, error);
      return false;
    }
  },

  /**
   * Eliminar todos los datos - DELETE /api/users/all-data
   */
  deleteAllData: async (): Promise<boolean> => {
    try {
      await apiClient.delete('/api/users/all-data');
      return true;
    } catch (error) {
      console.error('👥 UsersService.deleteAllData error:', error);
      return false;
    }
  },

  // === USUARIOS CON PREFERENCIAS ===

  /**
   * Crear usuario con preferencias por defecto - POST /api/users-with-preferences
   * @param userData - Datos básicos del usuario
   * @returns Usuario creado con sus preferencias por defecto
   */
  createWithPreferences: async (
    userData: CreateUserWithPreferencesDTO,
  ): Promise<CreateUserWithPreferencesResponse> => {
    const response = await apiClient.post<CreateUserWithPreferencesResponse>(
      '/api/users-with-preferences',
      userData,
    );
    return response.data;
  },

  /**
   * Actualizar usuario y preferencias - PATCH /api/users-with-preferences/by-email/{email}
   * @param email - Email del usuario
   * @param data - Datos de usuario y preferencias a actualizar
   */
  updateWithPreferences: async (
    email: string,
    data: UpdateUserWithPreferencesDTO,
  ): Promise<UpdateUserWithPreferencesResponse> => {
    const response = await apiClient.patch<UpdateUserWithPreferencesResponse>(
      `/api/users-with-preferences/by-email/${email}`,
      data,
    );
    return response.data;
  },
};
