import type { BaseEntity } from './base.types';
import type {
  WCAGVersion,
  WCAGLevel,
  Language,
  VisualTheme,
  ReportFormat,
  AIResponseLevel,
} from './common.types';
import type { UpdateUserDTO } from './user.types';

/**
 * Modelo completo de preferencias asociadas a un usuario (persistido)
 */
export interface Preference extends BaseEntity {
  user_id: number;
  wcag_version: WCAGVersion;
  wcag_level: WCAGLevel;
  language: Language;
  visual_theme: VisualTheme;
  report_format: ReportFormat;
  notifications_enabled: boolean;
  ai_response_level: AIResponseLevel;
  font_size: number;
}

/**
 * DTO para la creación de preferencias (requiere que el usuario exista)
 */
export interface CreatePreferenceDTO {
  user_id: number;
  wcag_version: WCAGVersion;
  wcag_level: WCAGLevel;
  language: Language;
  visual_theme: VisualTheme;
  report_format: ReportFormat;
  notifications_enabled: boolean;
  ai_response_level: AIResponseLevel;
  font_size: number;
}

/**
 * DTO para la actualización parcial de preferencias de usuario
 */
export interface UpdatePreferenceDTO {
  wcag_version?: WCAGVersion;
  wcag_level?: WCAGLevel;
  language?: Language;
  visual_theme?: VisualTheme;
  report_format?: ReportFormat;
  notifications_enabled?: boolean;
  ai_response_level?: AIResponseLevel;
  font_size?: number;
}

/**
 * Estructura interna de preferencias utilizadas por el usuario autenticado,
 * sin incluir metadatos ni el identificador del usuario
 */
export interface UserPreferences
  extends Omit<Preference, 'user_id' | keyof BaseEntity> {}

/**
 * DTO para actualizar tanto los datos del usuario como sus preferencias
 * (usado en ajustes del perfil o configuración global)
 */
export interface UpdateUserAndPreferencesDTO {
  user: UpdateUserDTO;
  preferences: UpdatePreferenceDTO;
}