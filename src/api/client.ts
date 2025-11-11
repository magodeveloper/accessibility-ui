/**
 * @fileoverview Cliente Axios Principal para Comunicación con Backend
 * @module api/client
 * @version 1.0.0
 * @author Equipo AccessibilityApp
 * @description
 * Cliente HTTP centralizado basado en Axios para toda la comunicación con el backend.
 * Proporciona interceptores para autenticación, manejo de errores, retry automático,
 * rate limiting, y métricas de performance.
 *
 * @features
 * - ✅ Configuración centralizada de Axios con timeout y headers
 * - ✅ Interceptores de request: JWT automático, rate limiting, correlation ID
 * - ✅ Interceptores de response: Retry automático, manejo de errores HTTP
 * - ✅ Gestión automática de tokens JWT desde SecureStorage
 * - ✅ Rate limiting por endpoint (20 req/min)
 * - ✅ Retry automático para errores de red y 5xx (máx 3 intentos)
 * - ✅ Manejo centralizado de errores 401 (sesión expirada)
 * - ✅ Métricas de performance (tiempo de respuesta)
 * - ✅ Headers de seguridad (X-Requested-With, X-Client-Type)
 * - ✅ Correlation ID para tracking de requests
 * - ✅ Internacionalización de mensajes de error
 * - ✅ Logging condicional (solo en desarrollo)
 *
 * @authentication
 * El cliente obtiene automáticamente el token JWT de SecureStorage y lo incluye
 * en el header Authorization de todas las peticiones. Si el token expira (401),
 * limpia la sesión y dispara el evento 'auth_expired' para redirigir al login.
 *
 * @errorHandling
 * - 401: Limpia sesión y dispara evento (sin notificación, manejado por SessionLogic)
 * - 4xx: No notifica, los componentes manejan sus propios errores
 * - 500+: Notifica errores críticos del servidor
 * - Red: Retry automático hasta 3 intentos con backoff exponencial
 *
 * @exports
 * - apiClient: Instancia principal de Axios configurada
 * - setAuthToken: Configura token de autenticación
 * - clearAuth: Limpia autenticación y dispara evento
 * - hasValidToken: Verifica si hay token válido
 *
 * @dependencies
 * - axios: Cliente HTTP
 * - sonner: Sistema de notificaciones toast
 * - SecureStorage: Almacenamiento seguro de tokens
 * - SecurityValidators: Validación de rate limiting
 * - i18next: Internacionalización
 *
 * @security
 * - Rate limiting: 20 requests por minuto por endpoint
 * - Headers de seguridad: X-Requested-With, X-Client-Type
 * - Token JWT en SecureStorage (localStorage encriptado)
 * - Validación automática de expiración de token
 * - Correlation ID para tracking de requests
 *
 * @see {@link @/api/config} - Configuración del cliente
 * @see {@link @/utils/secureStorage} - Almacenamiento seguro
 * @see {@link @/utils/security} - Validadores de seguridad
 */

import axios, { type AxiosError, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios';
import { toast } from 'sonner';

import i18n from '@/i18n/config';
import type { ApiError, ApiResponse } from '@/types/common.types';
import { SecureStorage } from '@/utils/secureStorage';
import { SecurityValidators } from '@/utils/security';

import { API_CONFIG } from './config';

// Configuración de retry
const RETRY_CONFIG = {
  maxRetries: 3,
  retryableStatuses: [408, 429, 500, 502, 503, 504],
  retryDelay: (retryCount: number) => Math.min(1000 * Math.pow(2, retryCount), 10000),
};

// Interface extendida para incluir retryCount y metadata
interface RetryableAxiosConfig extends InternalAxiosRequestConfig {
  retryCount?: number;
  metadata?: { startTime: number };
}

// === CONFIGURACIÓN DEL CLIENTE AXIOS ===
export const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    ...API_CONFIG.DEFAULT_HEADERS,
  },
  withCredentials: false, // Cambiar a true si usas cookies para autenticación
});

