import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

import type { Error, ErrorFilter, ErrorMetrics } from '../types/errors.types';

// ===============================
// INTERFACES DEL STORE
// ===============================
interface ErrorsState {
  // Estado principal
  errors: Error[];
  selectedErrors: number[];
  currentError: Error | null;

  // Estados de UI
  loading: boolean;
  error: string | null;

  // Filtros y paginación
  filter: ErrorFilter;
  totalCount: number;

  // Métricas
  metrics: ErrorMetrics | null;

  // Configuración
  pageSize: number;
}

interface ErrorsActions {
  // Acciones de datos
  setErrors: (errors: Error[]) => void;
  addError: (error: Error) => void;
  updateError: (id: number, updates: Partial<Error>) => void;
  removeError: (id: number) => void;
  clearErrors: () => void;

  // Selección
  selectError: (id: number) => void;
  selectMultiple: (ids: number[]) => void;
  clearSelection: () => void;
  toggleSelection: (id: number) => void;
  selectAll: () => void;

  // Error actual
  setCurrentError: (error: Error | null) => void;

  // Estados de UI
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;

  // Filtros
  setFilter: (filter: Partial<ErrorFilter>) => void;
  clearFilter: () => void;
  setTotalCount: (count: number) => void;

  // Métricas
  setMetrics: (metrics: ErrorMetrics) => void;

  // Configuración
  setPageSize: (size: number) => void;
}

type ErrorsStore = ErrorsState & ErrorsActions;

// ===============================
// ESTADO INICIAL
// ===============================
const initialState: ErrorsState = {
  errors: [],
  selectedErrors: [],
  currentError: null,

  loading: false,
  error: null,

  filter: {},
  totalCount: 0,

  metrics: null,

  pageSize: 20,
};

// ===============================
// STORE PRINCIPAL
// ===============================
export const useErrorsStore = create<ErrorsStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // Acciones de datos
        setErrors: errors => set({ errors }),

        addError: error =>
          set(state => ({
            errors: [...state.errors, error],
          })),

        updateError: (id, updates) =>
          set(state => ({
            errors: state.errors.map(error => (error.id === id ? { ...error, ...updates } : error)),
          })),

        removeError: id =>
          set(state => ({
            errors: state.errors.filter(error => error.id !== id),
            selectedErrors: state.selectedErrors.filter(selectedId => selectedId !== id),
          })),

        clearErrors: () =>
          set({
            errors: [],
            selectedErrors: [],
            currentError: null,
            totalCount: 0,
          }),

        // Selección
        selectError: id =>
          set({
            selectedErrors: [id],
            currentError: get().errors.find(error => error.id === id) || null,
          }),

        selectMultiple: ids =>
          set({
            selectedErrors: ids,
            currentError: null,
          }),

        clearSelection: () =>
          set({
            selectedErrors: [],
            currentError: null,
          }),

        toggleSelection: id =>
          set(state => {
            const isSelected = state.selectedErrors.includes(id);
            const newSelection = isSelected
              ? state.selectedErrors.filter(selectedId => selectedId !== id)
              : [...state.selectedErrors, id];

            return {
              selectedErrors: newSelection,
              currentError:
                newSelection.length === 1
                  ? state.errors.find(error => error.id === newSelection[0]) || null
                  : null,
            };
          }),

        selectAll: () =>
          set(state => ({
            selectedErrors: state.errors.map(error => error.id),
          })),

        // Error actual
        setCurrentError: error => set({ currentError: error }),

        // Estados de UI
        setLoading: loading => set({ loading }),
        setError: error => set({ error }),

        // Filtros
        setFilter: newFilter =>
          set(state => ({
            filter: { ...state.filter, ...newFilter },
          })),

        clearFilter: () => set({ filter: {} }),
        setTotalCount: totalCount => set({ totalCount }),

        // Métricas
        setMetrics: metrics => set({ metrics }),

        // Configuración
        setPageSize: pageSize => set({ pageSize }),
      }),
      {
        name: 'errors-store',
        partialize: state => ({
          filter: state.filter,
          pageSize: state.pageSize,
        }),
      },
    ),
    { name: 'ErrorsStore' },
  ),
);

// ===============================
// HOOKS DERIVADOS
// ===============================
export const useErrorsData = () =>
  useErrorsStore(state => ({
    errors: state.errors,
    totalCount: state.totalCount,
    loading: state.loading,
    error: state.error,
  }));

