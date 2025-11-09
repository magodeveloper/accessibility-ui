/**
 * @fileoverview Servicio de gestión de usuarios con integración al API Gateway
 * @author AccessibilityApp Team
 * @version 2.1.0
 * @description
 * Servicio centralizado para operaciones de gestión de usuarios y preferencias.
 * Se comunica con el API Gateway que redirige al microservicio ms-users.
 *
 * @important
 * Para autenticación (login, logout, register, reset password) usar authService.ts
 *
 * @features
 * - CRUD completo de usuarios
 * - Actualización de usuarios con preferencias integradas
 * - Búsqueda por ID y email
 * - Eliminación individual y masiva
 * - Manejo de errores centralizado
 * - Tipado completo con TypeScript
 * - Respuestas estandarizadas ApiResponse<T>
 *
 * @endpoints
 * Users:
 * - GET /api/users - Listar todos los usuarios
 * - GET /api/users/{id} - Obtener usuario por ID
 * - GET /api/users/by-email - Obtener usuario por email
 * - POST /api/users - Crear usuario simple
 * - DELETE /api/users/{id} - Eliminar usuario por ID
 * - DELETE /api/users/by-email/{email} - Eliminar usuario por email
 * - DELETE /api/users/all-data - Eliminar todos los datos
 *
 * Users with Preferences:
 * - PATCH /api/users-with-preferences/by-email/{email} - Actualizar usuario y preferencias
 */

import type { ApiResponse } from '@/types/common.types';
import type {
  User,
  CreateUserDTO,
  UpdateUserWithPreferencesDTO,
  UpdateUserWithPreferencesResponse,
} from '@/types/user.types';

import { apiClient } from '../client';

/**
 * Servicio de usuarios optimizado para backend con microservicios
 * @description Alineado con endpoints del API Gateway y respuestas exactas del backend
 * @note Para autenticación (login, logout, register) usar authService.ts
 */
export const usersService = {
  // === GESTIÓN DE USUARIOS ===

  /**
   * Obtener todos los usuarios - GET /api/users
   * @returns Array de usuarios o array vacío si hay error
   */
  getAll: async (): Promise<User[]> => {
    try {
      const response = await apiClient.get<ApiResponse<User[]>>('/api/users');
      return response.data.data ?? [];
    } catch {
      return [];
    }
  },

  /**
   * Obtener usuario por ID - GET /api/users/{id}
   * @param id - ID del usuario
   * @returns Usuario encontrado o null si hay error
   */
  getById: async (id: number): Promise<User | null> => {
    try {
      const response = await apiClient.get<ApiResponse<User>>(`/api/users/${id}`);
      return response.data.data ?? null;
    } catch {
      return null;
    }
  },

  /**
   * Obtener usuario por email - GET /api/users/by-email
   * @param email - Email del usuario
   * @returns Usuario encontrado o null si hay error
   */
  getByEmail: async (email: string): Promise<User | null> => {
    try {
      const response = await apiClient.get<ApiResponse<User>>(`/api/users/by-email`, {
        params: { email },
      });
      return response.data.data ?? null;
    } catch {
      return null;
    }
  },

  /**
   * Crear usuario simple - POST /api/users
   * @param userData - Datos del usuario a crear
   * @returns Usuario creado o null si hay error
   * @throws Error si falla la creación
   */
  create: async (userData: CreateUserDTO): Promise<User | null> => {
    const response = await apiClient.post<ApiResponse<User>>('/api/users', userData);
    return response.data.data ?? null;
  },

  /**
   * Eliminar usuario por ID - DELETE /api/users/{id}
   * @param id - ID del usuario a eliminar
   * @returns true si se eliminó correctamente, false si hubo error
   */
  deleteById: async (id: number): Promise<boolean> => {
    try {
      await apiClient.delete(`/api/users/${id}`);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Eliminar usuario por email - DELETE /api/users/by-email/{email}
   * @param email - Email del usuario a eliminar
   * @returns true si se eliminó correctamente, false si hubo error
   */
  deleteByEmail: async (email: string): Promise<boolean> => {
    try {
      await apiClient.delete(`/api/users/by-email/${email}`);
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Eliminar todos los datos - DELETE /api/users/all-data
   * @returns true si se eliminaron correctamente, false si hubo error
   */
  deleteAllData: async (): Promise<boolean> => {
    try {
      await apiClient.delete('/api/users/all-data');
      return true;
    } catch {
      return false;
    }
  },

  // === USUARIOS CON PREFERENCIAS ===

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
