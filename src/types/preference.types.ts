/**
 * @fileoverview Preference Types - Tipos y definiciones para preferencias de usuario
 * @description
 * Definiciones de tipos TypeScript para el sistema de preferencias de usuario incluyendo:
 * - Entidad de preferencias alineada con el backend
 * - Tipos de request/response para operaciones CRUD
 * - Preferencias simplificadas para UI (sin metadatos)
 * - Configuración por defecto de preferencias
 * - Validadores y constantes para valores válidos
 * - Límites y restricciones de valores
 * - Tipos para WCAG, temas visuales y niveles de IA
 *
 * @module types/preference.types
 * @version 1.0.0
 * @since 1.0.0
 * @see {@link @/types/base.types} - Tipos base (BaseEntity, BaseResponse)
 * @see {@link @/store/preferencesStore} - Store de preferencias
 * @see {@link @/hooks/usePreferences} - Hook de preferencias
 *
 * @architecture
 * Estructura de tipos organizada en 6 secciones:
 *
 * 1. **Entidad Preference**: Modelo completo con metadatos
 * 2. **Request/Response Types**: DTOs para API
 * 3. **Preferencias Simplificadas**: UserPreferences para UI
 * 4. **Configuración por Defecto**: Valores iniciales
 * 5. **Validaciones y Constantes**: Valores permitidos
 * 6. **Validadores**: Funciones de validación
 *
 * @entities
 * **Preference (Entidad Principal):**
 * ```typescript
 * interface Preference extends BaseEntity {
 *   userId: number;                  // ID del usuario
 *   wcagVersion: string;             // Versión WCAG (2.0, 2.1, 2.2)
 *   wcagLevel: string;               // Nivel WCAG (A, AA, AAA)
 *   language: string;                // Idioma (es, en)
 *   visualTheme: string;             // Tema (light, dark)
 *   reportFormat: string;            // Formato reporte (pdf, html, json)
 *   notificationsEnabled: boolean;   // Notificaciones activadas
 *   aiResponseLevel: string;         // Nivel IA (basic, intermediate, advanced)
 *   fontSize: number;                // Tamaño fuente (10-24)
 * }
 * ```
 *
 * **UserPreferences (Para UI):**
 * Igual que Preference pero sin: id, createdAt, updatedAt, userId
 *
 * @configuration
 * **Configuración por Defecto (DEFAULT_PREFERENCES):**
 * - `wcagVersion`: '2.2' - Última versión WCAG
 * - `wcagLevel`: 'AA' - Nivel recomendado
 * - `language`: 'es' - Español por defecto
 * - `visualTheme`: 'light' - Tema claro
 * - `reportFormat`: 'pdf' - Formato PDF
 * - `notificationsEnabled`: true - Notificaciones activadas
 * - `aiResponseLevel`: 'intermediate' - Nivel intermedio
 * - `fontSize`: 14 - Tamaño estándar
 *
 * **Límites (PREFERENCE_LIMITS):**
 * - `fontSize.min`: 10px - Tamaño mínimo de fuente
 * - `fontSize.max`: 24px - Tamaño máximo de fuente
 *
 * @validation
 * **Valores Permitidos:**
 * - WCAG Versions: '2.0', '2.1', '2.2'
 * - WCAG Levels: 'A', 'AA', 'AAA'
 * - AI Response Levels: 'basic', 'intermediate', 'advanced'
 * - Font Size: 10-24 (píxeles)
 *
 * **Validación de Preferencias:**
 * - Versión WCAG debe estar en WCAG_VERSIONS
 * - Nivel WCAG debe estar en WCAG_LEVELS
 * - Nivel IA debe estar en AI_RESPONSE_LEVELS
 * - Tamaño de fuente debe estar entre min y max
 *
 */

import type { BaseEntity, BaseResponse } from './base.types';

// ===============================
// ENTIDAD PREFERENCE ALINEADA CON BACKEND REAL
// ===============================

export interface Preference extends BaseEntity {
  userId: number;
  wcagVersion: string;
  wcagLevel: string;
  language: string;
  visualTheme: string;
  reportFormat: string;
  notificationsEnabled: boolean;
  aiResponseLevel: string;
  fontSize: number;
}

// ===============================
// REQUEST/RESPONSE TYPES EXACTOS
// ===============================

export interface CreatePreferenceRequest {
  userId: number;
  wcagVersion?: string;
  wcagLevel?: string;
  language?: string;
  visualTheme?: string;
  reportFormat?: string;
  notificationsEnabled?: boolean;
  aiResponseLevel?: string;
  fontSize?: number;
}

export interface UpdatePreferenceRequest {
  wcagVersion?: string;
  wcagLevel?: string;
  language?: string;
  visualTheme?: string;
  reportFormat?: string;
  notificationsEnabled?: boolean;
  aiResponseLevel?: string;
  fontSize?: number;
}

