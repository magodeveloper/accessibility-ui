// src/store/auth.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import type { User } from '../types/auth';

interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: User | null;

  login: (data: { token: string; user: User }) => void;
  logout: () => void;

  getLanguage: () => 'ES' | 'EN';
  getTheme: () => 'CLARO' | 'OSCURO';
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      isAuthenticated: false,
      token: null,
      user: null,

      login: ({ token, user }) =>
        set({
          isAuthenticated: true,
          token,
          user,
        }),

      logout: () =>
        set({
          isAuthenticated: false,
          token: null,
          user: null,
        }),

      getLanguage: () => get().user?.preferences.language ?? 'ES',
      getTheme: () => get().user?.preferences.visual_theme ?? 'CLARO',
    }),
    {
      name: 'auth-storage',
    },
  ),
);