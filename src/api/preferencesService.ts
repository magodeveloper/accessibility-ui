import type { ApiResponse } from '../types/common.types';
import type {
  Preference,
  CreatePreferenceRequest,
  UpdatePreferenceRequest,
  CreatePreferenceResponse,
  UpdatePreferenceResponse,
  UserPreferences,
} from '../types/preference.types';

import { apiClient } from './client';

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
   */
  getAll: async (): Promise<ApiResponse<Preference[]>> => {
    const response = await apiClient.get<ApiResponse<Preference[]>>('/api/Preferences');
    return response.data;
  },

  /**
   * Obtener preferencia por ID - GET /api/Preferences/{id}
   */
  getById: async (id: number): Promise<ApiResponse<Preference>> => {
    const response = await apiClient.get<ApiResponse<Preference>>(`/api/Preferences/${id}`);
    return response.data;
  },

  /**
   * Obtener preferencias por usuario - GET /api/Preferences/user/{userId}
   */
  getByUserId: async (userId: number): Promise<ApiResponse<Preference>> => {
    const response = await apiClient.get<ApiResponse<Preference>>(
      `/api/Preferences/user/${userId}`,
    );
    return response.data;
  },

  /**
   * Crear nueva preferencia - POST /api/Preferences
   */
  create: async (data: CreatePreferenceRequest): Promise<CreatePreferenceResponse> => {
    const response = await apiClient.post<CreatePreferenceResponse>('/api/Preferences', data);
    return response.data;
  },

  /**
   * Actualizar preferencia - PUT /api/Preferences/{id}
   */
  update: async (id: number, data: UpdatePreferenceRequest): Promise<UpdatePreferenceResponse> => {
    const response = await apiClient.put<UpdatePreferenceResponse>(`/api/Preferences/${id}`, data);
    return response.data;
  },

  /**
   * Eliminar preferencia - DELETE /api/Preferences/{id}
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
   */
  exportPreferences: async (userId: number): Promise<Blob> => {
    const response = await apiClient.get(`/api/Preferences/user/${userId}/export`, {
      responseType: 'blob',
    });
    return response.data;
  },

  /**
   * Importar preferencias del usuario
   * POST /api/Preferences/user/{userId}/import
   */
  importPreferences: async (userId: number, file: File): Promise<UpdatePreferenceResponse> => {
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
  },

  /**
   * Validar configuración de preferencias
   * POST /api/Preferences/validate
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
   */
  createWithValidation: async (
    data: CreatePreferenceRequest,
  ): Promise<CreatePreferenceResponse> => {
    // Validar antes de crear
    const validation = await preferencesService.validatePreferences(data);

    if (!validation.data.isValid) {
      throw new Error(`Validation failed: ${validation.data.errors.join(', ')}`);
    }

    return preferencesService.create(data);
  },

  /**
   * Actualizar preferencias con validación previa
   */
  updateWithValidation: async (
    id: number,
    data: UpdatePreferenceRequest,
  ): Promise<UpdatePreferenceResponse> => {
    // Validar antes de actualizar
    const validation = await preferencesService.validatePreferences(data);

    if (!validation.data.isValid) {
      throw new Error(`Validation failed: ${validation.data.errors.join(', ')}`);
    }

    return preferencesService.update(id, data);
  },
};