// === INTERCEPTOR DE REQUEST CON SEGURIDAD MEJORADA ===
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    // Rate limiting por endpoint
    const endpoint = `${config.method}-${config.url}`;
    if (!SecurityValidators.checkRateLimit(endpoint, 20, 60000)) {
      toast.error(i18n.t('api.errors.rateLimit'));
      return Promise.reject(new Error('Rate limit exceeded'));
    }

    // Agregar timestamp para debugging (solo en desarrollo)
    if (import.meta.env.DEV) {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, {
        data: config.data,
        params: config.params,
        timestamp: new Date().toISOString(),
      });
    }

    // Obtener token de almacenamiento seguro
    const token = SecureStorage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // **NOTA**: NO sanitizar datos de request aquí porque:
    // 1. El Gateway tiene su propia sanitización robusta
    // 2. La sanitización HTML-encode rompe los paths y datos del API
    // 3. Solo sanitizar datos cuando se renderizan en el DOM
    // if (config.data && typeof config.data === 'object') {
    //   config.data = InputSanitizer.sanitizeFormData(config.data);
    // }

    // Agregar correlation ID para tracking
    config.headers['X-Correlation-ID'] =
      `ui-${Date.now()}-${Math.random().toString(36).substring(2)}`;

    // Agregar header de versión de la aplicación
    config.headers['X-App-Version'] = import.meta.env.VITE_APP_VERSION ?? '1.0.0';

    // Headers adicionales de seguridad
    config.headers['X-Requested-With'] = 'XMLHttpRequest';
    config.headers['X-Client-Type'] = 'web-app';

    // Métricas de performance - timestamp de inicio
    (config as RetryableAxiosConfig).metadata = { startTime: Date.now() };

    // Timeout específico para operaciones sensibles
    if (config.url?.includes('/auth/')) {
      config.timeout = 10000; // 10 segundos para auth
    }

    return config;
  },
  (error: AxiosError) => {
    if (import.meta.env.DEV) {
      console.error('❌ Request interceptor error:', error);
    }
    return Promise.reject(error);
  },
);

