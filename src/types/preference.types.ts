import type { BaseEntity } from './base.types';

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

export interface BaseResponse<T> {
  success: boolean;
  message: string;
  data?: T;
  errors?: string[];
}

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
// VALIDADORES
// ===============================

export const PREFERENCE_LIMITS = {
  fontSize: {
    min: 10,
    max: 24,
  },
} as const;

export const validatePreferences = (prefs: Partial<Preference>): string[] => {
  const errors: string[] = [];

  if (prefs.wcagVersion && !WCAG_VERSIONS.includes(prefs.wcagVersion as WcagVersion)) {
    errors.push(`Invalid WCAG version: ${prefs.wcagVersion}`);
  }

  if (prefs.wcagLevel && !WCAG_LEVELS.includes(prefs.wcagLevel as WcagLevel)) {
    errors.push(`Invalid WCAG level: ${prefs.wcagLevel}`);
  }

  if (
    prefs.aiResponseLevel &&
    !AI_RESPONSE_LEVELS.includes(prefs.aiResponseLevel as AiResponseLevel)
  ) {
    errors.push(`Invalid AI response level: ${prefs.aiResponseLevel}`);
  }

  if (prefs.fontSize !== undefined) {
    if (
      prefs.fontSize < PREFERENCE_LIMITS.fontSize.min ||
      prefs.fontSize > PREFERENCE_LIMITS.fontSize.max
    ) {
      errors.push(
        `Font size must be between ${PREFERENCE_LIMITS.fontSize.min} and ${PREFERENCE_LIMITS.fontSize.max}`,
      );
    }
  }

  return errors;
};
