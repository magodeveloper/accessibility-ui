/**
 * @fileoverview Features Configuration - Configuración de características
 * @description
 * Configuración de feature flags para habilitar/deshabilitar funcionalidades
 * de la aplicación. Incluye configuración de IA, APIs externas, y otras características.
 *
 * @module config/features.config
 * @version 1.0.0
 * @since 1.0.0
 */

/**
 * Proveedor de IA soportado
 */
export type AIProvider = 'azure-openai' | 'openai' | 'mock';

/**
 * Configuración de características de IA
 */
export interface AIFeaturesConfig {
  enabled: boolean;
  provider: AIProvider;
  maxRecommendations: number;
  cacheEnabled: boolean;
  cacheDurationHours: number;
  autoGenerate: boolean;
  showBadge: boolean;
}

/**
 * Configuración completa de características
 */
export interface FeaturesConfig {
  ai: AIFeaturesConfig;
  analytics: {
    enabled: boolean;
  };
  exportFeatures: {
    pdf: boolean;
    excel: boolean;
    json: boolean;
  };
  advancedFilters: boolean;
  darkMode: boolean;
}

/**
 * Lee variable de entorno como booleano
 */
const getEnvBoolean = (key: string, defaultValue: boolean): boolean => {
  const value = import.meta.env[key];
  if (value === undefined) return defaultValue;
  return value === 'true' || value === true;
};

/**
 * Lee variable de entorno como string
 */
const getEnvString = (key: string, defaultValue: string): string => {
  return import.meta.env[key] || defaultValue;
};

/**
 * Lee variable de entorno como número
 */
const getEnvNumber = (key: string, defaultValue: number): number => {
  const value = import.meta.env[key];
  if (value === undefined) return defaultValue;
  const parsed = Number(value);
  return isNaN(parsed) ? defaultValue : parsed;
};

/**
 * Configuración de características de la aplicación
 *
 * Las características se configuran via variables de entorno (.env):
 *
 * Variables de IA:
 * - VITE_AI_ENABLED: Habilitar/deshabilitar recomendaciones de IA (default: false)
 * - VITE_AI_PROVIDER: Proveedor de IA (azure-openai, openai, mock) (default: mock)
 * - VITE_AI_MAX_RECOMMENDATIONS: Máximo de recomendaciones (default: 10)
 * - VITE_AI_CACHE_ENABLED: Habilitar cache de recomendaciones (default: true)
 * - VITE_AI_CACHE_DURATION: Duración del cache en horas (default: 24)
 * - VITE_AI_AUTO_GENERATE: Generar recomendaciones automáticamente (default: false)
 *
 * Otras características:
 * - VITE_ANALYTICS_ENABLED: Habilitar analytics (default: false)
 * - VITE_ADVANCED_FILTERS: Habilitar filtros avanzados (default: true)
 * - VITE_DARK_MODE: Habilitar modo oscuro (default: true)
 */
export const FEATURES: FeaturesConfig = {
  /**
   * Configuración de IA
   */
  ai: {
    // Habilitar funcionalidad de IA
    enabled: getEnvBoolean('VITE_AI_ENABLED', false),

    // Proveedor de IA (azure-openai, openai, mock)
    provider: getEnvString('VITE_AI_PROVIDER', 'mock') as AIProvider,

    // Máximo de recomendaciones a generar
    maxRecommendations: getEnvNumber('VITE_AI_MAX_RECOMMENDATIONS', 10),

    // Habilitar cache de recomendaciones
    cacheEnabled: getEnvBoolean('VITE_AI_CACHE_ENABLED', true),

    // Duración del cache en horas
    cacheDurationHours: getEnvNumber('VITE_AI_CACHE_DURATION', 24),

    // Generar recomendaciones automáticamente al cargar análisis
    autoGenerate: getEnvBoolean('VITE_AI_AUTO_GENERATE', false),

    // Mostrar badge "BETA" en funciones de IA
    showBadge: getEnvBoolean('VITE_AI_SHOW_BADGE', true),
  },

  /**
   * Configuración de analytics
   */
  analytics: {
    enabled: getEnvBoolean('VITE_ANALYTICS_ENABLED', false),
  },

  /**
   * Características de exportación
   */
  exportFeatures: {
    pdf: true,
    excel: true,
    json: true,
  },

  /**
   * Filtros avanzados
   */
  advancedFilters: getEnvBoolean('VITE_ADVANCED_FILTERS', true),

  /**
   * Modo oscuro
   */
  darkMode: getEnvBoolean('VITE_DARK_MODE', true),
};

/**
 * Helper para verificar si una característica está habilitada
 */
export const isFeatureEnabled = (feature: keyof FeaturesConfig): boolean => {
  const value = FEATURES[feature];
  return typeof value === 'boolean' ? value : false;
};

/**
 * Helper para verificar si IA está completamente configurada
 */
export const isAIFullyConfigured = (): boolean => {
  return FEATURES.ai.enabled && FEATURES.ai.provider !== 'mock';
};

/**
 * Mensajes de warning para características deshabilitadas
 */
export const FEATURE_WARNINGS: Record<string, string> = {
  AI_DISABLED:
    'Las recomendaciones de IA están deshabilitadas. Configura VITE_AI_ENABLED=true en .env',
  AI_MOCK_MODE:
    'Las recomendaciones de IA están en modo MOCK. Configura un proveedor real (azure-openai u openai)',
  ANALYTICS_DISABLED: 'Analytics está deshabilitado. Configura VITE_ANALYTICS_ENABLED=true en .env',
};

/**
 * Log de configuración de características (solo en desarrollo)
 */
if (import.meta.env.DEV) {
  console.log('🎛️ Features Configuration:', {
    ai: {
      enabled: FEATURES.ai.enabled,
      provider: FEATURES.ai.provider,
      maxRecommendations: FEATURES.ai.maxRecommendations,
      autoGenerate: FEATURES.ai.autoGenerate,
    },
    analytics: FEATURES.analytics.enabled,
    darkMode: FEATURES.darkMode,
  });

  if (FEATURES.ai.enabled && FEATURES.ai.provider === 'mock') {
    console.warn('⚠️', FEATURE_WARNINGS.AI_MOCK_MODE);
  }
}