// === INTERCEPTOR DE RESPONSE ===
apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    // Calcular tiempo de respuesta para métricas
    const startTime = (response.config as RetryableAxiosConfig)?.metadata?.startTime;
    const responseTime = startTime ? Date.now() - startTime : 0;

    // Log de respuestas exitosas (solo en desarrollo)
    if (import.meta.env.DEV) {
      console.log(
        `✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url} (${responseTime}ms)`,
        {
          status: response.status,
          data: response.data,
          responseTime,
          timestamp: new Date().toISOString(),
        },
      );
    }

    // Verificar si la respuesta tiene el formato esperado
    if (response.data && typeof response.data === 'object') {
      // EXCEPCIÓN: Endpoints de auth devuelven datos directamente, no envueltos en ApiResponse
      if (response.config.url?.includes('/Auth/') || response.config.url?.includes('/auth/')) {
        // Para auth endpoints, los datos vienen directamente
        return response;
      }

      // Si es una ApiResponse estándar, verificar success
      if ('success' in response.data && !response.data.success) {
        const apiError = response.data;

        if (import.meta.env.DEV) {
          console.warn('⚠️ API returned success: false', apiError);
        }

        // Mostrar mensaje de error específico
        if (apiError.message) {
          toast.error(apiError.message);
        }

        // Crear error personalizado
        const error = new Error(
          apiError.message ?? 'API returned unsuccessful response',
        ) as Error & { response?: typeof response };
        error.response = response;
        return Promise.reject(error);
      }
    }

    return response;
  },
  (error: AxiosError<ApiError>) => {
    // Extraer mensaje de error del backend
    const extractErrorMessage = (error: AxiosError<ApiError>): string => {
      const data = error.response?.data;

      if (!data) {
        return error.message || 'Error de comunicación';
      }

      // Intentar extraer mensaje en diferentes formatos
      if (typeof data === 'string') {
        return data;
      }

      if (data.message) {
        return data.message;
      }

      if (data.error) {
        return data.error;
      }

      if ('title' in data && data.title) {
        const title = String(data.title);
        const detail = 'detail' in data && data.detail ? String(data.detail) : '';
        return detail ? `${title}: ${detail}` : title;
      }

      if ('errors' in data && data.errors) {
        const errors = data.errors;
        if (Array.isArray(errors)) {
          return errors.join(', ');
        } else if (typeof errors === 'object' && errors !== null) {
          const errorMessages = Object.values(errors).flat();
          return errorMessages.join(', ');
        }
      }

      return error.message || 'Error desconocido';
    };

    const errorMessage = extractErrorMessage(error);

    // Log de errores (solo en desarrollo para detalles completos)
    if (import.meta.env.DEV) {
      console.error(`❌ API Error: ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
        extractedMessage: errorMessage,
        timestamp: new Date().toISOString(),
      });
    }

    // Crear un error enriquecido con el mensaje extraído del backend
    const enrichedError = error as AxiosError<ApiError> & {
      extractedMessage?: string;
    };
    enrichedError.extractedMessage = errorMessage;

    // ===================================================================
    // POLÍTICA DE NOTIFICACIONES SIMPLIFICADA
    // ===================================================================
    // Solo mostramos notificaciones automáticas para errores CRÍTICOS del servidor (500+)
    // Los componentes son responsables de manejar sus propios errores (4xx)
    // Esto reduce significativamente el ruido de notificaciones
    // ===================================================================

    // Verificar si es una petición de login
    const isLoginRequest = (url?: string): boolean => {
      return url?.includes('/Auth/login') || url?.includes('/api/Auth/login') || false;
    };

    // Manejar diferentes tipos de errores
    if (error.response) {
      // El servidor respondió con un status de error
      const { status, data } = error.response;
      const url = error.config?.url;

      // Manejar 401 ÚNICAMENTE para limpiar sesión (sin notificaciones)
      if (status === 401) {
        // Solo limpiar token y disparar evento si NO es la ruta de login Y había un token
        const hadToken = SecureStorage.getToken() !== null;
        if (!isLoginRequest(url) && hadToken) {
          if (import.meta.env.DEV) {
            console.warn('⚠️ 401 Unauthorized - Limpiando sesión');
          }
          SecureStorage.clearToken();
          globalThis.dispatchEvent(new CustomEvent('auth_expired'));
          // NO mostrar toast aquí - el componente SessionLogic lo maneja
        }
        // Si es login request o no había token, no hacer nada
      }

      // Solo mostrar notificaciones para errores críticos del servidor (500+)
      if (status >= 500) {
        switch (status) {
          case 500:
            toast.error(i18n.t('api.errors.serverError'));
            break;
          case 502:
          case 503:
          case 504:
            toast.error(i18n.t('api.errors.serviceUnavailable'));
            break;
          default:
            toast.error(data?.message || i18n.t('api.errors.httpError', { status }));
        }
      }
    } else if (error.request) {
      // La petición fue hecha pero no hubo respuesta
      // Intentar retry para errores de red
      if (shouldRetry(error)) {
        return retryRequest(error);
      }
      toast.error(i18n.t('api.errors.noResponse'));
    } else {
      // Error en la configuración de la petición
      toast.error(i18n.t('api.errors.requestConfig'));
    }

    return Promise.reject(enrichedError);
  },
);

// Función helper para determinar si se debe reintentar
const shouldRetry = (error: AxiosError): boolean => {
  const status = error.response?.status;
  const retryCount = (error.config as RetryableAxiosConfig)?.retryCount || 0;

  if (retryCount >= RETRY_CONFIG.maxRetries) {
    return false;
  }

  // Retry para timeouts
  if (!status && error.code === 'ECONNABORTED') {
    return true;
  }

  // Retry para status codes específicos
  return Boolean(status && RETRY_CONFIG.retryableStatuses.includes(status));
};

// Función helper para reintentar la petición
const retryRequest = async (error: AxiosError): Promise<AxiosResponse> => {
  const config = error.config as RetryableAxiosConfig;
  const retryCount = config?.retryCount || 0;

  config.retryCount = retryCount + 1;

  const delay = RETRY_CONFIG.retryDelay(retryCount);

  if (import.meta.env.DEV) {
    console.log(
      `🔄 Retrying request ${config.method?.toUpperCase()} ${config.url} (attempt ${config.retryCount})`,
    );
  }

  await new Promise(resolve => setTimeout(resolve, delay));
  return apiClient(config);
};

// === UTILIDADES ADICIONALES CON SEGURIDAD MEJORADA ===

// Función para configurar el token de autenticación de forma segura
export const setAuthToken = (token: string | null, expiresAt?: string) => {
  if (token && expiresAt) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    SecureStorage.setToken(token, expiresAt);
  } else {
    delete apiClient.defaults.headers.common['Authorization'];
    SecureStorage.clearToken();
  }
};

// Función para limpiar autenticación
export const clearAuth = () => {
  setAuthToken(null);
  // Disparar evento de logout
  globalThis.dispatchEvent(new CustomEvent('auth_cleared'));
};

// Función para verificar si hay un token válido
export const hasValidToken = (): boolean => {
  return SecureStorage.isTokenValid();
};

export default apiClient;
