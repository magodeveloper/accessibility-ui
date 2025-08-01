import { create } from 'zustand';
import type { Analysis } from '@/types/analysis.types';

interface AnalysisState {
  selectedAnalysis: Analysis | null;
  setSelectedAnalysis: (analysis: Analysis | null) => void;
}

export const useAnalysisStore = create<AnalysisState>((set) => ({
  selectedAnalysis: null,
  setSelectedAnalysis: (analysis) => set({ selectedAnalysis: analysis }),
}));