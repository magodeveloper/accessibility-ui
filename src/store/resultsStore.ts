import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import { immer } from 'zustand/middleware/immer';

import type { Result, ResultFilter, ResultMetrics } from '../types/results.types';

export interface ResultsState {
  results: Result[];
  currentResult: Result | null;
  totalCount: number;
  metrics: ResultMetrics | null;
  loading: boolean;
  error: string | null;
  selectedResults: number[];
  filter: ResultFilter;
  pageSize: number;
}

export interface ResultsActions {
  setResults: (results: Result[]) => void;
  addResult: (result: Result) => void;
  updateResult: (id: number, updates: Partial<Result>) => void;
  removeResult: (id: number) => void;
  clearResults: () => void;
  selectResult: (id: number) => void;
  selectMultiple: (ids: number[]) => void;
  clearSelection: () => void;
  toggleSelection: (id: number) => void;
  selectAll: () => void;
  setCurrentResult: (result: Result | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setFilter: (filter: Partial<ResultFilter>) => void;
  resetFilter: () => void;
  setTotalCount: (count: number) => void;
  setMetrics: (metrics: ResultMetrics | null) => void;
  setPageSize: (pageSize: number) => void;
}

export type ResultsStore = ResultsState & ResultsActions;

const initialState: ResultsState = {
  results: [],
  currentResult: null,
  totalCount: 0,
  metrics: null,
  loading: false,
  error: null,
  selectedResults: [],
  filter: {
    page: 1,
    limit: 20,
  },
  pageSize: 20,
};

export const useResultsStore = create<ResultsStore>()(
  devtools(
    persist(
      immer(set => ({
        ...initialState,

        setResults: results =>
          set(state => {
            state.results = results;
          }),

        addResult: result =>
          set(state => {
            state.results.push(result);
          }),

        updateResult: (id, updates) =>
          set(state => {
            const index = state.results.findIndex(r => r.id === id);
            if (index !== -1) {
              state.results[index] = { ...state.results[index], ...updates };
            }
          }),

        removeResult: id =>
          set(state => {
            state.results = state.results.filter(r => r.id !== id);
            state.selectedResults = state.selectedResults.filter(selectedId => selectedId !== id);
            if (state.currentResult?.id === id) {
              state.currentResult = null;
            }
          }),

        clearResults: () =>
          set(state => {
            state.results = [];
            state.selectedResults = [];
            state.currentResult = null;
            state.totalCount = 0;
          }),

        selectResult: id =>
          set(state => {
            state.selectedResults = [id];
            state.currentResult = state.results.find(r => r.id === id) || null;
          }),

        selectMultiple: ids =>
          set(state => {
            state.selectedResults = ids;
            state.currentResult =
              ids.length === 1 ? state.results.find(r => r.id === ids[0]) || null : null;
          }),

        clearSelection: () =>
          set(state => {
            state.selectedResults = [];
            state.currentResult = null;
          }),

        toggleSelection: id =>
          set(state => {
            const isSelected = state.selectedResults.includes(id);
            if (isSelected) {
              state.selectedResults = state.selectedResults.filter(selectedId => selectedId !== id);
            } else {
              state.selectedResults.push(id);
            }

            const newSelection = state.selectedResults;
            state.currentResult =
              newSelection.length === 1
                ? state.results.find(r => r.id === newSelection[0]) || null
                : null;
          }),

        selectAll: () =>
          set(state => {
            state.selectedResults = state.results.map(r => r.id);
          }),

        setCurrentResult: result =>
          set(state => {
            state.currentResult = result;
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
        name: 'results-store',
        partialize: state => ({
          filter: state.filter,
          pageSize: state.pageSize,
        }),
      },
    ),
    { name: 'ResultsStore' },
  ),
);

// Selection Hooks
export const useResultsSelection = () =>
  useResultsStore(state => ({
    selectedResults: state.selectedResults,
    selectResult: state.selectResult,
    selectMultiple: state.selectMultiple,
    clearSelection: state.clearSelection,
    toggleSelection: state.toggleSelection,
    selectAll: state.selectAll,
  }));

export const useResultsActions = () =>
  useResultsStore(state => ({
    setResults: state.setResults,
    addResult: state.addResult,
    updateResult: state.updateResult,
    removeResult: state.removeResult,
    clearResults: state.clearResults,
    setLoading: state.setLoading,
    setError: state.setError,
    setFilter: state.setFilter,
    resetFilter: state.resetFilter,
    setTotalCount: state.setTotalCount,
    setMetrics: state.setMetrics,
    setPageSize: state.setPageSize,
  }));

export const useResultsData = () =>
  useResultsStore(state => ({
    results: state.results,
    currentResult: state.currentResult,
    totalCount: state.totalCount,
    metrics: state.metrics,
    loading: state.loading,
    error: state.error,
  }));

export default useResultsStore;
