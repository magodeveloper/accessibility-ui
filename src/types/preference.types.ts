import type { BaseEntity } from './base.types';
import type {
  WCAGLevel,
  WCAGVersion,
  Language,
  VisualTheme,
  ReportFormat,
  AIResponseLevel,
} from './common.types';
import type { UpdateUserDTO } from './user.types';

// === ENTIDAD PREFERENCE ALINEADA CON BACKEND ===
export interface Preference extends BaseEntity {
  user_id: number; // Mantenemos snake_case para alineación con backend
  wcag_version: WCAGVersion; // Usando tipo específico en lugar de string
  wcag_level: WCAGLevel;
  language: Language;
  visual_theme: VisualTheme;
  report_format: ReportFormat;
  notifications_enabled: boolean;
  ai_response_level: AIResponseLevel | null; // Nullable en backend
  font_size: number;
}

// === DTOs PARA PREFERENCIAS ===
export interface CreatePreferenceDTO {
  user_id: number;
  wcag_version: string; // Alineado con backend
  wcag_level: WCAGLevel;
  language: Language;
  visual_theme: VisualTheme;
  report_format: ReportFormat;
  notifications_enabled: boolean;
  ai_response_level?: AIResponseLevel | null;
  font_size: number;
}

export interface UpdatePreferenceDTO {
  wcag_version?: string;
  wcag_level?: WCAGLevel;
  language?: Language;
  visual_theme?: VisualTheme;
  report_format?: ReportFormat;
  notifications_enabled?: boolean;
  ai_response_level?: AIResponseLevel | null;
  font_size?: number;
}

// === PREFERENCIAS PARA EL USUARIO (SIN RELACIONES) ===
export interface UserPreferences extends Omit<Preference, 'user_id' | keyof BaseEntity> {
  // Versión simplificada para uso en contexto de usuario autenticado
}

// === DTO COMBINADO PARA ACTUALIZACIÓN DE USUARIO Y PREFERENCIAS ===
export interface UpdateUserAndPreferencesDTO {
  user?: UpdateUserDTO;
  preferences?: UpdatePreferenceDTO;
}

// === PREFERENCIAS POR DEFECTO ===
export const DEFAULT_PREFERENCES: Omit<CreatePreferenceDTO, 'user_id'> = {
  wcag_version: '2.2', // Versión más reciente
  wcag_level: 'AA' as WCAGLevel,
  language: 'es' as Language,
  visual_theme: 'light' as VisualTheme,
  report_format: 'pdf' as ReportFormat,
  notifications_enabled: true,
  ai_response_level: 'intermediate' as AIResponseLevel,
  font_size: 14,
} as const;

// === CONSTANTES PARA VALIDACIÓN ===
export const PREFERENCE_CONSTRAINTS = {
  font_size: {
    min: 12,
    max: 24,
    step: 1,
  },
  wcag_version: {
    supported: ['2.0', '2.1', '2.2'],
    default: '2.2',
  },
} as const;

// === TIPOS PARA CONFIGURACIÓN DE TEMA ===
export interface ThemePreferences {
  visual_theme: VisualTheme;
  font_size: number;
}

// === TIPOS PARA CONFIGURACIÓN DE ACCESIBILIDAD ===
export interface AccessibilityPreferences {
  wcag_version: string;
  wcag_level: WCAGLevel;
  ai_response_level: AIResponseLevel | null;
}
