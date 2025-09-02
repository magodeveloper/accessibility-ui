import { create } from 'zustand';

import type { Result } from '@/types/result.types';

interface ResultsState {
  selectedResults: Result[];
  setSelectedResults: (_results: Result[]) => void;
}

export const useResultsStore = create<ResultsState>(set => ({
  selectedResults: [],
  setSelectedResults: _results => set({ selectedResults: _results }),
}));