export const useErrorsSelection = () =>
  useErrorsStore(state => ({
    selectedErrors: state.selectedErrors,
    currentError: state.currentError,
    selectError: state.selectError,
    selectMultiple: state.selectMultiple,
    clearSelection: state.clearSelection,
    toggleSelection: state.toggleSelection,
    selectAll: state.selectAll,
  }));

export const useErrorsFilter = () =>
  useErrorsStore(state => ({
    filter: state.filter,
    setFilter: state.setFilter,
    clearFilter: state.clearFilter,
    pageSize: state.pageSize,
    setPageSize: state.setPageSize,
  }));

export const useErrorsMetrics = () =>
  useErrorsStore(state => ({
    metrics: state.metrics,
    setMetrics: state.setMetrics,
  }));

// ===============================
// SELECTORES AVANZADOS
// ===============================
export const selectErrorsByResultId = (resultId: number) =>
  useErrorsStore.getState().errors.filter(error => error.resultId === resultId);

export const selectErrorsByCode = (errorCode: string) =>
  useErrorsStore.getState().errors.filter(error => error.errorCode === errorCode);

export const selectErrorsByWCAG = (wcagCriterionId: number) =>
  useErrorsStore.getState().errors.filter(error => error.wcagCriterionId === wcagCriterionId);

export const selectErrorsGroupedByCode = () => {
  const errors = useErrorsStore.getState().errors;
  return errors.reduce(
    (acc, error) => {
      const code = error.errorCode;
      if (!acc[code]) {
        acc[code] = [];
      }
      acc[code].push(error);
      return acc;
    },
    {} as Record<string, Error[]>,
  );
};

export const selectErrorsGroupedByLocation = () => {
  const errors = useErrorsStore.getState().errors;
  return errors.reduce(
    (acc, error) => {
      const location = error.location || 'Unknown';
      if (!acc[location]) {
        acc[location] = [];
      }
      acc[location].push(error);
      return acc;
    },
    {} as Record<string, Error[]>,
  );
};

export const selectErrorsGroupedByResult = () => {
  const errors = useErrorsStore.getState().errors;
  return errors.reduce(
    (acc, error) => {
      const resultId = error.resultId.toString();
      if (!acc[resultId]) {
        acc[resultId] = [];
      }
      acc[resultId].push(error);
      return acc;
    },
    {} as Record<string, Error[]>,
  );
};

// ===============================
// UTILIDADES
// ===============================
export const getSelectedErrorsCount = () => useErrorsStore.getState().selectedErrors.length;

export const getSelectedErrorsData = () => {
  const state = useErrorsStore.getState();
  return state.errors.filter(error => state.selectedErrors.includes(error.id));
};

export const hasSelectedErrors = () => useErrorsStore.getState().selectedErrors.length > 0;

export const isErrorSelected = (id: number) =>
  useErrorsStore.getState().selectedErrors.includes(id);

export const getFilteredErrorsCount = () => {
  const { errors, filter } = useErrorsStore.getState();

  if (Object.keys(filter).length === 0) {
    return errors.length;
  }

  return errors.filter(error => {
    if (filter.resultId && error.resultId !== filter.resultId) return false;
    if (filter.wcagCriterionId && error.wcagCriterionId !== filter.wcagCriterionId) return false;
    if (filter.errorCode && !error.errorCode.toLowerCase().includes(filter.errorCode.toLowerCase()))
      return false;
    if (
      filter.location &&
      error.location &&
      !error.location.toLowerCase().includes(filter.location.toLowerCase())
    )
      return false;
    if (filter.search) {
      const searchTerm = filter.search.toLowerCase();
      return (
        error.description?.toLowerCase().includes(searchTerm) ||
        error.message?.toLowerCase().includes(searchTerm) ||
        error.errorCode.toLowerCase().includes(searchTerm) ||
        error.location?.toLowerCase().includes(searchTerm)
      );
    }
    return true;
  }).length;
};

export const getErrorsSummary = () => {
  const errors = useErrorsStore.getState().errors;

  const totalErrors = errors.length;
  const errorsByCode = errors.reduce(
    (acc, error) => {
      acc[error.errorCode] = (acc[error.errorCode] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const errorsByResult = errors.reduce(
    (acc, error) => {
      const resultId = error.resultId.toString();
      acc[resultId] = (acc[resultId] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const mostCommonError = Object.entries(errorsByCode).sort(([, a], [, b]) => b - a)[0];

  return {
    total: totalErrors,
    byCode: errorsByCode,
    byResult: errorsByResult,
    mostCommon: mostCommonError
      ? {
          code: mostCommonError[0],
          count: mostCommonError[1],
        }
      : null,
  };
};
