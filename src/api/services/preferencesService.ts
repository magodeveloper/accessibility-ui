/**
 * @fileoverview PreferencesService - Servicio para gestión de preferencias de usuario
 * @description
 * Servicio API para operaciones CRUD y funciones especializadas de preferencias de usuario:
 * - Operaciones CRUD básicas (Create, Read, Update, Delete)
 * - Gestión de preferencias por usuario (get, update, reset)
 * - Preferencias por defecto para nuevos usuarios
 * - Exportación e importación de preferencias
 * - Validación de configuración de preferencias
 * - Funciones con validación previa integrada
 *
 * @module api/preferencesService
 * @version 1.0.0
 * @since 1.0.0
 * @see {@link @/types/preference.types} - Tipos de preferencias
 * @see {@link @/api/client} - Cliente HTTP configurado
 * @see {@link @/hooks/usePreferences} - Hook de React para usar este servicio
 *
 * @architecture
 * Servicio organizado en 3 secciones:
 *
 * 1. **CRUD Básico**: Operaciones estándar de API
 *    - getAll, getById, getByUserId
 *    - create, update, delete
 *
 * 2. **Funciones Especializadas**: Operaciones avanzadas
 *    - createDefault: Crear preferencias por defecto
 *    - updateByUserId: Actualizar por userId
 *    - getUserConfiguration: Obtener configuración completa
 *    - resetToDefault: Resetear a valores por defecto
 *    - exportPreferences: Exportar como archivo
 *    - importPreferences: Importar desde archivo
 *    - validatePreferences: Validar configuración
 *
 * 3. **Utilidades Locales**: Funciones helper
 *    - createWithValidation: Crear con validación previa
 *    - updateWithValidation: Actualizar con validación previa
 *
 * @endpoints
 * **Endpoints del API Gateway:**
 * - GET    /api/Preferences - Obtener todas (admin)
 * - GET    /api/Preferences/{id} - Obtener por ID
 * - GET    /api/Preferences/user/{userId} - Obtener por usuario
 * - GET    /api/Preferences/user/{userId}/complete - Config completa
 * - GET    /api/Preferences/user/{userId}/export - Exportar
 * - POST   /api/Preferences - Crear preferencia
 * - POST   /api/Preferences/default - Crear por defecto
 * - POST   /api/Preferences/user/{userId}/import - Importar
 * - POST   /api/Preferences/user/{userId}/reset - Resetear
 * - POST   /api/Preferences/validate - Validar
 * - PUT    /api/Preferences/{id} - Actualizar por ID
 * - PUT    /api/Preferences/user/{userId} - Actualizar por userId
 * - DELETE /api/Preferences/{id} - Eliminar
 *
 * @responses
 * **Estructura de Respuestas:**
 * - ApiResponse<Preference> - Preferencia individual
 * - ApiResponse<Preference[]> - Lista de preferencias
 * - ApiResponse<UserPreferences> - Preferencias sin metadatos
 * - ApiResponse<boolean> - Operación exitosa/fallida
 * - Blob - Archivo de exportación
 *
 * @errors
 * **Manejo de Errores:**
 * - Errores HTTP manejados por apiClient (client.ts)
 * - Errores de validación lanzados como Error con mensaje descriptivo
 * - Se recomienda usar try-catch en componentes que llamen al servicio
 *
 */

import type { ApiResponse } from '../../types/common.types';
import type {
  Preference,
  CreatePreferenceRequest,
  UpdatePreferenceRequest,
  CreatePreferenceResponse,
  UpdatePreferenceResponse,
  UserPreferences,
} from '../../types/preference.types';
import { apiClient } from '../client';

/**
 * Error personalizado para validación de preferencias
 * @class PreferenceValidationError
 * @extends Error
 */
export class PreferenceValidationError extends Error {
  errors: string[];

  constructor(errors: string[], message = 'Preference validation failed') {
    super(message);
    this.name = 'PreferenceValidationError';
    this.errors = errors;
  }
}

/**
 * Servicio de preferencias optimizado para backend con microservicios
 * Alineado con endpoints del API Gateway y respuestas exactas del backend
 */
