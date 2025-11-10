/**
 * @file ResultsFilters.tsx
 * @description Panel de filtros avanzados para resultados de análisis
 *
 * @component ResultsFilters
 * @description Sistema de filtros con:
 * - Filtro por nivel de impacto (critical, serious, moderate, minor)
 * - Filtro por herramienta (axe-core, equal-access)
 * - Búsqueda por texto
 * - Botón de reset
 *
 * @example
 * ```tsx
 * <ResultsFilters
 *   onFilterChange={(filters) => setFilters(filters)}
 *   totalItems={150}
 *   filteredItems={45}
 * />
 * ```
 *
 * @created 2025-11-09
 * @author Accessibility Analysis Team
 */

import { useState } from 'react';

import type { GatewayImpactLevel } from '@/types/analysis.types';

/**
 * Estructura de filtros
 */
export interface FiltersState {
  /** Niveles de impacto seleccionados */
  impacts: GatewayImpactLevel[];
  /** Herramientas seleccionadas */
  tools: Array<'axe-core' | 'equal-access'>;
  /** Texto de búsqueda */
  searchText: string;
}

/**
 * Props para ResultsFilters
 */
export interface ResultsFiltersProps {
  /** Callback cuando cambian los filtros */
  onFilterChange: (filters: FiltersState) => void;
  /** Total de items sin filtrar */
  totalItems: number;
  /** Items después de aplicar filtros */
  filteredItems: number;
}

/**
 * Configuración de impactos
 */
const IMPACT_OPTIONS: Array<{ value: GatewayImpactLevel; label: string; color: string }> = [
  { value: 'critical', label: 'Critical', color: 'bg-red-600 text-white' },
  { value: 'serious', label: 'Serious', color: 'bg-orange-600 text-white' },
  { value: 'moderate', label: 'Moderate', color: 'bg-yellow-500 text-white' },
  { value: 'minor', label: 'Minor', color: 'bg-blue-500 text-white' },
];

/**
 * Configuración de herramientas
 */
const TOOL_OPTIONS: Array<{ value: 'axe-core' | 'equal-access'; label: string }> = [
  { value: 'axe-core', label: 'Axe Core' },
  { value: 'equal-access', label: 'IBM Equal Access' },
];

/**
 * Componente de filtros
 */
export function ResultsFilters({
  onFilterChange,
  totalItems,
  filteredItems,
}: Readonly<ResultsFiltersProps>) {
  const [filters, setFilters] = useState<FiltersState>({
    impacts: [],
    tools: [],
    searchText: '',
  });

  const [isExpanded, setIsExpanded] = useState(false);

  /**
   * Actualiza filtros y notifica al padre
   */
  const updateFilters = (newFilters: Partial<FiltersState>) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);
    onFilterChange(updated);
  };

  /**
   * Toggle impact filter
   */
  const toggleImpact = (impact: GatewayImpactLevel) => {
    const impacts = filters.impacts.includes(impact)
      ? filters.impacts.filter(i => i !== impact)
      : [...filters.impacts, impact];
    updateFilters({ impacts });
  };

  /**
   * Toggle tool filter
   */
  const toggleTool = (tool: 'axe-core' | 'equal-access') => {
    const tools = filters.tools.includes(tool)
      ? filters.tools.filter(t => t !== tool)
      : [...filters.tools, tool];
    updateFilters({ tools });
  };

  /**
   * Reset todos los filtros
   */
  const resetFilters = () => {
    const emptyFilters: FiltersState = {
      impacts: [],
      tools: [],
      searchText: '',
    };
    setFilters(emptyFilters);
    onFilterChange(emptyFilters);
  };

  /**
   * Cuenta filtros activos
   */
  const activeFiltersCount =
    filters.impacts.length + filters.tools.length + (filters.searchText ? 1 : 0);

  return (
    <div className="rounded-lg border border-gray-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-2 font-semibold text-gray-900 hover:text-gray-700"
          >
            <svg
              className={`h-5 w-5 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            Filtros
          </button>
          {activeFiltersCount > 0 && (
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">
              {activeFiltersCount} activos
            </span>
          )}
        </div>

        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            Mostrando <strong>{filteredItems}</strong> de <strong>{totalItems}</strong>
          </span>
          {activeFiltersCount > 0 && (
            <button
              onClick={resetFilters}
              className="text-sm font-medium text-blue-600 hover:text-blue-800"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      </div>

      {/* Filtros expandibles */}
      {isExpanded && (
        <div className="space-y-6 px-6 py-4">
          {/* Búsqueda */}
          <div>
            <label htmlFor="search" className="block text-sm font-medium text-gray-700">
              Buscar
            </label>
            <div className="relative mt-2">
              <input
                type="text"
                id="search"
                value={filters.searchText}
                onChange={e => updateFilters({ searchText: e.target.value })}
                placeholder="Buscar por nombre de regla, descripción..."
                className="w-full rounded-md border border-gray-300 px-4 py-2 pl-10 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
              <svg
                className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>

          {/* Filtro por impacto */}
          <div>
            <p className="block text-sm font-medium text-gray-700">Nivel de Impacto</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {IMPACT_OPTIONS.map(option => {
                const isSelected = filters.impacts.includes(option.value);
                return (
                  <button
                    key={option.value}
                    onClick={() => toggleImpact(option.value)}
                    className={`
                      rounded-full px-3 py-1 text-sm font-medium transition-all
                      ${
                        isSelected
                          ? option.color
                          : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                      }
                    `}
                  >
                    {option.label}
                    {isSelected && ' ✓'}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtro por herramienta */}
          <div>
            <p className="block text-sm font-medium text-gray-700">Herramienta</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {TOOL_OPTIONS.map(option => {
                const isSelected = filters.tools.includes(option.value);
                return (
                  <button
                    key={option.value}
                    onClick={() => toggleTool(option.value)}
                    className={`
                      rounded-full px-3 py-1 text-sm font-medium transition-all
                      ${
                        isSelected
                          ? 'bg-purple-600 text-white'
                          : 'border border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                      }
                    `}
                  >
                    {option.label}
                    {isSelected && ' ✓'}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
