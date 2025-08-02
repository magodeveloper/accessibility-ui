// src/store/sessionStore.ts
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Session, CreateSessionDTO } from '@/types/session.types';

interface SessionState {
  session: Session | null;
  setSession: (session: Session) => void;
  createSession: (data: CreateSessionDTO) => void;
  clearSession: () => void;
  validateSession: () => void;
}

export const useSessionStore = create<SessionState>()(
  persist(
    (set, get) => ({
      session: null,

      setSession: (session) => set({ session }),

      createSession: (data) => {
        const newSession: Session = {
          ...data,
          id: Date.now(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
        set({ session: newSession });
      },

      clearSession: () => set({ session: null }),

      validateSession: () => {
        const session = get().session;
        if (!session) return;

        const now = new Date();
        const expires = new Date(session.expires_at);
        if (expires <= now) {
          set({ session: null }); // borra la sesión automáticamente
          console.warn('Sesión expirada. Cerrando sesión.');
        }
      },
    }),
    {
      name: 'session-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ session: state.session }),
    }
  )
);