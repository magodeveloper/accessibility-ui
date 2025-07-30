import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Language,
  VisualTheme,
  WCAGVersion,
  WCAGLevel,
  ReportFormat,
  AIResponseLevel,
} from '../types/auth';

interface UserPreferences {
  wcag_version: WCAGVersion;
  wcag_level: WCAGLevel;
  language: Language;
  visual_theme: VisualTheme;
  report_format: ReportFormat;
  notifications_enabled: boolean;
  ai_response_level: AIResponseLevel;
  font_size: number;
}

interface UserPreferencesStore extends UserPreferences {
  setLanguage: (language: Language) => void;
  setVisualTheme: (theme: VisualTheme) => void;
  setFontSize: (size: number) => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  setPreferences: (prefs: Partial<UserPreferences>) => void;
}

const DEFAULT_FONT_SIZE = 14;
const MIN_FONT_SIZE = 12;
const MAX_FONT_SIZE = 24;

export const useUserPreferences = create<UserPreferencesStore>()(
  persist(
    (set, get) => ({
      wcag_version: '2.1',
      wcag_level: 'AA',
      language: 'ES',
      visual_theme: 'OSCURO',
      report_format: 'PDF',
      notifications_enabled: true,
      ai_response_level: 'INTERMEDIO',
      font_size: DEFAULT_FONT_SIZE,

      setLanguage: (language: Language) => set({ language }),
      setVisualTheme: (theme: VisualTheme) => set({ visual_theme: theme }),
      setFontSize: (size: number) =>
        set({
          font_size: Math.min(Math.max(size, MIN_FONT_SIZE), MAX_FONT_SIZE),
        }),
      increaseFontSize: () =>
        set({
          font_size: Math.min(get().font_size + 2, MAX_FONT_SIZE),
        }),
      decreaseFontSize: () =>
        set({
          font_size: Math.max(get().font_size - 2, MIN_FONT_SIZE),
        }),
      setPreferences: (prefs: Partial<UserPreferences>) => {
        set(state => ({ ...state, ...prefs }));
      },
    }),
    {
      name: 'user-preferences-storage',
      version: 1,
    }
  )
);