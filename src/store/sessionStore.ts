import { create } from 'zustand';
import type { Session, CreateSessionDTO } from '@/types/session.types';

interface SessionState {
  session: Session | null;
  setSession: (session: Session) => void;
  createSession: (data: CreateSessionDTO) => void;
  clearSession: () => void;
}

export const useSessionStore = create<SessionState>((set) => ({
  session: null,

  setSession: (session) => set({ session }),

  createSession: (data) => {
    const newSession: Session = {
      ...data,
      id: Date.now(), // simulación de ID generado
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    set({ session: newSession });
  },

  clearSession: () => set({ session: null }),
}));