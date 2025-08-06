import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Session, CreateSessionDTO } from '@/types/session.types';

interface SessionState {
  session: Session | null;

  // Asigna una sesión (desde mock o backend)
  setSession: (session: Session) => void;

  // Crea una sesión local (mock)
  createSession: (data: CreateSessionDTO) => void;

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
      session: null,

      setSession: (session) => {
        set({ session });
      },

      createSession: (data) => {
        const now = new Date();
        const expires = new Date(now.getTime() + 15 * 60 * 1000); // 15 minutos
        const newSession: Session = {
          ...data,
          id: Date.now(),
          created_at: now.toISOString(),
          updated_at: now.toISOString(),
          expires_at: expires.toISOString(),
        };
        set({ session: newSession });
      },

      clearSession: () => {
        set({ session: null });
      },

      validateSession: () => {
        const session = get().session;
        if (!session) return;
        const now = new Date();
        const expires = new Date(session.expires_at);
        if (expires <= now) {
          set({ session: null });
        }
      },

      isValid: () => {
        const session = get().session;
        if (!session) return false;
        const now = new Date();
        const expires = new Date(session.expires_at);
        return expires > now;
      },
    }),
    {
      name: 'session-store',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        session: state.session,
      }),
    }
  )
);