// ===============================
// BACKEND RESPONSE TYPES
// ===============================

export interface GetPreferencesResponse extends BaseResponse<Preference> {}

export interface CreatePreferenceResponse extends BaseResponse<Preference> {}

export interface UpdatePreferenceResponse extends BaseResponse<Preference> {}

export interface GetUserPreferencesResponse extends BaseResponse<Preference> {}

// ===============================
// PREFERENCIAS SIMPLIFICADAS PARA UI
// ===============================

export interface UserPreferences extends Omit<Preference, keyof BaseEntity | 'userId'> {
  // Preferencias sin metadatos de entidad base
}

// ===============================
// CONFIGURACIÓN POR DEFECTO
// ===============================

export const DEFAULT_PREFERENCES: UserPreferences = {
  wcagVersion: '2.2',
  wcagLevel: 'AA',
  language: 'es',
  visualTheme: 'light',
  reportFormat: 'pdf',
  notificationsEnabled: true,
  aiResponseLevel: 'intermediate',
  fontSize: 14,
} as const;

export const FULL_DEFAULT_PREFERENCE: Omit<Preference, keyof BaseEntity> = {
  userId: 0,
  ...DEFAULT_PREFERENCES,
};

// ===============================
// VALIDACIONES Y CONSTANTES
// ===============================

export const WCAG_VERSIONS = ['2.0', '2.1', '2.2'] as const;
export const WCAG_LEVELS = ['A', 'AA', 'AAA'] as const;
export const AI_RESPONSE_LEVELS = ['basic', 'intermediate', 'advanced'] as const;

export type WcagVersion = (typeof WCAG_VERSIONS)[number];
export type WcagLevel = (typeof WCAG_LEVELS)[number];
export type AiResponseLevel = (typeof AI_RESPONSE_LEVELS)[number];

// ===============================
// LÍMITES Y RESTRICCIONES
// ===============================

export const PREFERENCE_LIMITS = {
  fontSize: {
    min: 10,
    max: 24,
  },
} as const;

// ===============================
// VALIDADORES
// ===============================

/**
 * Códigos de error de validación de preferencias
 * Para usar con i18n: t(`preferences.validation.${errorCode}`)
 */
export const PREFERENCE_VALIDATION_ERRORS = {
  INVALID_WCAG_VERSION: 'invalidWcagVersion',
  INVALID_WCAG_LEVEL: 'invalidWcagLevel',
  INVALID_AI_LEVEL: 'invalidAiLevel',
  FONT_SIZE_OUT_OF_RANGE: 'fontSizeOutOfRange',
} as const;

export type PreferenceValidationError =
  (typeof PREFERENCE_VALIDATION_ERRORS)[keyof typeof PREFERENCE_VALIDATION_ERRORS];

/**
 * Interfaz para resultado de validación con código de error y parámetros
 */
export interface PreferenceValidationErrorDetail {
  code: PreferenceValidationError;
  params?: Record<string, unknown>;
}

/**
 * Valida preferencias de usuario y devuelve códigos de error para i18n
 * @param prefs - Preferencias parciales a validar
 * @returns Array de códigos de error (usar con i18n)
 *
 * @example
 * const errors = validatePreferences(preferences);
 * errors.forEach(error => {
 *   console.error(t(`preferences.validation.${error}`));
 * });
 */
export const validatePreferences = (prefs: Partial<Preference>): PreferenceValidationError[] => {
  const errors: PreferenceValidationError[] = [];

  if (prefs.wcagVersion && !WCAG_VERSIONS.includes(prefs.wcagVersion as WcagVersion)) {
    errors.push(PREFERENCE_VALIDATION_ERRORS.INVALID_WCAG_VERSION);
  }

  if (prefs.wcagLevel && !WCAG_LEVELS.includes(prefs.wcagLevel as WcagLevel)) {
    errors.push(PREFERENCE_VALIDATION_ERRORS.INVALID_WCAG_LEVEL);
  }

  if (
    prefs.aiResponseLevel &&
    !AI_RESPONSE_LEVELS.includes(prefs.aiResponseLevel as AiResponseLevel)
  ) {
    errors.push(PREFERENCE_VALIDATION_ERRORS.INVALID_AI_LEVEL);
  }

  if (prefs.fontSize !== undefined) {
    if (
      prefs.fontSize < PREFERENCE_LIMITS.fontSize.min ||
      prefs.fontSize > PREFERENCE_LIMITS.fontSize.max
    ) {
      errors.push(PREFERENCE_VALIDATION_ERRORS.FONT_SIZE_OUT_OF_RANGE);
    }
  }

  return errors;
};
