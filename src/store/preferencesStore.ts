import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';

import type { Preference, UserPreferences } from '../types/preference.types';

// ===============================
// STORE STATE INTERFACE
// ===============================

interface PreferencesState {
  // Estado
  preferences: Preference | null;
  userPreferences: UserPreferences;
  isLoaded: boolean;

  // Acciones básicas
  setPreferences: (prefs: Preference) => void;
  setUserPreferences: (userPrefs: UserPreferences) => void;
  clearPreferences: () => void;
  resetToDefaults: () => void;

  // Acciones específicas por preferencia
  setLanguage: (language: string) => void;
  setVisualTheme: (theme: string) => void;
  setFontSize: (size: number) => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  setWcagVersion: (version: string) => void;
  setWcagLevel: (level: string) => void;
  setReportFormat: (format: string) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setAiResponseLevel: (level: string) => void;

  // Utilidades
  getPreferenceValue: <K extends keyof UserPreferences>(key: K) => UserPreferences[K];
  updateMultiplePreferences: (updates: Partial<UserPreferences>) => void;
}

// ===============================
// CONSTANTES
// ===============================

const FONT_SIZE_LIMITS = {
  min: 10,
  max: 24,
} as const;

const DEFAULT_USER_PREFERENCES: UserPreferences = {
  wcagVersion: '2.2',
  wcagLevel: 'AA',
  language: 'es',
  visualTheme: 'light',
  reportFormat: 'pdf',
  notificationsEnabled: true,
  aiResponseLevel: 'intermediate',
  fontSize: 14,
};

// ===============================
// STORE IMPLEMENTATION
// ===============================

export const usePreferencesStore = create<PreferencesState>()(
  devtools(
    persist(
      (set, get) => ({
        // Estado inicial
        preferences: null,
        userPreferences: { ...DEFAULT_USER_PREFERENCES },
        isLoaded: false,

        // Acciones básicas
        setPreferences: (prefs: Preference) => {
          const userPrefs: UserPreferences = {
            wcagVersion: prefs.wcagVersion,
            wcagLevel: prefs.wcagLevel,
            language: prefs.language,
            visualTheme: prefs.visualTheme,
            reportFormat: prefs.reportFormat,
            notificationsEnabled: prefs.notificationsEnabled,
            aiResponseLevel: prefs.aiResponseLevel,
            fontSize: prefs.fontSize,
          };

          set({
            preferences: prefs,
            userPreferences: userPrefs,
            isLoaded: true,
          });
        },

        setUserPreferences: (userPrefs: UserPreferences) => {
          set({
            userPreferences: { ...userPrefs },
          });
        },

        clearPreferences: () => {
          set({
            preferences: null,
            userPreferences: { ...DEFAULT_USER_PREFERENCES },
            isLoaded: false,
          });
        },

        resetToDefaults: () => {
          set({
            userPreferences: { ...DEFAULT_USER_PREFERENCES },
          });
        },

        // Acciones específicas
        setLanguage: (language: string) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              language,
            },
          }));
        },

        setVisualTheme: (visualTheme: string) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              visualTheme,
            },
          }));
        },

        setFontSize: (fontSize: number) => {
          // Validar límites
          const clampedSize = Math.max(
            FONT_SIZE_LIMITS.min,
            Math.min(fontSize, FONT_SIZE_LIMITS.max),
          );

          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              fontSize: clampedSize,
            },
          }));
        },

        increaseFontSize: () => {
          const currentSize = get().userPreferences.fontSize;
          const newSize = Math.min(currentSize + 1, FONT_SIZE_LIMITS.max);
          get().setFontSize(newSize);
        },

        decreaseFontSize: () => {
          const currentSize = get().userPreferences.fontSize;
          const newSize = Math.max(currentSize - 1, FONT_SIZE_LIMITS.min);
          get().setFontSize(newSize);
        },

        setWcagVersion: (wcagVersion: string) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              wcagVersion,
            },
          }));
        },

        setWcagLevel: (wcagLevel: string) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              wcagLevel,
            },
          }));
        },

        setReportFormat: (reportFormat: string) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              reportFormat,
            },
          }));
        },

        setNotificationsEnabled: (notificationsEnabled: boolean) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              notificationsEnabled,
            },
          }));
        },

        setAiResponseLevel: (aiResponseLevel: string) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              aiResponseLevel,
            },
          }));
        },

        // Utilidades
        getPreferenceValue: <K extends keyof UserPreferences>(key: K): UserPreferences[K] => {
          return get().userPreferences[key];
        },

        updateMultiplePreferences: (updates: Partial<UserPreferences>) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              ...updates,
            },
          }));
        },
      }),
      {
        name: 'accessibility-preferences',
        // 🔒 Usar sessionStorage para usuarios no autenticados (se borra al cerrar navegador)
        storage: createJSONStorage(() => sessionStorage),
        // Solo persistir userPreferences (NO preferences que viene del backend)
        partialize: state => ({
          userPreferences: state.userPreferences,
          isLoaded: state.isLoaded,
        }),
      },
    ),
    {
      name: 'PreferencesStore',
    },
  ),
);

// ===============================
// SELECTORS HELPERS
// ===============================

export const usePreferencesSelectors = () => {
  const store = usePreferencesStore();

  return {
    // Estado completo
    preferences: store.preferences,
    userPreferences: store.userPreferences,
    isLoaded: store.isLoaded,

    // Valores individuales
    language: store.userPreferences.language,
    visualTheme: store.userPreferences.visualTheme,
    fontSize: store.userPreferences.fontSize,
    wcagVersion: store.userPreferences.wcagVersion,
    wcagLevel: store.userPreferences.wcagLevel,
    reportFormat: store.userPreferences.reportFormat,
    notificationsEnabled: store.userPreferences.notificationsEnabled,
    aiResponseLevel: store.userPreferences.aiResponseLevel,

    // Utilidades
    isDefaultLanguage: store.userPreferences.language === DEFAULT_USER_PREFERENCES.language,
    isDefaultTheme: store.userPreferences.visualTheme === DEFAULT_USER_PREFERENCES.visualTheme,
    isDefaultFontSize: store.userPreferences.fontSize === DEFAULT_USER_PREFERENCES.fontSize,
  };
};
