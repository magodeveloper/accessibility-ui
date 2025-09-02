import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { DefaultSettings, MIN_FONT_SIZE, MAX_FONT_SIZE } from '@/constants/defaultSettings';
import type { Preference, UpdatePreferenceDTO } from '@/types/preference.types';
import type { UpdateUserDTO } from '@/types/user.types';

export interface PreferencesState {
  preferences: Preference;
  loadedFromAPI: boolean;
  setPreferences: (_prefs: Preference) => void;
  resetPreferences: () => void;
  setLanguage: (_language: Preference['language']) => void;
  setTheme: (_theme: Preference['visual_theme']) => void;
  setFontSize: (_size: Preference['font_size']) => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  updatePreferencesAndUser: (_prefs: UpdatePreferenceDTO, _user?: UpdateUserDTO) => Promise<void>;
}

const defaultPreference: Preference = {
  id: 0,
  user_id: 0,
  created_at: '',
  updated_at: '',
  ...DefaultSettings,
};

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    set => ({
      preferences: { ...defaultPreference },
      loadedFromAPI: false,

      setPreferences: _prefs => set({ preferences: _prefs, loadedFromAPI: true }),
      resetPreferences: () => {
        set({ preferences: { ...defaultPreference }, loadedFromAPI: true });
      },

      setLanguage: _language =>
        set(state => ({
          preferences: { ...state.preferences, language: _language },
        })),

      setTheme: visual_theme =>
        set(state => ({
          preferences: { ...state.preferences, visual_theme },
        })),

      setFontSize: font_size =>
        set(state => ({
          preferences: { ...state.preferences, font_size },
        })),

      increaseFontSize: () =>
        set(state => ({
          preferences: {
            ...state.preferences,
            font_size: Math.min(state.preferences.font_size + 1, MAX_FONT_SIZE),
          },
        })),

      decreaseFontSize: () =>
        set(state => ({
          preferences: {
            ...state.preferences,
            font_size: Math.max(state.preferences.font_size - 1, MIN_FONT_SIZE),
          },
        })),

      updatePreferencesAndUser: async (_prefs, _user) => {
        const updated: Preference = {
          ...defaultPreference,
          ..._prefs,
          updated_at: new Date().toISOString(),
        } as Preference;
        set({ preferences: updated });

        if (_user) {
          // TODO: Implementar lógica de usuario cuando esté disponible
        }
      },
    }),
    {
      name: 'preferences-storage',
      partialize: state => ({
        preferences: state.preferences,
        loadedFromAPI: state.loadedFromAPI,
      }),
    },
  ),
);
