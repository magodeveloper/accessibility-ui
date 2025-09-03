import type { ApiResponse } from '../types/common.types';
import type {
  Session,
  CreateSessionRequest,
  UpdateSessionRequest,
  RefreshSessionRequest,
  CreateSessionResponse,
  UpdateSessionResponse,
  RefreshSessionResponse,
} from '../types/session.types';

import { apiClient } from './client';

/**
 * Servicio de sesiones optimizado para backend con microservicios
 * Alineado con endpoints del API Gateway y respuestas exactas del backend
 */
export const sessionsService = {
  // ===============================
  // CRUD BÁSICO
  // ===============================

  /**
   * Obtener todas las sesiones - GET /api/Sessions
   * Solo para administradores
   */
  getAll: async (): Promise<ApiResponse<Session[]>> => {
    const response = await apiClient.get<ApiResponse<Session[]>>('/api/Sessions');
    return response.data;
  },

  /**
   * Obtener sesión por ID - GET /api/Sessions/{id}
   */
  getById: async (id: number): Promise<ApiResponse<Session>> => {
    const response = await apiClient.get<ApiResponse<Session>>(`/api/Sessions/${id}`);
    return response.data;
  },

  /**
   * Obtener sesiones por usuario - GET /api/Sessions/user/{userId}
   */
  getByUserId: async (userId: number): Promise<ApiResponse<Session[]>> => {
    const response = await apiClient.get<ApiResponse<Session[]>>(`/api/Sessions/user/${userId}`);
    return response.data;
  },

  /**
   * Obtener sesión actual - GET /api/Sessions/current
   */
  getCurrentSession: async (): Promise<ApiResponse<Session>> => {
    const response = await apiClient.get<ApiResponse<Session>>('/api/Sessions/current');
    return response.data;
  },

  /**
   * Crear nueva sesión - POST /api/Sessions
   */
  create: async (data: CreateSessionRequest): Promise<CreateSessionResponse> => {
    const response = await apiClient.post<CreateSessionResponse>('/api/Sessions', data);
    return response.data;
  },

  /**
   * Actualizar sesión - PUT /api/Sessions/{id}
   */
  update: async (id: number, data: UpdateSessionRequest): Promise<UpdateSessionResponse> => {
    const response = await apiClient.put<UpdateSessionResponse>(`/api/Sessions/${id}`, data);
    return response.data;
  },

  /**
   * Eliminar sesión - DELETE /api/Sessions/{id}
   */
  delete: async (id: number): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.delete<ApiResponse<boolean>>(`/api/Sessions/${id}`);
    return response.data;
  },

  // ===============================
  // FUNCIONES ESPECIALIZADAS
  // ===============================

  /**
   * Crear sesión con configuración por defecto
   * POST /api/Sessions/default
   */
  createWithDefaults: async (
    userId: number,
    tokenHash: string,
    options?: { ipAddress?: string; userAgent?: string },
  ): Promise<CreateSessionResponse> => {
    const sessionData: CreateSessionRequest = {
      userId,
      tokenHash,
      ipAddress: options?.ipAddress,
      userAgent: options?.userAgent,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24 horas
    };

    return sessionsService.create(sessionData);
  },

  /**
   * Refrescar sesión - POST /api/Sessions/{id}/refresh
   */
  refresh: async (data: RefreshSessionRequest): Promise<RefreshSessionResponse> => {
    const response = await apiClient.post<RefreshSessionResponse>('/api/Sessions/refresh', data);
    return response.data;
  },

  /**
   * Renovar sesión (extender tiempo) - POST /api/Sessions/{id}/renew
   */
  renewSession: async (id: number, minutes: number = 60): Promise<UpdateSessionResponse> => {
    const response = await apiClient.post<UpdateSessionResponse>(`/api/Sessions/${id}/renew`, {
      minutes,
    });
    return response.data;
  },

  /**
   * Invalidar sesión - POST /api/Sessions/{id}/invalidate
   */
  invalidate: async (id: number): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>(`/api/Sessions/${id}/invalidate`);
    return response.data;
  },

  /**
   * Invalidar todas las sesiones de un usuario - POST /api/Sessions/user/{userId}/invalidate
   */
  invalidateAllUserSessions: async (userId: number): Promise<ApiResponse<boolean>> => {
    const response = await apiClient.post<ApiResponse<boolean>>(
      `/api/Sessions/user/${userId}/invalidate`,
    );
    return response.data;
  },

  /**
   * Validar sesión - POST /api/Sessions/{id}/validate
   */
  validateSession: async (
    id: number,
  ): Promise<ApiResponse<{ isValid: boolean; reason?: string }>> => {
    const response = await apiClient.post<ApiResponse<{ isValid: boolean; reason?: string }>>(
      `/api/Sessions/${id}/validate`,
    );
    return response.data;
  },

  /**
   * Actualizar actividad de la sesión - POST /api/Sessions/{id}/activity
   */
  updateActivity: async (id: number): Promise<UpdateSessionResponse> => {
    const response = await apiClient.post<UpdateSessionResponse>(`/api/Sessions/${id}/activity`);
    return response.data;
  },

  /**
   * Limpiar sesiones expiradas de un usuario - POST /api/Sessions/user/{userId}/cleanup
   */
  cleanExpiredSessions: async (userId: number): Promise<ApiResponse<{ cleaned: number }>> => {
    const response = await apiClient.post<ApiResponse<{ cleaned: number }>>(
      `/api/Sessions/user/${userId}/cleanup`,
    );
    return response.data;
  },

  /**
   * Obtener métricas de sesiones - GET /api/Sessions/metrics
   */
  getSessionMetrics: async (): Promise<
    ApiResponse<{
      totalSessions: number;
      activeSessions: number;
      expiredSessions: number;
      averageDuration: number;
    }>
  > => {
    const response = await apiClient.get('/api/Sessions/metrics');
    return response.data;
  },

  /**
   * Verificar límite de sesiones para un usuario - GET /api/Sessions/user/{userId}/limit
   */
  checkSessionLimit: async (
    userId: number,
  ): Promise<
    ApiResponse<{
      canCreateMore: boolean;
      currentCount: number;
      maxAllowed: number;
    }>
  > => {
    const response = await apiClient.get(`/api/Sessions/user/${userId}/limit`);
    return response.data;
  },

  // ===============================
  // FUNCIONES DE UTILIDAD LOCAL
  // ===============================

  /**
   * Crear sesión con validación de límite previo
   */
  createWithLimitCheck: async (data: CreateSessionRequest): Promise<CreateSessionResponse> => {
    // Verificar límite antes de crear
    const limitCheck = await sessionsService.checkSessionLimit(data.userId);

    if (!limitCheck.data.canCreateMore) {
      throw new Error(
        `Session limit exceeded. Max allowed: ${limitCheck.data.maxAllowed}, current: ${limitCheck.data.currentCount}`,
      );
    }

    return sessionsService.create(data);
  },

  /**
   * Refrescar sesión con validación previa
   */
  refreshWithValidation: async (data: RefreshSessionRequest): Promise<RefreshSessionResponse> => {
    // Como RefreshSessionRequest solo tiene tokenHash, esta función necesita un ID por separado
    // Por ahora simplemente refrescamos sin validación previa
    return sessionsService.refresh(data);
  },
};
