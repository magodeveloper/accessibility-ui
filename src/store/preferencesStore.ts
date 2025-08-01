import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserPreferences } from '@/types/preference.types';

interface PreferencesState extends UserPreferences {
  setLanguage: (language: UserPreferences['language']) => void;
  setTheme: (theme: UserPreferences['visual_theme']) => void;
  setFontSize: (fontSize: UserPreferences['font_size']) => void;
  resetPreferences: () => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  setPreferences: (prefs: Partial<UserPreferences>) => void;
}

const defaultPreferences: UserPreferences = {
  wcag_version: '2.2',
  wcag_level: 'AA',
  language: 'ES',
  visual_theme: 'CLARO',
  report_format: 'PDF',
  notifications_enabled: true,
  ai_response_level: 'INTERMEDIO',
  font_size: 12,
};

const MIN_FONT_SIZE = 12;
const MAX_FONT_SIZE = 24;

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set, get) => ({
      ...defaultPreferences,
      setLanguage: (language) => set({ language }),
      setTheme: (visual_theme) => set({ visual_theme }),
      resetPreferences: () => set(defaultPreferences),
      setFontSize: (size) =>
        set({ font_size: Math.min(Math.max(size, MIN_FONT_SIZE), MAX_FONT_SIZE) }),
      increaseFontSize: () =>
        set({ font_size: Math.min(get().font_size + 2, MAX_FONT_SIZE) }),
      decreaseFontSize: () =>
        set({ font_size: Math.max(get().font_size - 2, MIN_FONT_SIZE) }),
      setPreferences: (prefs) => set((state) => ({ ...state, ...prefs })),
    }),
    {
      name: 'user-preferences',
    }
  )
);