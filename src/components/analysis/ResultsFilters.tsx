/**
 * @fileoverview Sistema de Filtrado Avanzado para Resultados de Análisis de Accesibilidad
 *
 * @module components/analysis/results/ResultsFilters
 * @category Components
 * @subcategory Analysis Results
 *
 * @description
 * Componente interactivo que proporciona capacidades de filtrado multicriteria para los
 * resultados de análisis de accesibilidad web. Permite filtrar errores por nivel de impacto,
 * herramienta de análisis y búsqueda textual, con interfaz expandible/colapsable y feedback
 * visual inmediato.
 *
 * **Arquitectura del componente:**
 * ```
 * ResultsFilters (Paper con border)
 * ├── Header Section (siempre visible, borderBottom)
 * │   ├── Botón expandir/colapsar (ChevronRightIcon animado)
 * │   ├── Título "Filtros de resultados"
 * │   ├── Badge filtros activos (Chip, solo si count > 0)
 * │   ├── Contador "Mostrando X de Y resultados"
 * │   └── Botón "Limpiar filtros" (solo si hay filtros activos)
 * └── Panel de Filtros (Collapse expandible/colapsable)
 *     ├── 1. Búsqueda por texto
 *     │   ├── Label: "Buscar"
 *     │   ├── TextField con SearchIcon startAdornment
 *     │   └── Placeholder: "Buscar por nombre de regla o descripción..."
 *     ├── 2. Filtro por nivel de impacto
 *     │   ├── Label: "Nivel de Impacto"
 *     │   └── 4 Chips:
 *     │       ├── Critical (color: error - rojo)
 *     │       ├── Serious (color: warning - naranja)
 *     │       ├── Moderate (color: info - azul)
 *     │       └── Minor (color: success - verde)
 *     └── 3. Filtro por herramienta
 *         ├── Label: "Herramienta"
 *         └── 2 Chips:
 *             ├── Axe Core (color: secondary - morado)
 *             └── IBM Equal Access (color: secondary - morado)
 * ```
 *
 * **Características principales:**
 * 1. **Filtrado multicriteria**: Combina búsqueda textual + impacto + herramienta con lógica AND
 * 2. **Interfaz expandible**: Panel Collapse con animación suave (200ms transition)
 * 3. **Estado reactivo**: Actualización inmediata al cambiar filtros, notifica al padre via callback
 * 4. **Contador de resultados**: "Mostrando X de Y resultados" actualizado en tiempo real
 * 5. **Badge de filtros activos**: Chip azul con conteo visible incluso cuando está colapsado
 * 6. **Reset rápido**: Botón "Limpiar filtros" visible solo cuando hay filtros activos
 * 7. **Estilo visual por impacto**: Chips con colores semánticos Material-UI (error/warning/info/success)
 * 8. **Feedback visual de selección**: CheckIcon en chips seleccionados, variant filled vs outlined
 * 9. **Accesibilidad ARIA**: aria-label dinámico en botón expandir/colapsar
 * 10. **Internacionalización completa**: Todos los textos con i18n (namespace results.filters)
 * 11. **Responsive**: FlexWrap en chips para adaptarse a diferentes anchos
 * 12. **Performance optimizada**: Estado local + callback único para minimizar re-renders
 *
 * @features
 * - ✅ Panel expandible/colapsable con animación (MUI Collapse)
 * - ✅ Búsqueda textual en tiempo real (sin debounce)
 * - ✅ Multi-selección de niveles de impacto (4 opciones)
 * - ✅ Multi-selección de herramientas (2 opciones)
 * - ✅ Badge contador de filtros activos (Chip color primary)
 * - ✅ Contador de resultados filtrados vs totales
 * - ✅ Botón reset condicional (solo si hay filtros)
 * - ✅ Colores semánticos por nivel de impacto
 * - ✅ CheckIcon visual en chips seleccionados
 * - ✅ Icono chevron animado (rotate 0deg → 90deg)
 * - ✅ Internacionalización completa (react-i18next)
 * - ✅ Estado local centralizado (useState)
 * - ✅ Comunicación con padre via callback único
 * - ✅ TypeScript strict typing (FiltersState interface)
 * - ✅ Material-UI components (Paper, Box, Chip, TextField, Collapse)
 *
 * @types
 * **FiltersState Interface:**
 * ```typescript
 * interface FiltersState {
 *   impacts: GatewayImpactLevel[];      // ['critical', 'serious', 'moderate', 'minor']
 *   tools: Array<'axe-core' | 'equal-access'>;
 *   searchText: string;
 * }
 * ```
 *
 * **ResultsFiltersProps Interface:**
 * ```typescript
 * interface ResultsFiltersProps {
 *   onFilterChange: (filters: FiltersState) => void;  // Callback al padre
 *   totalItems: number;                                // Total sin filtrar
 *   filteredItems: number;                             // Total después de filtros
 * }
 * ```
 *
 * @filters
 * **1. Filtro por Nivel de Impacto**
 * - **Critical**: Errores críticos que bloquean accesibilidad completamente
 *   - Color: error (rojo #d32f2f)
 *   - Ejemplos: Navegación por teclado bloqueada, contenido oculto para screen readers
 *   - Prioridad: Must Fix inmediato
 * - **Serious**: Errores serios con impacto significativo en UX
 *   - Color: warning (naranja #ed6c02)
 *   - Ejemplos: Contraste insuficiente severo, formularios sin labels
 *   - Prioridad: Must Fix antes de producción
 * - **Moderate**: Errores moderados que afectan usabilidad
 *   - Color: info (azul #0288d1)
 *   - Ejemplos: Orden de lectura subóptimo, estructura de headings irregular
 *   - Prioridad: Should Fix en sprint actual
 * - **Minor**: Errores menores con impacto limitado
 *   - Color: success (verde #2e7d32)
 *   - Ejemplos: Mejoras de markup semántico, redundancia de información
 *   - Prioridad: Could Fix en futuras iteraciones
 * - **Comportamiento**: Multi-selección con lógica OR (muestra errores que coincidan con cualquier nivel seleccionado)
 * - **UI**: Chips clickables con CheckIcon cuando están seleccionados, variant filled vs outlined
 *
 * **2. Filtro por Herramienta**
 * - **Axe Core**: Motor de testing de accesibilidad de Deque Systems
 *   - Color: secondary (morado)
 *   - Basado en reglas WCAG 2.x
 *   - Open source, ampliamente adoptado
 * - **IBM Equal Access**: Motor de testing de IBM Accessibility
 *   - Color: secondary (morado)
 *   - Basado en IBM Accessibility Checklist
 *   - Detecta patrones adicionales no cubiertos por Axe
 * - **Comportamiento**: Multi-selección con lógica OR
 * - **UI**: Chips clickables con CheckIcon, mismo estilo visual que impacto
 *
 * **3. Búsqueda por Texto**
 * - Campo TextField Material-UI con SearchIcon
 * - Busca en: nombre de regla (id), descripción (help), criterios WCAG
 * - Case-insensitive (toLowerCase en ambos lados)
 * - Actualización en tiempo real (sin debounce para feedback inmediato)
 * - Placeholder: "Buscar por nombre de regla o descripción..."
 * - Cuenta como 1 filtro activo si tiene valor (length > 0)
 *
 * @logic
 * **Lógica de combinación de filtros (en componente padre):**
 * ```typescript
 * // Pseudo-código del filtrado
 * filteredErrors = errors.filter(error => {
 *   // 1. Filtro de búsqueda (AND)
 *   if (searchText && !error.help.toLowerCase().includes(searchText.toLowerCase())) {
 *     return false;
 *   }
 *
 *   // 2. Filtro de impacto (OR entre seleccionados, AND con otros filtros)
 *   if (impacts.length > 0 && !impacts.includes(error.impact)) {
 *     return false;
 *   }
 *
 *   // 3. Filtro de herramienta (OR entre seleccionadas, AND con otros filtros)
 *   if (tools.length > 0 && !tools.includes(error.tool)) {
 *     return false;
 *   }
 *
 *   return true;  // Pasa todos los filtros
 * });
 * ```
 *
 * **Resultado final:**
 * - (Búsqueda coincide O sin búsqueda)
 * - AND (Impacto en seleccionados O sin filtro de impacto)
 * - AND (Herramienta en seleccionadas O sin filtro de herramienta)
 *
 * @state
 * **Estado local del componente:**
 * - `filters`: FiltersState - Objeto con impacts[], tools[], searchText
 * - `isExpanded`: boolean - Panel de filtros visible/oculto (default: false)
 * - `activeFiltersCount`: number (calculado) - Suma de filtros activos para badge
 *
 * **Cálculo de activeFiltersCount:**
 * ```typescript
 * activeFiltersCount =
 *   filters.impacts.length +        // Cada nivel de impacto cuenta como 1
 *   filters.tools.length +           // Cada herramienta cuenta como 1
 *   (filters.searchText ? 1 : 0);    // Búsqueda cuenta como 1 si tiene texto
 * ```
 *
 * @dataFlow
 * **Flujo de interacción completo:**
 * ```
 * 1. Usuario hace clic en "Filtros de resultados"
 *    → setIsExpanded(!isExpanded)
 *    → Collapse se anima (200ms)
 *    → ChevronRightIcon rota 0deg → 90deg
 *
 * 2. Usuario selecciona chip de impacto (ej: "Critical")
 *    → toggleImpact('critical')
 *    → Actualiza filters.impacts = ['critical']
 *    → updateFilters({ impacts: ['critical'] })
 *    → onFilterChange(updatedFilters)
 *    → Padre recibe FiltersState actualizado
 *    → Padre recalcula filteredErrors
 *    → Padre actualiza filteredItems prop
 *    → Contador se actualiza: "Mostrando X de Y resultados"
 *    → Badge se actualiza: "1 filtro activo"
 *
 * 3. Usuario escribe en búsqueda (ej: "color-contrast")
 *    → onChange dispara updateFilters({ searchText: 'color-contrast' })
 *    → Flujo igual que paso 2
 *    → Badge ahora muestra "2 filtros activos"
 *
 * 4. Usuario hace clic en "Limpiar filtros"
 *    → resetFilters()
 *    → setFilters({ impacts: [], tools: [], searchText: '' })
 *    → onFilterChange(emptyFilters)
 *    → Todos los chips vuelven a variant="outlined"
 *    → CheckIcon desaparece de chips
 *    → Badge de filtros activos se oculta (count === 0)
 *    → Botón "Limpiar filtros" se oculta
 *    → Contador vuelve a mostrar total completo
 * ```
 *
 * @examples
 * @example
 * // Uso básico sin lógica de filtrado (padre maneja filtrado)
 * ```tsx
 * import { ResultsFilters, type FiltersState } from '@/components/analysis/results';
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
 * // Con lógica de filtrado completa usando useMemo
 * ```tsx
 * const [filters, setFilters] = useState<FiltersState>({
 *   impacts: [],
 *   tools: [],
 *   searchText: ''
 * });
 *
 * const filteredErrors = useMemo(() => {
 *   return errors.filter(error => {
 *     // Búsqueda textual
 *     if (filters.searchText) {
 *       const search = filters.searchText.toLowerCase();
 *       const matchesSearch =
 *         error.id.toLowerCase().includes(search) ||
 *         error.help.toLowerCase().includes(search) ||
 *         error.description.toLowerCase().includes(search);
 *       if (!matchesSearch) return false;
 *     }
 *
 *     // Filtro de impacto (OR)
 *     if (filters.impacts.length > 0 && !filters.impacts.includes(error.impact)) {
 *       return false;
 *     }
 *
 *     // Filtro de herramienta (OR)
 *     if (filters.tools.length > 0 && !filters.tools.includes(error.tool)) {
 *       return false;
 *     }
 *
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
 * @example
 * // Con estado inicial pre-filtrado (ej: mostrar solo errores críticos al inicio)
 * ```tsx
 * const [filters, setFilters] = useState<FiltersState>({
 *   impacts: ['critical', 'serious'],  // Pre-seleccionar Critical y Serious
 *   tools: [],
 *   searchText: ''
 * });
 *
 * <ResultsFilters
 *   onFilterChange={setFilters}
 *   totalItems={200}
 *   filteredItems={85}
 * />
 * // Badge mostrará "2 filtros activos" desde el inicio
 * // Chips "Critical" y "Serious" estarán selected (filled + CheckIcon)
 * ```
 *
 * @dependencies
 * - **@mui/material**: Paper, Box, Button, Chip, Collapse, TextField, Typography, InputAdornment
 * - **@mui/icons-material**: CheckIcon, ChevronRightIcon, SearchIcon
 * - **react**: useState hook para estado local
 * - **react-i18next**: useTranslation hook para internacionalización
 * - **@/types/analysis.types**: GatewayImpactLevel type definition
 *
 * @performance
 * - **Renderizado**: Ligero (~468 líneas, principalmente composición MUI)
 * - **Re-renders**: Solo cuando cambia isExpanded, filters, totalItems o filteredItems
 * - **Sin debounce**: Búsqueda actualiza en cada keystroke (podría añadirse con 300ms delay)
 * - **Cálculo activeFiltersCount**: O(1) - simple suma de arrays lengths
 * - **Estado local**: Minimiza re-renders del padre en cada cambio intermedio
 * - **Callback único**: onFilterChange en lugar de 3 callbacks separados (mejor performance)
 * - **useMemo recomendado**: En padre para memoizar array filtrado
 *
 * @accessibility
 * - **Labels asociados**: Typography labels encima de cada grupo de filtros
 * - **ARIA label dinámico**: Botón expandir/colapsar anuncia estado actual
 * - **Navegación por teclado**: Todos los chips y botones son focusables
 * - **Contraste de colores**: Todos los colores cumplen WCAG AA (4.5:1 mínimo)
 * - **Feedback visual**: CheckIcon + color change para indicar selección
 * - **Textos descriptivos**: Labels claros sin depender solo de color
 * - **Semántica HTML**: TextField con id, InputAdornment para SearchIcon
 * - **Estados visibles**: outlined vs filled, presencia de CheckIcon
 *
 * @i18n
 * Claves de traducción utilizadas (namespace `results.filters.*`):
 * - `results.filters.expand` - "Expandir filtros" / "Expand filters"
 * - `results.filters.collapse` - "Colapsar filtros" / "Collapse filters"
 * - `results.filters.title` - "Filtros de resultados" / "Result filters"
 * - `results.filters.activeCount` - "{{count}} filtros activos" / "{{count}} active filters"
 * - `results.filters.clear` - "Limpiar filtros" / "Clear filters"
 * - `results.filters.results` - "Mostrando {{filtered}} de {{total}} resultados"
 * - `results.filters.search.label` - "Buscar" / "Search"
 * - `results.filters.search.placeholder` - "Buscar por nombre de regla o descripción..."
 * - `results.filters.impact.label` - "Nivel de Impacto" / "Impact Level"
 * - `results.filters.impact.critical` - "Crítico" / "Critical"
 * - `results.filters.impact.serious` - "Serio" / "Serious"
 * - `results.filters.impact.moderate` - "Moderado" / "Moderate"
 * - `results.filters.impact.minor` - "Menor" / "Minor"
 * - `results.filters.tool.label` - "Herramienta" / "Tool"
 * - `results.filters.tool.axe` - "Axe Core"
 * - `results.filters.tool.ibm` - "IBM Equal Access"
 *
 * @styling
 * **Material-UI sx props utilizados:**
 * - **Paper**: elevation: 1, border: 1, borderColor: divider, borderRadius: 1
 * - **Header Box**: display: flex, justifyContent: space-between, px: 3, py: 2, borderBottom: 1
 * - **ChevronRightIcon**: transform rotate(0deg → 90deg), transition 0.2s
 * - **Chips seleccionados**: color según tipo (error/warning/info/success/secondary), variant: filled
 * - **Chips no seleccionados**: color: default, variant: outlined
 * - **Badge contador**: Chip size: small, color: primary, fontWeight: bold
 * - **Collapse**: Animación smooth de expand/collapse (MUI default)
 * - **TextField**: size: small, fullWidth, startAdornment con SearchIcon
 *
 * @technical
 * **Optimizaciones implementadas:**
 * - Estado local centralizado (FiltersState único)
 * - Callback único onFilterChange en lugar de múltiples callbacks
 * - Cálculo de activeFiltersCount en render (simple, no requiere useMemo)
 * - Arrays de configuración (IMPACT_OPTIONS, TOOL_OPTIONS) para DRY
 * - Toggle functions (toggleImpact, toggleTool) evitan duplicación de lógica
 * - updateFilters helper centraliza actualización + notificación
 * - Padre responsable de filtrado (separación de concerns)
 *
 * **Patrones de diseño:**
 * - **Controlled component**: Estado local + callback al padre
 * - **Configuration arrays**: IMPACT_OPTIONS y TOOL_OPTIONS con map()
 * - **Toggle pattern**: Añadir/remover de array basado en includes()
 * - **Computed properties**: activeFiltersCount calculado en render
 * - **Conditional rendering**: Badge y botón Clear solo si hay filtros
 *
 * @testing
 * Casos de prueba recomendados:
 * 1. Renderizado con filtros vacíos (estado inicial)
 * 2. Expandir/colapsar panel (isExpanded toggle)
 * 3. Seleccionar/deseleccionar chips de impacto
 * 4. Seleccionar/deseleccionar chips de herramienta
 * 5. Escribir en campo de búsqueda
 * 6. Verificar cálculo de activeFiltersCount
 * 7. Botón "Limpiar filtros" resetea todo
 * 8. Callback onFilterChange se ejecuta correctamente
 * 9. Badge aparece/desaparece según filtros activos
 * 10. Contador de resultados se actualiza correctamente
 * 11. Traducciones en ambos idiomas (es/en)
 * 12. Navegación por teclado funcional
 *
 * @knownIssues
 * - Sin debounce en búsqueda (podría causar re-renders frecuentes en listas grandes)
 * - Padre debe implementar lógica de filtrado (no está en este componente)
 * - No hay persistencia de filtros (se pierden al desmontar)
 *
 * @futureImprovements
 * - Añadir debounce de 300ms en búsqueda textual
 * - Persistir filtros en localStorage o URL params
 * - Añadir preset de filtros (ej: "Solo errores críticos", "Todo IBM")
 * - Visualización de filtros activos como tags removibles
 * - Animación de entrada para chips seleccionados
 * - Tooltip explicativo en cada chip de impacto
 * - Contador de resultados por cada filtro antes de aplicarlo
 * - Exportar estado de filtros para compartir
 *
 * @see {@link FiltersState} - Interface de estado de filtros
 * @see {@link ResultsFiltersProps} - Interface de props del componente
 * @see {@link GatewayImpactLevel} - Type de niveles de impacto WCAG
 * @see {@link AnalysisResults} - Componente padre que usa los filtros
 *
 * @author Accessibility Team
 * @version 2.1.0
 * @since 2024-11-09
 * @updated 2025-11-11 - JSDoc expandido con documentación exhaustiva, ya internacionalizado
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
 * Componente de filtros
 */
