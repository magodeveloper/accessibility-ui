import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import type { Analysis, AnalysisFilter, AnalysisMetrics } from '../types/analysis.types';

export interface AnalysisState {
  analyses: Analysis[];
  currentAnalysis: Analysis | null;
  totalCount: number;
  metrics: AnalysisMetrics | null;
  loading: boolean;
  error: string | null;
  selectedAnalyses: number[];
  filter: AnalysisFilter;
  pageSize: number;
}

export interface AnalysisActions {
  setAnalyses: (analyses: Analysis[]) => void;
  addAnalysis: (analysis: Analysis) => void;
  updateAnalysis: (id: number, updates: Partial<Analysis>) => void;
  removeAnalysis: (id: number) => void;
  clearAnalyses: () => void;
  selectAnalysis: (id: number) => void;
  selectMultiple: (ids: number[]) => void;
  clearSelection: () => void;
  toggleSelection: (id: number) => void;
  selectAll: () => void;
  setCurrentAnalysis: (analysis: Analysis | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setFilter: (filter: Partial<AnalysisFilter>) => void;
  resetFilter: () => void;
  setTotalCount: (count: number) => void;
  setMetrics: (metrics: AnalysisMetrics | null) => void;
  setPageSize: (pageSize: number) => void;
}

export type AnalysisStore = AnalysisState & AnalysisActions;

const initialState: AnalysisState = {
  analyses: [],
  currentAnalysis: null,
  totalCount: 0,
  metrics: null,
  loading: false,
  error: null,
  selectedAnalyses: [],
  filter: {
    page: 1,
    limit: 20,
    sort_by: 'date_analysis',
    sort_order: 'desc',
  },
  pageSize: 20,
};

export const useAnalysisStore = create<AnalysisStore>()(
  devtools(
    persist(
      immer(set => ({
        ...initialState,

        setAnalyses: analyses =>
          set(state => {
            state.analyses = analyses;
          }),

        addAnalysis: analysis =>
          set(state => {
            state.analyses.push(analysis);
          }),

        updateAnalysis: (id, updates) =>
          set(state => {
            const index = state.analyses.findIndex(a => a.id === id);
            if (index !== -1) {
              state.analyses[index] = { ...state.analyses[index], ...updates };
            }
          }),

        removeAnalysis: id =>
          set(state => {
            state.analyses = state.analyses.filter(a => a.id !== id);
            state.selectedAnalyses = state.selectedAnalyses.filter(selectedId => selectedId !== id);
            if (state.currentAnalysis?.id === id) {
              state.currentAnalysis = null;
            }
          }),

        clearAnalyses: () =>
          set(state => {
            state.analyses = [];
            state.selectedAnalyses = [];
            state.currentAnalysis = null;
            state.totalCount = 0;
          }),

        selectAnalysis: id =>
          set(state => {
            state.selectedAnalyses = [id];
            state.currentAnalysis = state.analyses.find(a => a.id === id) || null;
          }),

        selectMultiple: ids =>
          set(state => {
            state.selectedAnalyses = ids;
            state.currentAnalysis =
              ids.length === 1 ? state.analyses.find(a => a.id === ids[0]) || null : null;
          }),

        clearSelection: () =>
          set(state => {
            state.selectedAnalyses = [];
            state.currentAnalysis = null;
          }),

        toggleSelection: id =>
          set(state => {
            const isSelected = state.selectedAnalyses.includes(id);
            if (isSelected) {
              state.selectedAnalyses = state.selectedAnalyses.filter(
                selectedId => selectedId !== id,
              );
            } else {
              state.selectedAnalyses.push(id);
            }

            const newSelection = state.selectedAnalyses;
            state.currentAnalysis =
              newSelection.length === 1
                ? state.analyses.find(a => a.id === newSelection[0]) || null
                : null;
          }),

        selectAll: () =>
          set(state => {
            state.selectedAnalyses = state.analyses.map(a => a.id);
          }),

        setCurrentAnalysis: analysis =>
          set(state => {
            state.currentAnalysis = analysis;
          }),

        setLoading: loading =>
          set(state => {
            state.loading = loading;
          }),

        setError: error =>
          set(state => {
            state.error = error;
          }),

        setFilter: newFilter =>
          set(state => {
            state.filter = { ...state.filter, ...newFilter };
          }),

        resetFilter: () =>
          set(state => {
            state.filter = initialState.filter;
          }),

        setTotalCount: count =>
          set(state => {
            state.totalCount = count;
          }),

        setMetrics: metrics =>
          set(state => {
            state.metrics = metrics;
          }),

        setPageSize: pageSize =>
          set(state => {
            state.pageSize = pageSize;
          }),
      })),
      {
        name: 'analysis-store',
        partialize: state => ({
          filter: state.filter,
          pageSize: state.pageSize,
        }),
      },
    ),
    { name: 'AnalysisStore' },
  ),
);

// Selection Hooks
export const useAnalysisSelection = () =>
  useAnalysisStore(state => ({
    selectedAnalyses: state.selectedAnalyses,
    selectAnalysis: state.selectAnalysis,
    selectMultiple: state.selectMultiple,
    clearSelection: state.clearSelection,
    toggleSelection: state.toggleSelection,
    selectAll: state.selectAll,
  }));

export const useAnalysisActions = () =>
  useAnalysisStore(state => ({
    setAnalyses: state.setAnalyses,
    addAnalysis: state.addAnalysis,
    updateAnalysis: state.updateAnalysis,
    removeAnalysis: state.removeAnalysis,
    clearAnalyses: state.clearAnalyses,
    setLoading: state.setLoading,
    setError: state.setError,
    setFilter: state.setFilter,
    resetFilter: state.resetFilter,
    setTotalCount: state.setTotalCount,
    setMetrics: state.setMetrics,
    setPageSize: state.setPageSize,
  }));

export const useAnalysisData = () =>
  useAnalysisStore(state => ({
    analyses: state.analyses,
    currentAnalysis: state.currentAnalysis,
    totalCount: state.totalCount,
    metrics: state.metrics,
    loading: state.loading,
    error: state.error,
  }));

export default useAnalysisStore;
