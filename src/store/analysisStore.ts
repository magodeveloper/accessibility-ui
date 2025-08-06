import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Analysis,
  CreateAnalysisDTO,
  UpdateAnalysisDTO,
  DeleteAnalysisDTO,
  AnalysisFilter,
} from '@/types/analysis.types';

interface AnalysisState {
  analyses: Analysis[];
  selectedAnalysis: Analysis | null;

  setAnalyses: (analyses: Analysis[]) => void;
  addAnalysis: (data: CreateAnalysisDTO) => void;
  updateAnalysis: (id: number, data: UpdateAnalysisDTO) => void;
  deleteAnalysis: (id: number | DeleteAnalysisDTO) => void;

  setSelectedAnalysis: (analysis: Analysis | null) => void;
  clearAnalyses: () => void;
  filterAnalyses: (filter: AnalysisFilter) => Analysis[];
}

export const useAnalysisStore = create<AnalysisState>()(
  persist(
    (set, get) => ({
      analyses: [],
      selectedAnalysis: null,

      setAnalyses: (analyses) => set({ analyses }),

      addAnalysis: (data) => {
        const newAnalysis: Analysis = {
          ...data,
          id: Date.now(), // solo mock
          date_analysis: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          status: 'PENDING',
        };
        set((state) => ({ analyses: [...state.analyses, newAnalysis] }));
      },

      updateAnalysis: (id, data) => {
        set((state) => ({
          analyses: state.analyses.map((a) =>
            a.id === id
              ? { ...a, ...data, updated_at: new Date().toISOString() }
              : a
          ),
        }));
      },

      deleteAnalysis: (idOrDTO) => {
        const id = typeof idOrDTO === 'number' ? idOrDTO : idOrDTO.id;
        set((state) => ({
          analyses: state.analyses.filter((a) => a.id !== id),
          selectedAnalysis:
            state.selectedAnalysis?.id === id ? null : state.selectedAnalysis,
        }));
      },

      setSelectedAnalysis: (analysis) => set({ selectedAnalysis: analysis }),

      clearAnalyses: () => set({ analyses: [], selectedAnalysis: null }),

      filterAnalyses: (filter) => {
        const { analyses } = get();
        return analyses.filter((a) => {
          return (
            (!filter.user_id || a.user_id === filter.user_id) &&
            (!filter.status || a.status === filter.status) &&
            (!filter.tool_used || a.tool_used === filter.tool_used) &&
            (!filter.wcag_version || a.wcag_version === filter.wcag_version) &&
            (!filter.wcag_level || a.wcag_level === filter.wcag_level) &&
            (!filter.date_from || new Date(a.date_analysis) >= new Date(filter.date_from)) &&
            (!filter.date_to || new Date(a.date_analysis) <= new Date(filter.date_to))
          );
        });
      },
    }),
    {
      name: 'analysis-storage',
      partialize: (state) => ({
        selectedAnalysis: state.selectedAnalysis,
      }),
    }
  )
);