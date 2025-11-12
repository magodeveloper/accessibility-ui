/**
 * @fileoverview Sistema de Filtrado Avanzado para Resultados de Análisis de Accesibilidad
 *
 * @module components/analysis/results/ResultsFilters
 *
 * @description
 * Componente interactivo que proporciona capacidades de filtrado multicriteria para los
 * resultados de análisis de accesibilidad web. Permite filtrar errores por nivel de impacto,
 * herramienta de análisis y búsqueda textual, con interfaz expandible/colapsable.
 *
 * **Arquitectura del componente:**
 * ```
 * ResultsFilters
 * ├── Header (siempre visible)
 * │   ├── Botón expandir/colapsar
 * │   ├── Badge de filtros activos
 * │   ├── Contador de resultados filtrados
 * │   └── Botón "Limpiar filtros"
 * └── Panel de filtros (expandible)
 *     ├── Búsqueda por texto
 *     ├── Filtro por nivel de impacto (4 opciones)
 *     └── Filtro por herramienta (2 opciones)
 * ```
 *
 * **Características principales:**
 * - **Filtrado multicriteria**: Combina búsqueda textual + impacto + herramienta
 * - **Interfaz expandible**: Panel colapsable para ahorrar espacio
 * - **Estado reactivo**: Actualización inmediata al cambiar filtros
 * - **Contador de resultados**: Muestra filtrados/total en tiempo real
 * - **Badge de filtros activos**: Indicador visual de cantidad de filtros aplicados
 * - **Reset rápido**: Botón para limpiar todos los filtros instantáneamente
 * - **Estilo visual por impacto**: Colores semánticos (rojo/naranja/amarillo/azul)
 * - **Accesibilidad**: Labels, ARIA attributes, navegación por teclado
 *
 * **Tipos de filtros disponibles:**
 *
 * | Filtro | Tipo | Valores Posibles | Comportamiento |
 * |--------|------|------------------|----------------|
 * | **Nivel de Impacto** | Multi-select | critical, serious, moderate, minor | OR lógico entre seleccionados |
 * | **Herramienta** | Multi-select | axe-core, equal-access | OR lógico entre seleccionadas |
 * | **Búsqueda** | Texto libre | Cualquier string | Busca en nombre de regla y descripción |
 *
 * **1. Filtro por Nivel de Impacto**
 * - **Critical**: Errores críticos que bloquean accesibilidad (color rojo)
 * - **Serious**: Errores serios con impacto significativo (color naranja)
 * - **Moderate**: Errores moderados que afectan usabilidad (color amarillo)
 * - **Minor**: Errores menores con impacto limitado (color azul)
 * - Comportamiento: Multi-selección con OR lógico (muestra errores que coincidan con cualquiera)
 * - UI: Botones tipo chip con colores distintivos, checkmark cuando está seleccionado
 *
 * **2. Filtro por Herramienta**
 * - **Axe Core**: Motor de testing de Deque Systems
 * - **IBM Equal Access**: Motor de testing de IBM Accessibility
 * - Comportamiento: Multi-selección con OR lógico
 * - UI: Botones tipo chip color morado cuando seleccionado
 *
 * **3. Búsqueda por Texto**
 * - Campo de texto libre con icono de búsqueda
 * - Busca en: nombre de regla (id), descripción (help), criterios WCAG
 * - Case-insensitive
 * - Actualización en tiempo real (sin debounce)
 * - Placeholder descriptivo para guiar al usuario
 *
/**
 * Lógica de filtrado:
 * ```
 * Resultado final =
 *   (búsqueda textual coincide)
 *   AND
 *   (impacto está en seleccionados OR sin filtro de impacto)
 *   AND
 *   (herramienta está en seleccionadas OR sin filtro de herramienta)
 * ```
 *
 * **Estados del componente:**
 * - `isExpanded`: Panel de filtros visible/oculto (default: false)
 * - `filters.impacts`: Array de niveles de impacto seleccionados
 * - `filters.tools`: Array de herramientas seleccionadas
 * - `filters.searchText`: String de búsqueda actual
 * - `activeFiltersCount`: Contador calculado de filtros activos (para badge)
 *
 * **Flujo de interacción:**
 * ```
 * 1. Usuario hace clic en "Filtros" → Panel se expande
 * 2. Usuario selecciona filtros → Estado local se actualiza
 * 3. updateFilters() se ejecuta → Notifica al componente padre
 * 4. Padre recibe FiltersState → Aplica lógica de filtrado
 * 5. Padre actualiza filteredItems → Se refleja en contador
 * ```
 *
 * **Ventajas del diseño:**
 * - Estado centralizado en este componente (single source of truth)
 * - Comunicación simple con padre vía callback único
 * - Padre responsable de lógica de filtrado (separación de concerns)
 * - UI reactiva con feedback inmediato
 * - Expandible/colapsable para optimizar espacio en pantalla
 *
 * @example
 * // Uso básico
 * ```tsx
 * import { ResultsFilters } from '@/components/analysis/results';
 *
 * function MyComponent() {
 *   const [filters, setFilters] = useState<FiltersState>({
 *     impacts: [],
 *     tools: [],
 *     searchText: ''
 *   });
 *
 *   return (
 *     <ResultsFilters
 *       onFilterChange={setFilters}
 *       totalItems={150}
 *       filteredItems={45}
 *     />
 *   );
 * }
 * ```
 *
 * @example
 * // Con lógica de filtrado
 * ```tsx
 * const [filters, setFilters] = useState<FiltersState>({
 *   impacts: [],
 *   tools: [],
 *   searchText: ''
 * });
 *
 * const filteredErrors = useMemo(() => {
 *   return errors.filter(error => {
 *     // Filtro de búsqueda
 *     if (filters.searchText && !error.help.toLowerCase().includes(filters.searchText.toLowerCase())) {
 *       return false;
 *     }
 *     // Filtro de impacto
 *     if (filters.impacts.length > 0 && !filters.impacts.includes(error.impact)) {
 *       return false;
 *     }
 *     // Filtro de herramienta
 *     if (filters.tools.length > 0 && !filters.tools.includes(error.tool)) {
 *       return false;
 *     }
 *     return true;
 *   });
 * }, [errors, filters]);
 *
 * <ResultsFilters
 *   onFilterChange={setFilters}
 *   totalItems={errors.length}
 *   filteredItems={filteredErrors.length}
 * />
 * ```
 *
 * @dependencies
 * - **react**: useState para estado local del componente
 * - **@/types/analysis.types**: GatewayImpactLevel type definition
 *
 * @performance
 * - Renderizado: Ligero (~267 líneas, solo UI)
 * - Re-renders: Solo cuando cambia isExpanded o filters
 * - Sin debounce en búsqueda (actualización inmediata)
 * - Cálculo de activeFiltersCount: O(1) - simple conteo
 *
 * @accessibility
 * - Label asociado a input de búsqueda (htmlFor="search")
 * - Botones con texto descriptivo (no solo iconos)
 * - Colores con suficiente contraste (WCAG AA)
 * - Checkmark visual (✓) para indicar selección
 * - Navegación por teclado funcional en todos los controles
 * - ARIA states implícitos en botones y checkboxes
 *
 * @technical
 * **Optimizaciones implementadas:**
 * - Estado local para evitar re-renders del padre en cada cambio
 * - Callback único (onFilterChange) en lugar de múltiples callbacks
 * - Cálculo de activeFiltersCount solo cuando cambia filters
 * - Clases de Tailwind CSS para estilos sin CSS adicional
 * - Iconos SVG inline (sin dependencia de librería de iconos)
 *
 * **Consideraciones de UX:**
 * - Panel colapsado por defecto para no ocupar espacio
 * - Badge de filtros activos visible incluso cuando está colapsado
 * - Contador de resultados siempre visible para orientación
 * - Botón "Limpiar filtros" solo aparece cuando hay filtros activos
 * - Colores semánticos consistentes con el resto de la aplicación
 * - Feedback visual inmediato al seleccionar/deseleccionar
 *
 * @see {@link FiltersState} Estado de filtros del componente
 * @see {@link ResultsFiltersProps} Props del componente
 * @see {@link AnalysisResults} Componente padre que usa los filtros
 *
 * @author Accessibility Team
 * @version 2.0.0 (Converted to Material-UI)
 * @since 2024-11-09
 * @updated 2025-11-11 - Converted from Tailwind to Material-UI
 */

