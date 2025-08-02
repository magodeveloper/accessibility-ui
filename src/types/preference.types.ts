import type { BaseEntity } from './base.types';
import type {
  WCAGVersion,
  WCAGLevel,
  Language,
  VisualTheme,
  ReportFormat,
  AIResponseLevel,
} from './common.types';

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

export interface CreatePreferenceDTO extends Omit<Preference, 'id' | 'created_at' | 'updated_at'> {}
export interface UpdatePreferenceDTO extends Partial<CreatePreferenceDTO> {}
export interface UserPreferences extends Omit<Preference, 'user_id' | keyof BaseEntity> { }