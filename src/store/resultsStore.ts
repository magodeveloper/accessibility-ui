import { create } from 'zustand';
import type { Result } from '@/types/result.types';

interface ResultsState {
  selectedResults: Result[];
  setSelectedResults: (results: Result[]) => void;
}

export const useResultsStore = create<ResultsState>((set) => ({
  selectedResults: [],
  setSelectedResults: (results) => set({ selectedResults: results }),
}));