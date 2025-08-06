import type { UserPreferences } from "@/types";

export const DefaultSettings: UserPreferences = {
  wcag_version: '2.2',
  wcag_level: 'AA',
  language: 'ES',
  visual_theme: 'CLARO',
  report_format: 'PDF',
  notifications_enabled: true,
  ai_response_level: 'DETALLADO',
  font_size: 12,
};

export const MIN_FONT_SIZE = 10;
export const MAX_FONT_SIZE = 30;