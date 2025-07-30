// src/store/userPreferences.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  VisualTheme,
  Language,
  WCAGVersion,
  WCAGLevel,
  ReportFormat,
  AIResponseLevel,
  UserPreferences,
} from '../types/auth';

interface UserPreferencesState extends UserPreferences {
  setVisualTheme: (theme: VisualTheme) => void;
  setLanguage: (language: Language) => void;
  setWcagVersion: (version: WCAGVersion) => void;
  setWcagLevel: (level: WCAGLevel) => void;
  setReportFormat: (format: ReportFormat) => void;
  setNotifications: (enabled: boolean) => void;
  setAIResponseLevel: (level: AIResponseLevel) => void;

  setFontSize: (size: number) => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
}

export const useUserPreferences = create<UserPreferencesState>()(
  persist(
    (set) => ({
      // Valores por defecto
      wcag_version: '2.1',
      wcag_level: 'AA',
      language: 'ES',
      visual_theme: 'CLARO',
      report_format: 'PDF',
      notifications_enabled: true,
      ai_response_level: 'INTERMEDIO',
      font_size: 16,

      // Setters individuales
      setVisualTheme: (visual_theme) => set({ visual_theme }),
      setLanguage: (language) => set({ language }),
      setWcagVersion: (wcag_version) => set({ wcag_version }),
      setWcagLevel: (wcag_level) => set({ wcag_level }),
      setReportFormat: (report_format) => set({ report_format }),
      setNotifications: (notifications_enabled) => set({ notifications_enabled }),
      setAIResponseLevel: (ai_response_level) => set({ ai_response_level }),

      // Font size handlers
      setFontSize: (font_size) => set({ font_size }),
      increaseFontSize: () =>
        set((state) => ({ font_size: Math.min(state.font_size + 2, 24) })),
      decreaseFontSize: () =>
        set((state) => ({ font_size: Math.max(state.font_size - 2, 10) })),
    }),
    {
      name: 'user-preferences-storage',
    },
  ),
);