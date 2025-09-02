import type { UserPreferences } from '@/types';

export const DefaultSettings: UserPreferences = {
  wcag_version: '2.2' as const,
  wcag_level: 'AA' as const,
  language: 'es' as const,
  visual_theme: 'light' as const,
  report_format: 'pdf' as const,
  notifications_enabled: true,
  ai_response_level: 'detailed' as const,
  font_size: 12,
};

export const MIN_FONT_SIZE = 10;
export const MAX_FONT_SIZE = 30;
