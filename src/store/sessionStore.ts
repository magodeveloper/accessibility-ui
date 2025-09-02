import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

import type { Session, CreateSessionDTO } from '@/types/session.types';

interface SessionState {
  _session: Session | null;

  // Asigna una sesión (desde mock o backend)
  setSession: (_session: Session) => void;

  // Crea una sesión local (mock)
  createSession: (_data: CreateSessionDTO) => void;

  // Limpia la sesión (logout)
  clearSession: () => void;

  // Valida si la sesión ha expirado
  validateSession: () => void;

  // Devuelve si hay sesión válida
  isValid: () => boolean;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      _session: null,

      setSession: _session => {
        set({ _session });
      },

      createSession: _data => {
        const now = new Date();
        const expires = new Date(now.getTime() + 15 * 60 * 1000); // 15 minutos
        const newSession: Session = {
          ..._data,
          id: Date.now(),
          created_at: now.toISOString(),
          updated_at: now.toISOString(),
          expires_at: expires.toISOString(),
          is_active: true,
        };
        set({ _session: newSession });
      },

      clearSession: () => {
        set({ _session: null });
      },

      validateSession: () => {
        const _session = get()._session;
        if (!_session) return;
        const now = new Date();
        const expires = new Date(_session.expires_at);
        if (expires <= now) {
          set({ _session: null });
        }
      },

      isValid: () => {
        const _session = get()._session;
        if (!_session) return false;
        const now = new Date();
        const expires = new Date(_session.expires_at);
        return expires > now;
      },
    }),
    {
      name: 'session-store',
      storage: createJSONStorage(() => localStorage),
      partialize: state => ({
        _session: state._session,
      }),
    },
  ),
);
