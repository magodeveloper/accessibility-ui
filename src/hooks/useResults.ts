import { useCallback } from 'react';

import { useResultsStore } from '../store/resultsStore';
import type { ResultFilter } from '../types/results.types';

// Query Keys para futuro uso con React Query
export const resultKeys = {
  all: ['results'] as const,
  lists: () => [...resultKeys.all, 'list'] as const,
  list: (filters: ResultFilter) => [...resultKeys.lists(), filters] as const,
  details: () => [...resultKeys.all, 'detail'] as const,
  detail: (id: number) => [...resultKeys.details(), id] as const,
  metrics: () => [...resultKeys.all, 'metrics'] as const,
};

// Hook para acceso al store de resultados
export const useResults = () => {
  return useResultsStore();
};

// Hook para filtros de resultados
export const useResultFilters = () => {
  const { filter, setFilter } = useResultsStore();

  const resetFilter = useCallback(() => {
    setFilter({
      search: '',
      analysisId: undefined,
      level: undefined,
      severity: undefined,
      wcagCriterionId: undefined,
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

// Hook para selección de resultados
export const useResultSelection = () => {
  const {
    selectedResults,
    selectResult,
    selectMultiple,
    clearSelection,
    toggleSelection,
    selectAll,
    results,
  } = useResultsStore();

  return {
    selectedResults,
    selectResult,
    selectMultiple,
    clearSelection,
    toggleSelection,
    selectAll: () => selectAll(),
    hasSelection: selectedResults.length > 0,
    totalSelected: selectedResults.length,
    canSelectAll: results.length > 0 && selectedResults.length < results.length,
  };
};

// Hook para métricas de resultados
export const useResultMetrics = () => {
  const { metrics } = useResultsStore();

  return {
    metrics,
    hasMetrics: metrics !== null,
    totalResults: metrics?.totalResults ?? 0,
    violationCount: metrics?.violationCount ?? 0,
    needsReviewCount: metrics?.needsReviewCount ?? 0,
    recommendationCount: metrics?.recommendationCount ?? 0,
    passCount: metrics?.passCount ?? 0,
    severityBreakdown: metrics?.severityBreakdown ?? {
      critical: 0,
      serious: 0,
      moderate: 0,
      minor: 0,
    },
    mostCommonLevel: metrics?.mostCommonLevel ?? '',
    mostCommonSeverity: metrics?.mostCommonSeverity ?? '',
  };
};

// Hook para gestión completa de resultados
export const useResultsManagement = () => {
  const store = useResultsStore();
  const filters = useResultFilters();
  const selection = useResultSelection();
  const metrics = useResultMetrics();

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
    hasResults: store.results.length > 0,
    isEmpty: store.results.length === 0,
    isFiltered: filters.hasActiveFilters,
    hasData: !store.loading && store.results.length > 0,
    hasNoData: !store.loading && store.results.length === 0 && filters.hasActiveFilters,
  };
};

// Hook específico para el resultado actual
export const useCurrentResult = () => {
  const { currentResult, setCurrentResult } = useResultsStore();

  return {
    currentResult,
    setCurrentResult,
    hasCurrentResult: currentResult !== null,
    clearCurrentResult: () => setCurrentResult(null),
  };
};

// Hook para acciones básicas de resultados (sin servicios)
export const useResultActions = () => {
  const { addResult, updateResult, removeResult, clearResults, setLoading, setError } =
    useResultsStore();

  return {
    addResult,
    updateResult,
    removeResult,
    clearResults,
    setLoading,
    setError,
  };
};
