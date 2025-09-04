import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import type { History, HistoryFilter } from '../types/history.types';

interface HistoryState {
  // Data state
  history: History[];
  filteredHistory: History[];
  recentHistory: History[];
  currentFilter: HistoryFilter | null;

  // Loading states
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;

  // Pagination
  currentPage: number;
  pageSize: number;
  totalItems: number;

  // Actions
  setHistory: (history: History[]) => void;
  addHistoryRecord: (record: History) => void;
  updateHistoryRecord: (id: number, record: Partial<History>) => void;
  removeHistoryRecord: (id: number) => void;
  clearHistory: () => void;

  // Filtered data actions
  setFilteredHistory: (history: History[]) => void;
  setRecentHistory: (history: History[]) => void;
  setCurrentFilter: (filter: HistoryFilter | null) => void;

  // Loading actions
  setLoading: (isLoading: boolean) => void;
  setCreating: (isCreating: boolean) => void;
  setUpdating: (isUpdating: boolean) => void;
  setDeleting: (isDeleting: boolean) => void;

  // Pagination actions
  setCurrentPage: (page: number) => void;
  setPageSize: (size: number) => void;
  setTotalItems: (total: number) => void;

  // Utility actions
  getHistoryByUserId: (userId: number) => History[];
  getHistoryByAnalysisId: (analysisId: number) => History[];
  getHistoryById: (id: number) => History | undefined;
  resetPagination: () => void;
}

export const useHistoryStore = create<HistoryState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        history: [],
        filteredHistory: [],
        recentHistory: [],
        currentFilter: null,

        // Loading states
        isLoading: false,
        isCreating: false,
        isUpdating: false,
        isDeleting: false,

        // Pagination
        currentPage: 1,
        pageSize: 10,
        totalItems: 0,

        // Data actions
        setHistory: (history: History[]) => set({ history }, false, 'setHistory'),

        addHistoryRecord: (record: History) =>
          set(state => ({ history: [...state.history, record] }), false, 'addHistoryRecord'),

        updateHistoryRecord: (id: number, updatedRecord: Partial<History>) =>
          set(
            state => ({
              history: state.history.map(record =>
                record.id === id ? { ...record, ...updatedRecord } : record,
              ),
            }),
            false,
            'updateHistoryRecord',
          ),

        removeHistoryRecord: (id: number) =>
          set(
            state => ({ history: state.history.filter(record => record.id !== id) }),
            false,
            'removeHistoryRecord',
          ),

        clearHistory: () =>
          set({ history: [], filteredHistory: [], recentHistory: [] }, false, 'clearHistory'),

        // Filtered data actions
        setFilteredHistory: (filteredHistory: History[]) =>
          set({ filteredHistory }, false, 'setFilteredHistory'),

        setRecentHistory: (recentHistory: History[]) =>
          set({ recentHistory }, false, 'setRecentHistory'),

        setCurrentFilter: (currentFilter: HistoryFilter | null) =>
          set({ currentFilter }, false, 'setCurrentFilter'),

        // Loading actions
        setLoading: (isLoading: boolean) => set({ isLoading }, false, 'setLoading'),
        setCreating: (isCreating: boolean) => set({ isCreating }, false, 'setCreating'),
        setUpdating: (isUpdating: boolean) => set({ isUpdating }, false, 'setUpdating'),
        setDeleting: (isDeleting: boolean) => set({ isDeleting }, false, 'setDeleting'),

        // Pagination actions
        setCurrentPage: (currentPage: number) => set({ currentPage }, false, 'setCurrentPage'),
        setPageSize: (pageSize: number) => set({ pageSize }, false, 'setPageSize'),
        setTotalItems: (totalItems: number) => set({ totalItems }, false, 'setTotalItems'),

        resetPagination: () => set({ currentPage: 1, totalItems: 0 }, false, 'resetPagination'),

        // Utility actions
        getHistoryByUserId: (userId: number): History[] => {
          return get().history.filter((record: History) => record.userId === userId);
        },

        getHistoryByAnalysisId: (analysisId: number): History[] => {
          return get().history.filter((record: History) => record.analysisId === analysisId);
        },

        getHistoryById: (id: number): History | undefined => {
          return get().history.find((record: History) => record.id === id);
        },
      }),
      {
        name: 'history-storage',
        partialize: state => ({
          // Solo persistir datos esenciales, no estados de loading
          currentFilter: state.currentFilter,
          currentPage: state.currentPage,
          pageSize: state.pageSize,
        }),
      },
    ),
    {
      name: 'history-store',
    },
  ),
);
