/**
 * @fileoverview Gateway Client - Cliente centralizado para comunicación con el API Gateway
 * @description Maneja todas las peticiones al gateway usando el traductor de peticiones
 * Endpoint: POST /api/v1/translate
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import { apiClient } from '@/api/client';
import { useAuthStore } from '@/store/authStore';

/**
 * Estructura de request para el traductor de peticiones del Gateway
 */
export interface GatewayTranslateRequest {
  service: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  headers?: Record<string, string>;
  query?: Record<string, string>;
  body?: unknown;
  description?: string;
}

/**
 * Opciones de configuración para requests
 */
export interface RequestOptions {
  timeout?: number;
  retries?: number;
}

/**
 * Cliente centralizado para el Gateway
 * Usa el traductor de peticiones: POST /api/v1/translate
 */
class GatewayClient {
  private readonly defaultConfig = {
    timeout: 30000,
    retries: 3,
  };

  /**
   * Procesa un request genérico al gateway usando el traductor
   * Endpoint: POST /api/v1/translate
   */
  async request<T = unknown>(
    service: string,
    method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
    path: string,
    body?: unknown,
    query?: Record<string, string>,
    options?: RequestOptions,
  ): Promise<T> {
    const token = useAuthStore.getState().getToken?.();

    // Construir el request para el traductor
    const translateRequest: GatewayTranslateRequest = {
      service,
      method,
      path,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      description: `${method} ${path}`,
    };

    if (query) {
      translateRequest.query = query;
    }

    if (body !== undefined) {
      translateRequest.body = body;
    }

    // Log en desarrollo
    if (import.meta.env.DEV) {
      console.log('🚀 Gateway Translate Request:', {
        service,
        method,
        path,
        hasAuth: !!token,
      });
    }

    try {
      // Llamar al traductor de peticiones
      const response = await apiClient.post<T>('/api/v1/translate', translateRequest, {
        timeout: options?.timeout ?? this.defaultConfig.timeout,
      });

      if (import.meta.env.DEV) {
        console.log('✅ Gateway Response:', {
          service,
          path,
          status: response.status,
        });
      }

      return response.data;
    } catch (error: unknown) {
      const axiosError = error as {
        response?: { status?: number; data?: unknown };
        message?: string;
      };

      // Log detallado del error
      console.error('❌ Gateway Error:', {
        service,
        path,
        method,
        error: axiosError.message || 'Unknown error',
        status: axiosError.response?.status,
        data: axiosError.response?.data,
      });

      // Si hay una respuesta del servidor, preservar el error original
      // para que los componentes puedan extraer el mensaje correcto
      if (axiosError.response) {
        // El error ya contiene la respuesta del microservicio
        // simplemente lo propagamos sin modificar
        throw error;
      }

      // Si no hay respuesta (error de red), lanzar error genérico
      throw new Error(axiosError.message || 'Network error');
    }
  }

  /**
   * GET request
   */
  async get<T>(
    service: string,
    path: string,
    query?: Record<string, string>,
    options?: RequestOptions,
  ): Promise<T> {
    return this.request<T>(service, 'GET', path, undefined, query, options);
  }

  /**
   * POST request
   */
  async post<T>(
    service: string,
    path: string,
    body: unknown,
    options?: RequestOptions,
  ): Promise<T> {
    return this.request<T>(service, 'POST', path, body, undefined, options);
  }

  /**
   * PUT request
   */
  async put<T>(service: string, path: string, body: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(service, 'PUT', path, body, undefined, options);
  }

  /**
   * DELETE request
   */
  async delete<T>(service: string, path: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(service, 'DELETE', path, undefined, undefined, options);
  }

  /**
   * PATCH request
   */
  async patch<T>(
    service: string,
    path: string,
    body: unknown,
    options?: RequestOptions,
  ): Promise<T> {
    return this.request<T>(service, 'PATCH', path, body, undefined, options);
  }
}

// Exportar instancia singleton
export const gateway = new GatewayClient();