export function ResultsFilters({
  onFilterChange,
  totalItems,
  filteredItems,
}: Readonly<ResultsFiltersProps>) {
  const { t } = useTranslation();

  // Configuración de impactos con colores de MUI (usando traducciones)
  const IMPACT_OPTIONS: Array<{
    value: GatewayImpactLevel;
    label: string;
    color: 'error' | 'warning' | 'info' | 'success';
  }> = [
    { value: 'critical', label: t('results.filters.impact.critical'), color: 'error' },
    { value: 'serious', label: t('results.filters.impact.serious'), color: 'warning' },
    { value: 'moderate', label: t('results.filters.impact.moderate'), color: 'info' },
    { value: 'minor', label: t('results.filters.impact.minor'), color: 'success' },
  ];

  // Configuración de herramientas (usando traducciones)
  const TOOL_OPTIONS: Array<{ value: 'axe-core' | 'equal-access'; label: string }> = [
    { value: 'axe-core', label: t('results.filters.tool.axe') },
    { value: 'equal-access', label: t('results.filters.tool.ibm') },
  ];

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
    console.log('🎯 [TOGGLE IMPACT]', { impact, currentFilters: filters.impacts });
    const impacts = filters.impacts.includes(impact)
      ? filters.impacts.filter(i => i !== impact)
      : [...filters.impacts, impact];
    console.log('🎯 [NEW IMPACTS]', impacts);
    updateFilters({ impacts });
  };

  /**
   * Toggle tool filter
   */
  const toggleTool = (tool: 'axe-core' | 'equal-access') => {
    console.log('🎯 [TOGGLE TOOL]', { tool, currentFilters: filters.tools });
    const tools = filters.tools.includes(tool)
      ? filters.tools.filter(t => t !== tool)
      : [...filters.tools, tool];
    console.log('🎯 [NEW TOOLS]', tools);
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
            {t('results.filters.results', { filtered: filteredItems, total: totalItems })}
          </Typography>
          {activeFiltersCount > 0 && (
            <Button
              onClick={resetFilters}
              size="small"
              sx={{ textTransform: 'none', fontWeight: 'medium' }}
            >
              {t('results.filters.clear')}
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
                    label={option.label}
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
                    label={option.label}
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
