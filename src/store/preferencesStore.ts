import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserPreferences } from '@/types/preference.types';
import { DefaultSettings, MIN_FONT_SIZE, MAX_FONT_SIZE } from '@/constants/defaultSettings';

const defaultPreferences: UserPreferences = {
  wcag_version: DefaultSettings.wcag_version,
  wcag_level: DefaultSettings.wcag_level,
  language: DefaultSettings.language,
  visual_theme: DefaultSettings.visual_theme,
  report_format: DefaultSettings.report_format,
  notifications_enabled: DefaultSettings.notifications_enabled,
  ai_response_level: DefaultSettings.ai_response_level,
  font_size: DefaultSettings.font_size,
};

interface PreferencesState {
  preferences: UserPreferences;
  setLanguage: (language: UserPreferences['language']) => void;
  setTheme: (theme: UserPreferences['visual_theme']) => void;
  setFontSize: (size: number) => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  setPreferences: (prefs: Partial<UserPreferences>) => void;
  resetPreferences: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      preferences: defaultPreferences,

      setLanguage: (language) =>
        set((state) => ({
          preferences: { ...state.preferences, language },
        })),

      setTheme: (visual_theme) =>
        set((state) => ({
          preferences: { ...state.preferences, visual_theme },
        })),

      setFontSize: (size) =>
        set((state) => ({
          preferences: {
            ...state.preferences,
            font_size: Math.min(Math.max(size, MIN_FONT_SIZE), MAX_FONT_SIZE),
          },
        })),

      increaseFontSize: () =>
        set((state) => ({
          preferences: {
            ...state.preferences,
            font_size: Math.min(state.preferences.font_size + 2, MAX_FONT_SIZE),
          },
        })),

      decreaseFontSize: () =>
        set((state) => ({
          preferences: {
            ...state.preferences,
            font_size: Math.max(state.preferences.font_size - 2, MIN_FONT_SIZE),
          },
        })),

      setPreferences: (prefs) =>
        set((state) => ({
          preferences: {
            ...state.preferences,
            ...prefs,
          },
        })),

      resetPreferences: () =>
        set(() => ({
          preferences: defaultPreferences,
        })),
    }),
    {
      name: 'user-preferences',
    }
  )
);