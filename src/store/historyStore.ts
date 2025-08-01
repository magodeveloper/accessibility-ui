import { create } from 'zustand';
import type { History } from '@/types/history.types';

interface HistoryState {
  history: History[];
  setHistory: (history: History[]) => void;
}

export const useHistoryStore = create<HistoryState>((set) => ({
  history: [],
  setHistory: (history) => set({ history }),
}));