export const preferencesService = {
  // ===============================
  // CRUD BÁSICO
  // ===============================

  /**
   * Obtener todas las preferencias - GET /api/Preferences
   * Solo para administradores
   * @throws Error si falla la petición o no tiene permisos
   */
  getAll: async (): Promise<ApiResponse<Preference[]>> => {
    const response = await apiClient.get<ApiResponse<Preference[]>>('/api/Preferences');
    return response.data;
  },

  /**
   * Obtener preferencia por ID - GET /api/Preferences/{id}
   * @throws Error si no existe o falla la petición
   */
  getById: async (id: number): Promise<ApiResponse<Preference>> => {
    const response = await apiClient.get<ApiResponse<Preference>>(`/api/Preferences/${id}`);
    return response.data;
  },

  /**
   * Obtener preferencias por usuario - GET /api/Preferences/user/{userId}
   * @throws Error si no existe o falla la petición
   */
  getByUserId: async (userId: number): Promise<ApiResponse<Preference>> => {
    const response = await apiClient.get<ApiResponse<Preference>>(
      `/api/Preferences/user/${userId}`,
    );
    return response.data;
  },

  /**
   * Crear nueva preferencia - POST /api/Preferences
   * @throws Error si fallan las validaciones o la creación
   */
  create: async (data: CreatePreferenceRequest): Promise<CreatePreferenceResponse> => {
    const response = await apiClient.post<CreatePreferenceResponse>('/api/Preferences', data);
    return response.data;
  },

  /**
   * Actualizar preferencia - PUT /api/Preferences/{id}
   * @throws Error si no existe, fallan validaciones o la actualización
   */
  update: async (id: number, data: UpdatePreferenceRequest): Promise<UpdatePreferenceResponse> => {
    const response = await apiClient.put<UpdatePreferenceResponse>(`/api/Preferences/${id}`, data);
    return response.data;
  },

  /**
   * Eliminar preferencia - DELETE /api/Preferences/{id}
   * @throws Error si no existe o falla la eliminación
   */
  delete: async (id: number): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.delete<ApiResponse<boolean>>(`/api/Preferences/${id}`);
    return response.data;
  },

  // ===============================
  // FUNCIONES ESPECIALIZADAS
  // ===============================

  /**
   * Crear preferencias por defecto para un usuario
   * POST /api/Preferences/default
   */
  createDefault: async (userId: number): Promise<CreatePreferenceResponse> => {
    const defaultPreferences: CreatePreferenceRequest = {
      userId,
      wcagVersion: 'WCAG21',
      wcagLevel: 'AA',
      language: 'es',
      visualTheme: 'light',
      reportFormat: 'html',
      notificationsEnabled: true,
      aiResponseLevel: 'detailed',
      fontSize: 14,
    };

    return preferencesService.create(defaultPreferences);
  },

  /**
   * Actualizar preferencias por usuario (por userId en lugar de id)
   * PUT /api/Preferences/user/{userId}
   * @throws Error si no existe el usuario o fallan las validaciones
   */
  updateByUserId: async (
    userId: number,
    data: UpdatePreferenceRequest,
  ): Promise<UpdatePreferenceResponse> => {
    const response = await apiClient.put<UpdatePreferenceResponse>(
      `/api/Preferences/user/${userId}`,
      data,
    );
    return response.data;
  },

  /**
   * Obtener configuración completa del usuario (preferencias + configuración por defecto)
   * GET /api/Preferences/user/{userId}/complete
   * @throws Error si no existe el usuario o falla la petición
   */
  getUserConfiguration: async (userId: number): Promise<ApiResponse<UserPreferences>> => {
    const response = await apiClient.get<ApiResponse<UserPreferences>>(
      `/api/Preferences/user/${userId}/complete`,
    );
    return response.data;
  },

  /**
   * Resetear preferencias a valores por defecto
   * POST /api/Preferences/user/{userId}/reset
   * @throws Error si no existe el usuario o falla el reset
   */
  resetToDefault: async (userId: number): Promise<UpdatePreferenceResponse> => {
    const response = await apiClient.post<UpdatePreferenceResponse>(
      `/api/Preferences/user/${userId}/reset`,
    );
    return response.data;
  },

  /**
   * Exportar preferencias del usuario
   * GET /api/Preferences/user/{userId}/export
   * @throws Error si no existe el usuario o falla la exportación
   * @note Retorna un Blob para descarga de archivo
   */
  exportPreferences: async (userId: number): Promise<Blob> => {
    try {
      const response = await apiClient.get(`/api/Preferences/user/${userId}/export`, {
        responseType: 'blob',
      });
      return response.data;
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error(`Error exporting preferences for user ${userId}:`, error);
      }
      throw error;
    }
  },

  /**
   * Importar preferencias del usuario
   * POST /api/Preferences/user/{userId}/import
   * @throws Error si no existe el usuario, el archivo es inválido o falla la importación
   * @note Valida formato de archivo antes de enviar al servidor
   */
  importPreferences: async (userId: number, file: File): Promise<UpdatePreferenceResponse> => {
    try {
      // Validar que el archivo no esté vacío
      if (!file || file.size === 0) {
        throw new Error('El archivo está vacío o no es válido');
      }

      const formData = new FormData();
      formData.append('file', file);

      const response = await apiClient.post<UpdatePreferenceResponse>(
        `/api/Preferences/user/${userId}/import`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );
      return response.data;
    } catch (error) {
      if (import.meta.env.DEV) {
        console.error(`Error importing preferences for user ${userId}:`, error);
      }
      throw error;
    }
  },

  /**
   * Validar configuración de preferencias
   * POST /api/Preferences/validate
   * @throws Error si falla la validación en el servidor
   * @note Este método NO lanza error si las preferencias son inválidas,
   * retorna isValid: false con la lista de errores
   */
  validatePreferences: async (
    data: Partial<Preference>,
  ): Promise<ApiResponse<{ isValid: boolean; errors: string[] }>> => {
    const response = await apiClient.post<ApiResponse<{ isValid: boolean; errors: string[] }>>(
      '/api/Preferences/validate',
      data,
    );
    return response.data;
  },

  // ===============================
  // FUNCIONES DE UTILIDAD LOCAL
  // ===============================

  /**
   * Crear preferencias con validación previa
   * @throws {PreferenceValidationError} Si la validación falla con lista de errores
   * @throws {Error} Si falla la creación después de validar
   * @note Realiza validación en el servidor antes de crear
   */
  createWithValidation: async (
    data: CreatePreferenceRequest,
  ): Promise<CreatePreferenceResponse> => {
    try {
      // Validar antes de crear
      const validation = await preferencesService.validatePreferences(data);

      if (!validation.data.isValid) {
        throw new PreferenceValidationError(validation.data.errors);
      }

      return await preferencesService.create(data);
    } catch (error) {
      // Re-lanzar PreferenceValidationError tal cual
      if (error instanceof PreferenceValidationError) {
        throw error;
      }
      // Log otros errores solo en desarrollo
      if (import.meta.env.DEV) {
        console.error('Error creating preferences with validation:', error);
      }
      throw error;
    }
  },

  /**
   * Actualizar preferencias con validación previa
   * @throws {PreferenceValidationError} Si la validación falla con lista de errores
   * @throws {Error} Si falla la actualización después de validar
   * @note Realiza validación en el servidor antes de actualizar
   */
  updateWithValidation: async (
    id: number,
    data: UpdatePreferenceRequest,
  ): Promise<UpdatePreferenceResponse> => {
    try {
      // Validar antes de actualizar
      const validation = await preferencesService.validatePreferences(data);

      if (!validation.data.isValid) {
        throw new PreferenceValidationError(validation.data.errors);
      }

      return await preferencesService.update(id, data);
    } catch (error) {
      // Re-lanzar PreferenceValidationError tal cual
      if (error instanceof PreferenceValidationError) {
        throw error;
      }
      // Log otros errores solo en desarrollo
      if (import.meta.env.DEV) {
        console.error(`Error updating preferences ${id} with validation:`, error);
      }
      throw error;
    }
  },
};
