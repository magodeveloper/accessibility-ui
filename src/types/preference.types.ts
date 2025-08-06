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

export interface UserPreferences extends Omit<Preference, 'user_id' | keyof BaseEntity> {}

export interface UpdateUserAndPreferencesDTO {
  user: UpdateUserDTO;
  preferences: UpdatePreferenceDTO;
}