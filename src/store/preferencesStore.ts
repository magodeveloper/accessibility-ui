import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { useUsersStore } from './usersStore';
import type {
  UserPreferences,
  CreatePreferenceDTO,
  UpdatePreferenceDTO,
} from '@/types/preference.types';
import type { UpdateUserDTO } from '@/types/user.types';
import {
  DefaultSettings,
  MIN_FONT_SIZE,
  MAX_FONT_SIZE,
} from '@/constants/defaultSettings';

/**
 * Estado inicial por defecto para preferencias de usuario
 */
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

/**
 * Estado global de preferencias
 */
interface PreferencesState {
  preferences: UserPreferences;

  // Establecer propiedades individuales
  setLanguage: (language: UserPreferences['language']) => void;
  setTheme: (theme: UserPreferences['visual_theme']) => void;
  setFontSize: (size: number) => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;

  // Actualizar múltiples preferencias o restablecerlas
  setPreferences: (prefs: Partial<UserPreferences>) => void;
  resetPreferences: () => void;

  // Crear o actualizar preferencias de usuario autenticado
  createPreferences: (prefs: CreatePreferenceDTO) => void;
  updatePreferencesAndUser: (prefs: UpdatePreferenceDTO, user: UpdateUserDTO) => void;
}

/**
 * Hook Zustand para gestionar preferencias de usuario con persistencia
 */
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

      /**
       * Crea las preferencias del usuario autenticado actual
       */
      createPreferences: (prefs) => {
        set(() => ({
          preferences: {
            ...prefs,
          },
        }));
      },

      /**
       * Actualiza las preferencias y los datos del usuario autenticado
       */
      updatePreferencesAndUser: (prefs, userData) => {
        const { updateUser, currentUser } = useUsersStore.getState();
        const userId = currentUser?.id;

        if (!userId) return;

        // 1. Actualizar preferencias locales
        set((state) => ({
          preferences: {
            ...state.preferences,
            ...prefs,
          },
        }));

        // 2. Actualizar datos del usuario autenticado
        updateUser(userId, userData);
      },
    }),
    {
      name: 'user-preferences',
    }
  )
);