import CheckIcon from '@mui/icons-material/Check';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  Button,
  Chip,
  Collapse,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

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
 * Configuración de impactos con colores de MUI
 */
const IMPACT_OPTIONS: Array<{
  value: GatewayImpactLevel;
  label: string;
  color: 'error' | 'warning' | 'info' | 'success';
}> = [
  { value: 'critical', label: 'Critical', color: 'error' },
  { value: 'serious', label: 'Serious', color: 'warning' },
  { value: 'moderate', label: 'Moderate', color: 'info' },
  { value: 'minor', label: 'Minor', color: 'success' },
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
  const { t } = useTranslation();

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
    <Paper elevation={1} sx={{ border: 1, borderColor: 'divider', borderRadius: 1 }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: 1,
          borderColor: 'divider',
          px: 3,
          py: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Button
            onClick={() => setIsExpanded(!isExpanded)}
            sx={{
              color: 'text.primary',
              fontWeight: 'semibold',
              textTransform: 'none',
              '&:hover': { color: 'text.secondary' },
            }}
            startIcon={
              <ChevronRightIcon
                sx={{
                  transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s',
                }}
              />
            }
            aria-label={isExpanded ? t('results.filters.collapse') : t('results.filters.expand')}
          >
            {t('results.filters.title')}
          </Button>
          {activeFiltersCount > 0 && (
            <Chip
              label={t('results.filters.activeCount', { count: activeFiltersCount })}
              size="small"
              color="primary"
              sx={{ fontWeight: 'bold', fontSize: '0.75rem' }}
            />
          )}
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="body2" color="text.secondary">
            {t('results.filters.showing', { filtered: filteredItems, total: totalItems })}
          </Typography>
          {activeFiltersCount > 0 && (
            <Button
              onClick={resetFilters}
              size="small"
              sx={{ textTransform: 'none', fontWeight: 'medium' }}
            >
              {t('results.filters.clearAll')}
            </Button>
          )}
        </Box>
      </Box>

      {/* Filtros expandibles */}
      <Collapse in={isExpanded}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, px: 3, py: 2 }}>
          {/* Búsqueda */}
          <Box>
            <Typography variant="body2" fontWeight="medium" color="text.primary" sx={{ mb: 1 }}>
              {t('results.filters.search.label')}
            </Typography>
            <TextField
              id="search"
              fullWidth
              size="small"
              value={filters.searchText}
              onChange={e => updateFilters({ searchText: e.target.value })}
              placeholder={t('results.filters.search.placeholder')}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: 'text.secondary' }} />
                    </InputAdornment>
                  ),
                },
              }}
            />
          </Box>

          {/* Filtro por impacto */}
          <Box>
            <Typography variant="body2" fontWeight="medium" color="text.primary" sx={{ mb: 1 }}>
              {t('results.filters.impact.label')}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {IMPACT_OPTIONS.map(option => {
                const isSelected = filters.impacts.includes(option.value);
                return (
                  <Chip
                    key={option.value}
                    label={t(`results.filters.impact.${option.value}`)}
                    onClick={() => toggleImpact(option.value)}
                    color={isSelected ? option.color : 'default'}
                    variant={isSelected ? 'filled' : 'outlined'}
                    icon={isSelected ? <CheckIcon /> : undefined}
                    sx={{
                      fontWeight: 'medium',
                      cursor: 'pointer',
                    }}
                  />
                );
              })}
            </Box>
          </Box>

          {/* Filtro por herramienta */}
          <Box>
            <Typography variant="body2" fontWeight="medium" color="text.primary" sx={{ mb: 1 }}>
              {t('results.filters.tool.label')}
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
              {TOOL_OPTIONS.map(option => {
                const isSelected = filters.tools.includes(option.value);
                return (
                  <Chip
                    key={option.value}
                    label={
                      option.value === 'axe-core'
                        ? t('results.filters.tool.axeCore')
                        : t('results.filters.tool.equalAccess')
                    }
                    onClick={() => toggleTool(option.value)}
                    color={isSelected ? 'secondary' : 'default'}
                    variant={isSelected ? 'filled' : 'outlined'}
                    icon={isSelected ? <CheckIcon /> : undefined}
                    sx={{
                      fontWeight: 'medium',
                      cursor: 'pointer',
                    }}
                  />
                );
              })}
            </Box>
          </Box>
        </Box>
      </Collapse>
    </Paper>
  );
}
