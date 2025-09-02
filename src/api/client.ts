import axios, { type AxiosError } from 'axios';
import type { InternalAxiosRequestConfig, AxiosResponse } from 'axios';
import { toast } from 'sonner';

import type { ApiError, ApiResponse } from '@/types/common.types';
import { SecureStorage } from '@/utils/secureStorage';
import { InputSanitizer, SecurityValidators } from '@/utils/security';

import API_CONFIG from './config';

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
      toast.error('Demasiadas peticiones - Intenta más tarde');
      return Promise.reject(new Error('Rate limit exceeded'));
    }

    // Agregar timestamp para debugging
    console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, {
      data: config.data,
      params: config.params,
      timestamp: new Date().toISOString(),
    });

    // Obtener token de almacenamiento seguro
    const token = SecureStorage.getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Sanitizar datos de entrada
    if (config.data && typeof config.data === 'object') {
      config.data = InputSanitizer.sanitizeFormData(config.data);
    }

    // Agregar correlation ID para tracking
    config.headers['X-Correlation-ID'] =
      `ui-${Date.now()}-${Math.random().toString(36).substring(2)}`;

    // Agregar header de versión de la aplicación
    config.headers['X-App-Version'] = import.meta.env.VITE_APP_VERSION ?? '1.0.0';

    // Timeout específico para operaciones sensibles
    if (config.url?.includes('/auth/')) {
      config.timeout = 10000; // 10 segundos para auth
    }

    return config;
  },
  (error: AxiosError) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  },
);

// === INTERCEPTOR DE RESPONSE ===
apiClient.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    // Log de respuestas exitosas
    console.log(
      `✅ API Response: ${response.config.method?.toUpperCase()} ${response.config.url}`,
      {
        status: response.status,
        data: response.data,
        timestamp: new Date().toISOString(),
      },
    );

    // Verificar si la respuesta tiene el formato esperado
    if (response.data && typeof response.data === 'object') {
      // Si es una ApiResponse estándar, verificar success
      if ('success' in response.data && !response.data.success) {
        const apiError = response.data;
        console.warn('⚠️ API returned success: false', apiError);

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
    // Log de errores
    console.error(`❌ API Error: ${error.config?.method?.toUpperCase()} ${error.config?.url}`, {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
      timestamp: new Date().toISOString(),
    });

    // Manejar diferentes tipos de errores
    if (error.response) {
      // El servidor respondió con un status de error
      const { status, data } = error.response;

      switch (status) {
        case 400:
          toast.error(data?.message ?? 'Datos inválidos en la petición');
          break;
        case 401:
          toast.error('No autorizado - Por favor inicia sesión nuevamente');
          // Limpiar almacenamiento seguro
          SecureStorage.clearToken();
          // Disparar evento para que el app maneje el logout
          window.dispatchEvent(new CustomEvent('auth_expired'));
          break;
        case 403:
          toast.error('No tienes permisos para realizar esta acción');
          break;
        case 404:
          toast.error('Recurso no encontrado');
          break;
        case 422:
          // Errores de validación
          if (data?.details) {
            Object.values(data.details).forEach(msg => {
              if (typeof msg === 'string') toast.error(msg);
            });
          } else {
            toast.error(data?.message ?? 'Error de validación');
          }
          break;
        case 429:
          toast.error('Demasiadas peticiones - Intenta más tarde');
          break;
        case 500:
          toast.error('Error interno del servidor');
          break;
        case 502:
        case 503:
        case 504:
          toast.error('Servicio temporalmente no disponible');
          break;
        default:
          toast.error(data?.message || `Error HTTP ${status}`);
      }
    } else if (error.request) {
      // La petición fue hecha pero no hubo respuesta
      toast.error('No hay respuesta del servidor - Verifica tu conexión');
    } else {
      // Error en la configuración de la petición
      toast.error('Error en la configuración de la petición');
    }

    return Promise.reject(error);
  },
);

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
  window.dispatchEvent(new CustomEvent('auth_cleared'));
};

// Función para verificar si hay un token válido
export const hasValidToken = (): boolean => {
  return SecureStorage.isTokenValid();
};

export default apiClient;
