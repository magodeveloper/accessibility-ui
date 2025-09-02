// Archivo de configuración para el cliente API
export const API_CONFIG = {
  // URLs base por ambiente
  BASE_URL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8100/api',
  GATEWAY_URL: import.meta.env.VITE_GATEWAY_URL ?? 'http://localhost:8100',

  // Timeouts
  TIMEOUT: 30000, // 30 segundos

  // Configuración de reintentos
  RETRY_CONFIG: {
    retries: 3,
    retryDelay: (retryCount: number) => Math.min(1000 * 2 ** retryCount, 30000),
    retryCondition: (error: Error & { code?: string; response?: { status: number } }) => {
      return error.code !== 'ECONNABORTED' && (!error.response || error.response.status >= 500);
    },
  },

  // Headers por defecto
  DEFAULT_HEADERS: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  },

  // Configuración de caché
  CACHE_CONFIG: {
    maxAge: 5 * 60 * 1000, // 5 minutos
    maxSize: 100, // máximo 100 entradas en caché
  },
} as const;

export default API_CONFIG;
