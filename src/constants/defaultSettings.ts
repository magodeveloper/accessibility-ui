/**
 * @fileoverview Configuraciones por defecto de la aplicación
 * @description Define las configuraciones predeterminadas del sistema, incluyendo
 * preferencias de usuario, límites de validación y constantes de configuración.
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import type { UserPreferences, WcagVersion, WcagLevel, AiResponseLevel, Preference } from '@/types';

// ===============================
// CONSTANTES DE CONFIGURACIÓN
// ===============================

/**
 * Versiones WCAG soportadas por la aplicación
 */
export const SUPPORTED_WCAG_VERSIONS: readonly WcagVersion[] = ['2.0', '2.1', '2.2'] as const;

/**
 * Niveles WCAG disponibles
 */
export const SUPPORTED_WCAG_LEVELS: readonly WcagLevel[] = ['A', 'AA', 'AAA'] as const;

/**
 * Niveles de respuesta de AI disponibles
 */
export const SUPPORTED_AI_RESPONSE_LEVELS: readonly AiResponseLevel[] = [
  'basic',
  'intermediate',
  'advanced',
] as const;

/**
 * Idiomas soportados por la aplicación
 */
export const SUPPORTED_LANGUAGES = ['es', 'en'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

/**
 * Temas visuales disponibles
 */
export const SUPPORTED_THEMES = ['light', 'dark', 'auto'] as const;
export type SupportedTheme = (typeof SUPPORTED_THEMES)[number];

/**
 * Formatos de reporte soportados
 */
export const SUPPORTED_REPORT_FORMATS = ['pdf', 'excel', 'html', 'json'] as const;
export type SupportedReportFormat = (typeof SUPPORTED_REPORT_FORMATS)[number];

// ===============================
// LÍMITES Y VALIDACIONES
// ===============================

/**
 * Límites de configuración para validaciones
 */
export const SETTINGS_LIMITS = {
  /** Límites para el tamaño de fuente */
  fontSize: {
    min: 10,
    max: 30,
    default: 14,
    step: 1,
  },
  /** Límites para configuraciones de análisis */
  analysis: {
    maxConcurrentAnalysis: 5,
    maxAnalysisHistory: 100,
    timeoutMinutes: 15,
  },
  /** Límites para reportes */
  reports: {
    maxReportsPerDay: 50,
    maxReportSizeMB: 25,
    retentionDays: 90,
  },
} as const;

/**
 * Tamaño de fuente por defecto
 * @constant
 */
export const DEFAULT_FONT_SIZE = SETTINGS_LIMITS.fontSize.default;

// ===============================
// CONFIGURACIONES POR DEFECTO
// ===============================

/**
 * Configuración por defecto de preferencias de usuario
 * Se utiliza cuando no existen preferencias guardadas
 */
export const DEFAULT_USER_PREFERENCES: Readonly<UserPreferences> = {
  wcagVersion: '2.2',
  wcagLevel: 'AA',
  language: 'es',
  visualTheme: 'light',
  reportFormat: 'pdf',
  notificationsEnabled: true,
  aiResponseLevel: 'intermediate',
  fontSize: SETTINGS_LIMITS.fontSize.default,
} as const;

/**
 * Configuración completa por defecto para nuevos usuarios
 * Incluye metadatos adicionales requeridos por el backend
 */
export const DEFAULT_FULL_PREFERENCE: Readonly<
  Omit<Preference, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>
> = {
  userId: 0,
  ...DEFAULT_USER_PREFERENCES,
} as const;

// ===============================
// CONFIGURACIONES DE APLICACIÓN
// ===============================

/**
 * Configuraciones generales de la aplicación
 */
export const APP_CONFIG = {
  /** Nombre de la aplicación */
  name: 'AccessibilityApp',

  /** Versión actual */
  version: '1.0.0',

  /** Configuración de API */
  api: {
    timeout: 30000, // 30 segundos
    retries: 3,
    retryDelay: 1000, // 1 segundo
  },

  /** Configuración de cache */
  cache: {
    ttl: 300000, // 5 minutos
    maxSize: 100, // máximo 100 elementos
  },

  /** Configuración de UI */
  ui: {
    debounceMs: 300,
    animationDuration: 300,
    loadingDelay: 500,
  },

  /** Configuración de notificaciones */
  notifications: {
    duration: 4000, // 4 segundos
    maxVisible: 3,
    position: 'top-right' as const,
  },
} as const;

// ===============================
// FUNCIONES DE UTILIDAD
// ===============================

/**
 * Valida si un valor es una versión WCAG válida
 * @param value - Valor a validar
 * @returns true si es válida, false en caso contrario
 */
export const isValidWcagVersion = (value: string): value is WcagVersion => {
  return SUPPORTED_WCAG_VERSIONS.includes(value as WcagVersion);
};

/**
 * Valida si un valor es un nivel WCAG válido
 * @param value - Valor a validar
 * @returns true si es válida, false en caso contrario
 */
export const isValidWcagLevel = (value: string): value is WcagLevel => {
  return SUPPORTED_WCAG_LEVELS.includes(value as WcagLevel);
};

/**
 * Valida si un valor es un nivel de respuesta AI válido
 * @param value - Valor a validar
 * @returns true si es válida, false en caso contrario
 */
export const isValidAiResponseLevel = (value: string): value is AiResponseLevel => {
  return SUPPORTED_AI_RESPONSE_LEVELS.includes(value as AiResponseLevel);
};

/**
 * Valida si el tamaño de fuente está en el rango permitido
 * @param fontSize - Tamaño de fuente a validar
 * @returns true si es válido, false en caso contrario
 */
export const isValidFontSize = (fontSize: number): boolean => {
  return fontSize >= SETTINGS_LIMITS.fontSize.min && fontSize <= SETTINGS_LIMITS.fontSize.max;
};

/**
 * Valida si un idioma es soportado
 * @param lang - Código de idioma a validar
 * @returns true si es válido, false en caso contrario
 */
export const isValidLanguage = (lang: string): lang is SupportedLanguage => {
  return SUPPORTED_LANGUAGES.includes(lang as SupportedLanguage);
};

/**
 * Valida si un tema visual es soportado
 * @param theme - Tema a validar
 * @returns true si es válido, false en caso contrario
 */
export const isValidTheme = (theme: string): theme is SupportedTheme => {
  return SUPPORTED_THEMES.includes(theme as SupportedTheme);
};

/**
 * Valida si un formato de reporte es soportado
 * @param format - Formato a validar
 * @returns true si es válido, false en caso contrario
 */
export const isValidReportFormat = (format: string): format is SupportedReportFormat => {
  return SUPPORTED_REPORT_FORMATS.includes(format as SupportedReportFormat);
};

/**
 * Obtiene las preferencias por defecto con validaciones aplicadas
 * Aplica fallbacks seguros para valores inválidos
 *
 * @param overrides - Sobreescrituras opcionales de preferencias
 * @returns Preferencias validadas y seguras
 *
 * @example
 * ```typescript
 * const prefs = getValidatedDefaults({ fontSize: 25, language: 'es' });
 * ```
 */
export const getValidatedDefaults = (overrides: Partial<UserPreferences> = {}): UserPreferences => {
  return {
    wcagVersion: isValidWcagVersion(overrides.wcagVersion || '')
      ? overrides.wcagVersion!
      : DEFAULT_USER_PREFERENCES.wcagVersion,

    wcagLevel: isValidWcagLevel(overrides.wcagLevel || '')
      ? overrides.wcagLevel!
      : DEFAULT_USER_PREFERENCES.wcagLevel,

    language: isValidLanguage(overrides.language || '')
      ? overrides.language!
      : DEFAULT_USER_PREFERENCES.language,

    visualTheme: isValidTheme(overrides.visualTheme || '')
      ? overrides.visualTheme!
      : DEFAULT_USER_PREFERENCES.visualTheme,

    reportFormat: isValidReportFormat(overrides.reportFormat || '')
      ? overrides.reportFormat!
      : DEFAULT_USER_PREFERENCES.reportFormat,

    notificationsEnabled:
      overrides.notificationsEnabled ?? DEFAULT_USER_PREFERENCES.notificationsEnabled,

    aiResponseLevel: isValidAiResponseLevel(overrides.aiResponseLevel || '')
      ? overrides.aiResponseLevel!
      : DEFAULT_USER_PREFERENCES.aiResponseLevel,

    fontSize: isValidFontSize(overrides.fontSize || 0)
      ? overrides.fontSize!
      : DEFAULT_USER_PREFERENCES.fontSize,
  };
};

/**
 * Crea una copia profunda de las preferencias por defecto
 * Útil para evitar mutaciones accidentales
 *
 * @returns Copia nueva de las preferencias por defecto
 */
export const getDefaultPreferencesCopy = (): UserPreferences => {
  return { ...DEFAULT_USER_PREFERENCES };
};

/**
 * Combina preferencias parciales con los valores por defecto
 * A diferencia de getValidatedDefaults, NO valida los valores
 *
 * @param partial - Preferencias parciales a combinar
 * @returns Preferencias completas con fallbacks
 */
export const mergeWithDefaults = (partial: Partial<UserPreferences>): UserPreferences => {
  return {
    ...DEFAULT_USER_PREFERENCES,
    ...partial,
  };
};

// ===============================
// ALIASES PARA COMPATIBILIDAD
// ===============================

/**
 * @deprecated Usar DEFAULT_USER_PREFERENCES en su lugar
 */
export const DefaultSettings = DEFAULT_USER_PREFERENCES;

/**
 * @deprecated Usar SETTINGS_LIMITS.fontSize.min en su lugar
 */
export const MIN_FONT_SIZE = SETTINGS_LIMITS.fontSize.min;

/**
 * @deprecated Usar SETTINGS_LIMITS.fontSize.max en su lugar
 */
export const MAX_FONT_SIZE = SETTINGS_LIMITS.fontSize.max;
