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

  setAnalyses: (_analyses: Analysis[]) => void;
  addAnalysis: (_data: CreateAnalysisDTO) => void;
  updateAnalysis: (_id: number, _data: UpdateAnalysisDTO) => void;
  deleteAnalysis: (_id: number | DeleteAnalysisDTO) => void;

  setSelectedAnalysis: (_analysis: Analysis | null) => void;
  clearAnalyses: () => void;
  filterAnalyses: (_filter: AnalysisFilter) => Analysis[];
}

export const useAnalysisStore = create<AnalysisState>()(
  persist(
    (set, get) => ({
      analyses: [],
      selectedAnalysis: null,

      setAnalyses: _analyses => set({ analyses: _analyses }),

      addAnalysis: _data => {
        const newAnalysis: Analysis = {
          ..._data,
          id: Date.now(), // solo mock
          date_analysis: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          status: 'pending',
        };
        set(state => ({ analyses: [...state.analyses, newAnalysis] }));
      },

      updateAnalysisById: (_idOrDTO: number | Partial<Analysis>) => {
        const id = typeof _idOrDTO === 'number' ? _idOrDTO : _idOrDTO.id;
        const _data = typeof _idOrDTO === 'number' ? {} : _idOrDTO;
        set(state => ({
          analyses: state.analyses.map(a =>
            a.id === id ? { ...a, ..._data, updated_at: new Date().toISOString() } : a,
          ),
        }));
      },

      updateAnalysis: (_id, _data) => {
        set(state => ({
          analyses: state.analyses.map(a =>
            a.id === _id ? { ...a, ..._data, updated_at: new Date().toISOString() } : a,
          ),
        }));
      },

      deleteAnalysis: _idOrDTO => {
        const id = typeof _idOrDTO === 'number' ? _idOrDTO : _idOrDTO.id;
        set(state => ({
          analyses: state.analyses.filter(a => a.id !== id),
          selectedAnalysis: state.selectedAnalysis?.id === id ? null : state.selectedAnalysis,
        }));
      },

      setSelectedAnalysis: _analysis => set({ selectedAnalysis: _analysis }),

      clearAnalyses: () => set({ analyses: [], selectedAnalysis: null }),

      filterAnalyses: _filter => {
        const { analyses } = get();
        return analyses.filter(a => {
          return (
            (!_filter.user_id || a.user_id === _filter.user_id) &&
            (!_filter.status || a.status === _filter.status) &&
            (!_filter.tool_used || a.tool_used === _filter.tool_used) &&
            (!_filter.wcag_version || a.wcag_version === _filter.wcag_version) &&
            (!_filter.wcag_level || a.wcag_level === _filter.wcag_level) &&
            (!_filter.date_from || new Date(a.date_analysis) >= new Date(_filter.date_from)) &&
            (!_filter.date_to || new Date(a.date_analysis) <= new Date(_filter.date_to))
          );
        });
      },
    }),
    {
      name: 'analysis-storage',
      partialize: state => ({
        selectedAnalysis: state.selectedAnalysis,
      }),
    },
  ),
);
