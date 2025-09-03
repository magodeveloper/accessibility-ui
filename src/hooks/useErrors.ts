import { useCallback } from 'react';

import { useErrorsStore } from '../store/errorsStore';
import type { ErrorFilter } from '../types/errors.types';

// Query Keys para futuro uso con React Query
export const errorKeys = {
  all: ['errors'] as const,
  lists: () => [...errorKeys.all, 'list'] as const,
  list: (filters: ErrorFilter) => [...errorKeys.lists(), filters] as const,
  details: () => [...errorKeys.all, 'detail'] as const,
  detail: (id: number) => [...errorKeys.details(), id] as const,
  metrics: () => [...errorKeys.all, 'metrics'] as const,
};

// Hook para acceso al store de errores
export const useErrors = () => {
  return useErrorsStore();
};

// Hook para filtros de errores
export const useErrorFilters = () => {
  const { filter, setFilter } = useErrorsStore();

  const resetFilter = useCallback(() => {
    setFilter({
      search: '',
      resultId: undefined,
      wcagCriterionId: undefined,
      errorCode: undefined,
      location: undefined,
      page: 1,
      limit: 10,
    });
  }, [setFilter]);

  return {
    filter,
    setFilter,
    resetFilter,
    hasActiveFilters: Object.entries(filter).some(([key, value]) => {
      if (key === 'page' || key === 'limit' || key === 'sortOrder') return false;
      return value !== undefined && value !== null && value !== '';
    }),
  };
};

// Hook para selección de errores
export const useErrorSelection = () => {
  const {
    selectedErrors,
    selectError,
    selectMultiple,
    clearSelection,
    toggleSelection,
    selectAll,
    errors,
  } = useErrorsStore();

  return {
    selectedErrors,
    selectError,
    selectMultiple,
    clearSelection,
    toggleSelection,
    selectAll: () => selectAll(),
    hasSelection: selectedErrors.length > 0,
    totalSelected: selectedErrors.length,
    canSelectAll: errors.length > 0 && selectedErrors.length < errors.length,
  };
};

// Hook para métricas de errores
export const useErrorMetrics = () => {
  const { metrics } = useErrorsStore();

  return {
    metrics,
    hasMetrics: metrics !== null,
    totalErrors: metrics?.totalErrors ?? 0,
    errorsByCode: metrics?.errorsByCode ?? {},
    errorsByResult: metrics?.errorsByResult ?? {},
    mostCommonCode: metrics?.mostCommonCode ?? '',
    mostCommonLocation: metrics?.mostCommonLocation ?? '',
  };
};

// Hook para gestión completa de errores
export const useErrorsManagement = () => {
  const store = useErrorsStore();
  const filters = useErrorFilters();
  const selection = useErrorSelection();
  const metrics = useErrorMetrics();

  return {
    // Estado del store
    ...store,

    // Filtros
    ...filters,

    // Selección
    ...selection,

    // Métricas
    ...metrics,

    // Utilidades adicionales
    hasErrors: store.errors.length > 0,
    isEmpty: store.errors.length === 0,
    isFiltered: filters.hasActiveFilters,
    hasResults: !store.loading && store.errors.length > 0,
    hasNoResults: !store.loading && store.errors.length === 0 && filters.hasActiveFilters,
  };
};

// Hook específico para el error actual
export const useCurrentError = () => {
  const { currentError, setCurrentError } = useErrorsStore();

  return {
    currentError,
    setCurrentError,
    hasCurrentError: currentError !== null,
    clearCurrentError: () => setCurrentError(null),
  };
};

// Hook para acciones básicas de errores (sin servicios)
export const useErrorActions = () => {
  const { addError, updateError, removeError, clearErrors, setLoading, setError } =
    useErrorsStore();

  return {
    addError,
    updateError,
    removeError,
    clearErrors,
    setLoading,
    setError,
  };
};
