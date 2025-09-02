import { create } from 'zustand';

import type { History } from '@/types/history.types';

interface HistoryState {
  history: History[];
  setHistory: (_history: History[]) => void;
}

export const useHistoryStore = create<HistoryState>(set => ({
  history: [],
  setHistory: _history => set({ history: _history }),
}));
