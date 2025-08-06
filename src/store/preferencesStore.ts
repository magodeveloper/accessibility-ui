import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UpdateUserDTO } from '@/types/user.types';
import { preferencesService } from '@/api/preferencesService';
import type { Preference, UpdatePreferenceDTO } from '@/types/preference.types';
import { DefaultSettings, MIN_FONT_SIZE, MAX_FONT_SIZE } from '@/constants/defaultSettings';

import { useUsersStore } from './usersStore';

export interface PreferencesState {
  preferences: Preference;
  loadedFromAPI: boolean;
  setPreferences: (prefs: Preference) => void;
  resetPreferences: () => void;
  setLanguage: (language: Preference['language']) => void;
  setTheme: (theme: Preference['visual_theme']) => void;
  setFontSize: (size: Preference['font_size']) => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  updatePreferencesAndUser: (
    prefs: UpdatePreferenceDTO,
    user?: UpdateUserDTO
  ) => Promise<void>;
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
    (set) => ({
      preferences: { ...defaultPreference },
      loadedFromAPI: false,

      setPreferences: (prefs) => set({ preferences: prefs, loadedFromAPI: true }),
      resetPreferences: () => {
        set({ preferences: { ...defaultPreference }, loadedFromAPI: true });
      },

      setLanguage: (language) =>
        set((state) => ({
          preferences: { ...state.preferences, language },
        })),

      setTheme: (visual_theme) =>
        set((state) => ({
          preferences: { ...state.preferences, visual_theme },
        })),

      setFontSize: (font_size) =>
        set((state) => ({
          preferences: { ...state.preferences, font_size },
        })),

      increaseFontSize: () =>
        set((state) => ({
          preferences: {
            ...state.preferences,
            font_size: Math.min(state.preferences.font_size + 1, MAX_FONT_SIZE),
          },
        })),

      decreaseFontSize: () =>
        set((state) => ({
          preferences: {
            ...state.preferences,
            font_size: Math.max(state.preferences.font_size - 1, MIN_FONT_SIZE),
          },
        })),

      updatePreferencesAndUser: async (prefs, user) => {
        const userId = useUsersStore.getState().currentUser?.id;
        if (!userId) return;

        const updated = await preferencesService.update(userId, prefs);
        set({ preferences: updated });

        if (user) {
          useUsersStore.getState().updateUser(userId, user);
        }
      },
    }),
    {
      name: 'preferences-storage',
      partialize: (state) => ({
        preferences: state.preferences,
        loadedFromAPI: state.loadedFromAPI,
      }),
    }
  )
);