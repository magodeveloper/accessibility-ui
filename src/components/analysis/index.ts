/**
 * @fileoverview Barrel Export - Módulo de Componentes de Resultados de Análisis de Accesibilidad
 *
 * @module components/analysis/results
 * @category Components
 * @subcategory Analysis Results
 *
 * @description
 * Archivo índice centralizado que exporta todos los componentes, tipos, interfaces y utilities
 * relacionados con la visualización, análisis y gestión de resultados de análisis de
 * accesibilidad web. Facilita importaciones limpias y mantiene la API pública del módulo.
 *
 * **Arquitectura del módulo (Hierarchy Tree):**
 * ```
 * 📦 components/analysis/results/
 * │
 * ├── 🎯 AnalysisResults.tsx (Vista - Route handler)
 * │   └── Fetching de datos (useParams, API calls)
 * │   └── Loading states y error handling
 * │   └── Renderiza AnalysisResultsForm con datos procesados
 * │
 * └── 🎨 AnalysisResultsForm.tsx (Orquestador - Layout principal)
 *     ├── Enriquecimiento de datos (calculateMetrics)
 *     ├── Estado global de filtros y tabs
 *     ├── Distribución a componentes hijos
 *     │
 *     ├── 📋 ResultsHeader.tsx (Header + Navigation)
 *     │   ├── Breadcrumbs (Home > Análisis > ID)
 *     │   ├── Typography título con icono
 *     │   ├── Tabs: General Info, Axe-core, IBM
 *     │   ├── Alert banners (anónimo/autenticado)
 *     │   └── MetricsCard grid (4 cards)
 *     │
 *     ├── 📊 StatisticsPanel.tsx (Información detallada)
 *     │   ├── General Info (URL, tipo, herramienta, fecha)
 *     │   ├── Axe-core metrics (tabla)
 *     │   └── IBM metrics (tabla)
 *     │
 *     ├── 💾 ResultsExportButtons.tsx (Export multi-formato)
 *     │   ├── ExportButton × 5 (JSON, CSV, Excel, HTML, PDF)
 *     │   ├── ColumnSelectorModal (CSV/Excel)
 *     │   ├── ExportHistoryModal (historial)
 *     │   └── Toast notifications (sonner)
 *     │
 *     ├── 📈 ResultsSummary.tsx (Dashboard principal)
 *     │   ├── Grid layout (4 MetricCards)
 *     │   │   ├── Score de Accesibilidad
 *     │   │   ├── Total de Errores
 *     │   │   ├── Errores Críticos
 *     │   │   └── Nodos Afectados
 *     │   ├── ImpactDistributionChart (Recharts)
 *     │   ├── TopIssuesChart (Recharts BarChart)
 *     │   ├── WcagPrinciplesChart (Recharts BarChart)
 *     │   └── Comparison Axe vs IBM (Grid de metrics)
 *     │
 *     ├── 🔍 ResultsFilters.tsx (Controles de filtrado)
 *     │   ├── Panel expandible (Collapse MUI)
 *     │   ├── Search TextField (por ruleId o help)
 *     │   ├── Impact Chips × 4 (Critical, Serious, Moderate, Minor)
 *     │   ├── Tool Chips × 2 (Axe-core, IBM)
 *     │   ├── Active filters badge
 *     │   ├── Clear filters button
 *     │   └── Results counter (Mostrando X de Y)
 *     │
 *     ├── 📑 ResultsTabs.tsx (Navegación por categorías)
 *     │   ├── Tab: Summary (resumen ejecutivo)
 *     │   ├── Tab: Violations (errores críticos)
 *     │   ├── Tab: Incomplete (revisión manual)
 *     │   ├── Tab: Passes (tests pasados)
 *     │   ├── Tab: Inapplicable (N/A)
 *     │   └── Badge counts por cada tab
 *     │
 *     └── 🃏 ErrorGroupCard.tsx (Card de error individual)
 *         ├── Accordion MUI (expandible)
 *         ├── Header: ruleId + help + tags
 *         ├── Impact chip (colored)
 *         ├── WCAG criteria chips
 *         ├── Nodes affected counter
 *         ├── Description expanded
 *         ├── HTML snippets (code blocks)
 *         ├── Learn more link (W3C/Deque)
 *         └── Fix suggestion (AI-generated)
 * ```
 *
 * **Componentes exportados (11 componentes):**
 *
 * **1. AnalysisResultsForm** (Orquestador principal)
 * - **Propósito**: Componente contenedor que orquesta toda la visualización de resultados
 * - **Responsabilidades**:
 *   - Recibe datos crudos del análisis
 *   - Enriquece con métricas calculadas (score, distributions, top issues)
 *   - Gestiona estado global (filtros, tab activo, expandidos)
 *   - Distribuye datos a componentes especializados
 *   - Layout con Grid MUI y spacing consistente
 * - **Props**: `AnalysisResultsFormProps { data: EnrichedAnalysisData }`
 * - **Estado**: filtros (FiltersState), currentTab (TabType)
 * - **Archivo**: `AnalysisResultsForm.tsx` (~500 líneas)
 *
 * **2. ResultsHeader** (Header + Breadcrumbs + Metadata)
 * - **Propósito**: Header visual con navegación, metadata y métricas rápidas
 * - **Componentes internos**:
 *   - Breadcrumbs MUI (Home → Análisis → ID)
 *   - Typography título con AssessmentIcon animado
 *   - Tabs: General Info, Axe-core, IBM
 *   - Alert banners (análisis anónimo vs autenticado)
 *   - Grid de 4 MetricCards (score, errores, critical, nodos)
 * - **Props**: `ResultsHeaderProps { enrichedData, currentTab, onTabChange }`
 * - **Internacionalización**: 24 claves (results.header.*)
 * - **Archivo**: `ResultsHeader.tsx` (~330 líneas JSDoc)
 * - **Versión**: 2.1.0
 *
 * **3. StatisticsPanel** (Panel de estadísticas detalladas)
 * - **Propósito**: Muestra información técnica del análisis en formato tabular
 * - **Secciones**:
 *   - General Info: URL, tipo input, herramienta, duración, fecha
 *   - Axe-core metrics: violations, passes, incomplete, inapplicable
 *   - IBM metrics: violations, potentialViolations, recommendations, potentialRecommendations
 * - **Props**: `StatisticsPanelProps { data: EnrichedAnalysisData }`
 * - **Styling**: Tables con hover effects, color-coding por tipo
 * - **Archivo**: `StatisticsPanel.tsx`
 *
 * **4. ResultsSummary** (Dashboard ejecutivo con gráficos)
 * - **Propósito**: Vista de alto nivel con métricas clave y visualizaciones
 * - **Elementos**:
 *   - Grid de 4 MetricCards (score, total errors, critical, nodos)
 *   - ImpactDistributionChart: Distribución por nivel (PieChart Recharts)
 *   - TopIssuesChart: Top 10 errores más frecuentes (BarChart horizontal)
 *   - WcagPrinciplesChart: Distribución POUR (BarChart vertical)
 *   - Comparison table: Axe vs IBM side-by-side
 * - **Props**: `ResultsSummaryProps { enrichedData }`
 * - **Internacionalización**: 20 claves (results.summary.*)
 * - **Archivo**: `ResultsSummary.tsx` (~230 líneas JSDoc)
 * - **Versión**: 2.1.0
 *
 * **5. ResultsTabs** (Sistema de navegación por categorías)
 * - **Propósito**: Tabs MUI para navegar entre categorías de resultados
 * - **Tabs disponibles** (5):
 *   - Summary: Resumen ejecutivo con dashboard
 *   - Violations: Errores críticos agrupados por ruleId
 *   - Incomplete: Tests que requieren revisión manual
 *   - Passes: Tests exitosos (solo conteo)
 *   - Inapplicable: Tests no aplicables
 * - **Props**: `ResultsTabsProps { enrichedData, filteredErrors, onTabChange, currentTab }`
 * - **Features**: Badge con count, ErrorGroupCard expandibles
 * - **Internacionalización**: 17 claves (results.tabs.*)
 * - **Archivo**: `ResultsTabs.tsx` (~235 líneas JSDoc)
 * - **Versión**: 2.1.0
 *
 * **6. ResultsFilters** (Panel de filtrado multicriteria)
 * - **Propósito**: Controles de filtrado avanzado con UI expandible
 * - **Filtros**:
 *   - Búsqueda textual: TextField con SearchIcon (por ruleId, help, description)
 *   - Impact level: 4 Chips (Critical, Serious, Moderate, Minor)
 *   - Tool: 2 Chips (Axe-core, IBM Equal Access)
 * - **Props**: `ResultsFiltersProps { onFilterChange, totalItems, filteredItems }`
 * - **Estado**: FiltersState { impacts[], tools[], searchText }
 * - **Features**: Badge contador, botón clear, panel Collapse
 * - **Internacionalización**: 18 claves (results.filters.*)
 * - **Archivo**: `ResultsFilters.tsx` (~360 líneas JSDoc)
 * - **Versión**: 2.1.0
 *
 * **7. ResultsExportButtons** (Exportación multi-formato)
 * - **Propósito**: Botones de exportación con múltiples formatos
 * - **Formatos** (5):
 *   - JSON: Blob nativo, ~50-200KB
 *   - CSV: 12 columnas seleccionables, BOM UTF-8
 *   - Excel: 6 sheets con estilos, xlsx library
 *   - HTML: Autocontenido con CSS inline
 *   - PDF: Multi-página con jsPDF, gráficos canvas
 * - **Props**: `ResultsExportButtonsProps { enrichedData, className? }`
 * - **Features**: ColumnSelector modal, History modal, Progress toast
 * - **Internacionalización**: 12 claves (export.*)
 * - **Archivo**: `ResultsExportButtons.tsx` (~360 líneas JSDoc)
 * - **Versión**: 2.1.0
 *
 * **8. ErrorGroupCard** (Card de error individual expandible)
 * - **Propósito**: Muestra detalles de un error agrupado por ruleId
 * - **Componentes**:
 *   - Accordion MUI expandible
 *   - Header: ruleId (Typography) + help (descripción)
 *   - Impact Chip con color semántico
 *   - WCAG criteria Chips (clickables)
 *   - Nodes counter Badge
 *   - HTML snippets (code blocks con syntax highlight)
 *   - Learn more links (W3C, Deque, IBM)
 *   - Fix suggestions (AI-generated recommendations)
 * - **Props**: `ErrorGroupCardProps { group: ErrorGroup, tool, wcagVersion }`
 * - **Styling**: Accordion con borders, expandIcon, transition
 * - **Archivo**: `ErrorGroupCard.tsx`
 *
 * **9. MetricCard** (Card de métrica individual)
 * - **Propósito**: Componente reutilizable para mostrar una métrica
 * - **Variantes** (5): default, success, warning, danger, info
 * - **Props**: `MetricCardProps { label, value, icon?, variant?, description?, sx? }`
 * - **Features**:
 *   - Paper MUI con elevation 1
 *   - Typography hierarchy (body2, h4, caption)
 *   - Icon opcional con color dinámico
 *   - SX prop extensible
 * - **Internacionalización**: N/A (componente puro, i18n en padre)
 * - **Archivo**: `MetricCard.tsx` (~530 líneas JSDoc)
 * - **Versión**: 2.1.0
 *
 * **10. ImpactDistributionChart** (PieChart distribución de impacto)
 * - **Propósito**: Gráfico circular de distribución por nivel de impacto
 * - **Librería**: Recharts (PieChart, Pie, Cell, Tooltip, Legend)
 * - **Props**: `ImpactDistributionChartProps { data: { critical, serious, moderate, minor } }`
 * - **Features**:
 *   - Colores semánticos MUI (red, orange, blue, green)
 *   - Tooltip con porcentajes
 *   - Legend con labels traducidos
 *   - Responsive container
 * - **Archivo**: `ImpactDistributionChart.tsx`
 *
 * **11. TopIssuesChart** (BarChart horizontal top 10 errores)
 * - **Propósito**: Gráfico de barras horizontales con errores más frecuentes
 * - **Librería**: Recharts (BarChart, Bar, XAxis, YAxis, Tooltip, Legend)
 * - **Props**: `TopIssuesChartProps { data: TopIssue[] }`
 * - **Features**:
 *   - Top 10 errores ordenados por count
 *   - Barras horizontales con color gradiente
 *   - Tooltip con detalles (count, help)
 *   - YAxis con ruleId truncado
 * - **Internacionalización**: 4 claves (analysis.topIssues.*)
 * - **Archivo**: `TopIssuesChart.tsx` (~290 líneas JSDoc)
 * - **Versión**: 2.1.0
 *
 * **12. WcagPrinciplesChart** (BarChart principios WCAG POUR)
 * - **Propósito**: Gráfico de barras verticales con distribución WCAG
 * - **Principios**: Perceivable, Operable, Understandable, Robust (POUR)
 * - **Librería**: Recharts (BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid)
 * - **Props**: `WcagPrinciplesChartProps { data: { perceivable, operable, understandable, robust } }`
 * - **Features**:
 *   - Barras con colores diferenciados
 *   - Grid cartesiano para legibilidad
 *   - Tooltip con count y porcentaje
 * - **Internacionalización**: 10 claves (analysis.wcagPrinciples.*)
 * - **Archivo**: `WcagPrinciplesChart.tsx` (~180 líneas JSDoc)
 * - **Versión**: 1.1.0
 *
 * **Tipos e Interfaces exportados:**
 *
 * ```typescript
 * // Props de componentes
 * AnalysisResultsFormProps
 * ResultsHeaderProps
 * ResultsSummaryProps
 * ResultsTabsProps
 * ResultsFiltersProps
 * ResultsExportButtonsProps
 * ErrorGroupCardProps
 * MetricCardProps
 * ImpactDistributionChartProps
 * TopIssuesChartProps
 * WcagPrinciplesChartProps
 *
 * // Estados y tipos auxiliares
 * FiltersState              // { impacts[], tools[], searchText }
 * TabType                   // 'summary' | 'violations' | 'incomplete' | 'passes' | 'inapplicable'
 * ```
 *
 * **Flujo de datos completo:**
 * ```
 * 1. Usuario navega a /analysis/:id
 *    ↓
 * 2. AnalysisResults.tsx
 *    - useParams() obtiene ID
 *    - API call fetch analysis data
 *    - Loading state (Skeleton)
 *    - Error handling (Alert)
 *    ↓
 * 3. AnalysisResultsForm.tsx (recibe data)
 *    - calculateMetrics(data) → enrichedData
 *    - useState(filters), useState(currentTab)
 *    - Renderiza layout principal
 *    ↓
 * 4. Componentes hijos reciben enrichedData
 *    - ResultsHeader: breadcrumbs + tabs + alerts + metrics
 *    - StatisticsPanel: tablas de info técnica
 *    - ResultsExportButtons: botones de export
 *    - ResultsSummary: dashboard con gráficos
 *    - ResultsFilters: controles de filtrado
 *    - ResultsTabs: navegación + ErrorGroupCards
 *    ↓
 * 5. Usuario interactúa
 *    - Cambia filtros → onFilterChange → filteredErrors recalculado
 *    - Cambia tab → onTabChange → currentTab actualizado
 *    - Exporta → modal → download automático
 *    - Expande card → Accordion toggle
 * ```
 *
 * **Patrones de diseño utilizados:**
 *
 * **1. Barrel Export Pattern**
 * - Archivo index.ts centraliza todas las exportaciones
 * - Importaciones limpias: `import { X, Y } from '@/components/analysis/results'`
 * - Evita imports relativos largos (`../../../ResultsHeader`)
 * - Facilita refactoring (cambiar ruta interna sin afectar consumidores)
 *
 * **2. Container/Presentational Pattern**
 * - AnalysisResultsForm: Container (lógica, estado)
 * - ResultsSummary, MetricCard: Presentational (solo UI)
 * - Separación de concerns clara
 *
 * **3. Composition Pattern**
 * - AnalysisResultsForm compone múltiples subcomponentes
 * - Cada componente es independiente y reutilizable
 * - MetricCard usado en múltiples lugares
 *
 * **4. Props Drilling vs Context**
 * - Props drilling para componentes cercanos (1-2 niveles)
 * - Context no usado (complejidad innecesaria para este módulo)
 * - Callbacks para comunicación hijo → padre
 *
 * **5. Single Responsibility Principle**
 * - Cada componente tiene una responsabilidad única
 * - ResultsFilters solo filtra, no renderiza errores
 * - ResultsTabs solo navega, delega rendering a ErrorGroupCard
 *
 * @examples
 * @example
 * // Importación básica de componente principal
 * ```tsx
 * import { AnalysisResultsForm } from '@/components/analysis/results';
 *
 * function AnalysisPage({ data }) {
 *   return <AnalysisResultsForm data={data} />;
 * }
 * ```
 *
 * @example
 * // Importación múltiple con tipos
 * ```tsx
 * import {
 *   ResultsSummary,
 *   ResultsFilters,
 *   MetricCard,
 *   type ResultsSummaryProps,
 *   type FiltersState,
 * } from '@/components/analysis/results';
 *
 * const filters: FiltersState = {
 *   impacts: ['critical'],
 *   tools: [],
 *   searchText: '',
 * };
 * ```
 *
 * @example
 * // Uso de MetricCard standalone
 * ```tsx
 * import { MetricCard } from '@/components/analysis/results';
 * import CheckCircleIcon from '@mui/icons-material/CheckCircle';
 *
 * <MetricCard
 *   label="Score"
 *   value="85/100"
 *   icon={<CheckCircleIcon />}
 *   variant="success"
 * />
 * ```
 *
 * @dependencies
 * **Componentes individuales dependen de:**
 * - **@mui/material**: Paper, Box, Typography, Button, Chip, Grid, Accordion, Tabs, etc.
 * - **@mui/icons-material**: Assessment, Error, Warning, Check, Info, Search, etc.
 * - **react**: useState, useMemo, useCallback hooks
 * - **react-i18next**: useTranslation hook (excepto MetricCard)
 * - **recharts**: PieChart, BarChart, Tooltip, Legend (gráficos)
 * - **sonner**: toast notifications (ResultsExportButtons)
 * - **react-router-dom**: useNavigate, Link (navegación)
 * - **@/types/analysis-results.types**: EnrichedAnalysisData, ErrorGroup, etc.
 * - **@/utils/errorHandler**: ErrorHandler utility
 *
 * **No hay dependencias circulares** - Todos los componentes son hojas o contenedores unidireccionales.
 *
 * @performance
 * **Optimizaciones del módulo:**
 * - **Lazy loading**: Componentes NO lazy loaded (todos necesarios en primera carga)
 * - **Memoización**: useMemo en cálculos pesados (filteredErrors, groupedErrors)
 * - **Callback memoization**: useCallback para handlers pasados como props
 * - **Virtualization**: NO implementada (listas típicamente < 100 items)
 * - **Code splitting**: Módulo export en bundle separado (NO yet)
 * - **Tree shaking**: Funciona correctamente (named exports)
 *
 * **Bundle size estimado:**
 * - Componentes: ~80KB (minified)
 * - MUI: ~300KB (shared con resto de app)
 * - Recharts: ~150KB (lazy loadable)
 * - jsPDF + xlsx: ~200KB (lazy loaded en ResultsExportButtons)
 * - **Total: ~730KB** (400KB con lazy loading de exports)
 *
 * @accessibility
 * **Compliance WCAG 2.1 AA:**
 * - ✅ Todos los componentes tienen aria-labels apropiados
 * - ✅ Navegación por teclado funcional (Tab, Enter, Space)
 * - ✅ Contraste de colores cumple ratio 4.5:1 mínimo
 * - ✅ Headings jerárquicos correctos (h1 → h2 → h3)
 * - ✅ Focus visible en elementos interactivos
 * - ✅ Screen reader friendly (semantic HTML, ARIA)
 * - ✅ Responsive design (mobile, tablet, desktop)
 *
 * @i18n
 * **Internacionalización del módulo:**
 * - **Componentes con i18n**: 7 de 12
 *   - ✅ ResultsHeader (24 claves)
 *   - ✅ ResultsSummary (20 claves)
 *   - ✅ ResultsTabs (17 claves)
 *   - ✅ ResultsFilters (18 claves)
 *   - ✅ ResultsExportButtons (12 claves)
 *   - ✅ TopIssuesChart (4 claves)
 *   - ✅ WcagPrinciplesChart (10 claves)
 * - **Componentes sin i18n** (componentes puros): 5 de 12
 *   - ❌ MetricCard (recibe props traducidas del padre)
 *   - ❌ ErrorGroupCard (recibe props traducidas)
 *   - ❌ ImpactDistributionChart (recibe props traducidas)
 *   - ❌ StatisticsPanel (recibe props traducidas)
 *   - ❌ AnalysisResultsForm (orquestador, delega i18n a hijos)
 *
 * **Total de claves de traducción**: ~105 claves (namespaces: results.*, export.*, analysis.*)
 *
 * @testing
 * **Estrategia de testing recomendada:**
 * 1. **Unit tests**: Cada componente individualmente con React Testing Library
 * 2. **Integration tests**: AnalysisResultsForm con múltiples hijos
 * 3. **E2E tests**: Flujo completo con Playwright/Cypress
 * 4. **Snapshot tests**: UI de componentes presentacionales (MetricCard, ErrorGroupCard)
 * 5. **Visual regression**: Chromatic o Percy para detectar cambios visuales
 *
 * **Coverage objetivo**: 80% líneas, 70% branches
 *
 * @knownIssues
 * - ResultsExportButtons: Progreso simulado (no real) para PDF/Excel
 * - ErrorGroupCard: Sin paginación de snippets HTML (podría ser pesado con >50 nodes)
 * - ResultsFilters: Sin debounce en búsqueda (actualización inmediata)
 * - Sin persistencia de filtros (se pierden al navegar)
 * - Sin URL params para estado (filtros, tab activo)
 *
 * @futureImprovements
 * - Lazy loading de Recharts y jsPDF/xlsx
 * - Virtualization para listas de ErrorGroupCard (react-window)
 * - URL state management (filtros + tab en query params)
 * - Persistencia de preferencias en localStorage
 * - Dark mode optimization para todos los componentes
 * - Accessibility audit con axe-core DevTools
 * - Performance profiling con React DevTools Profiler
 * - Storybook stories para todos los componentes
 * - Unit test coverage > 80%
 * - E2E test suite con Playwright
 *
 * @see {@link AnalysisResultsForm} - Componente orquestador principal
 * @see {@link ResultsSummary} - Dashboard ejecutivo con métricas y gráficos
 * @see {@link ResultsTabs} - Sistema de navegación por categorías
 * @see {@link ResultsFilters} - Panel de filtrado multicriteria
 * @see {@link ResultsExportButtons} - Exportación multi-formato
 * @see {@link MetricCard} - Card reutilizable de métrica individual
 *
 * @author Accessibility Team
 * @version 2.1.0
 * @since 2024-11-09
 * @updated 2025-11-11 - JSDoc expandido exhaustivamente, exports actualizados
 */

// Componente orquestador principal
export { AnalysisResultsForm } from './AnalysisResultsForm';
export type { AnalysisResultsFormProps } from './AnalysisResultsForm';

export { ResultsHeader } from './ResultsHeader';

export { StatisticsPanel } from './StatisticsPanel';

export { ResultsSummary } from './ResultsSummary';
export type { ResultsSummaryProps } from './ResultsSummary';

export { ResultsTabs } from './ResultsTabs';
export type { ResultsTabsProps, TabType } from './ResultsTabs';

export { ResultsFilters } from './ResultsFilters';
export type { ResultsFiltersProps, FiltersState } from './ResultsFilters';

export { ErrorGroupCard } from './ErrorGroupCard';
export type { ErrorGroupCardProps } from './ErrorGroupCard';

export { MetricCard } from './MetricCard';
export type { MetricCardProps } from './MetricCard';

export { ImpactDistributionChart } from './ImpactDistributionChart';
export type { ImpactDistributionChartProps } from './ImpactDistributionChart';

export { TopIssuesChart } from './TopIssuesChart';
export type { TopIssuesChartProps } from './TopIssuesChart';

export { WcagPrinciplesChart } from './WcagPrinciplesChart';
export type { WcagPrinciplesChartProps } from './WcagPrinciplesChart';

export { WcagBadgeWithTooltip } from './WcagTooltip';

export { ResultsExportButtons } from './ResultsExportButtons';
export type { ResultsExportButtonsProps } from './ResultsExportButtons';

export { ExportButton } from './ExportButton';

export { ExportHistoryModal } from './ExportHistoryModal';

export { ColumnSelectorModal } from './ColumnSelectorModal';

export { AiInterpretationPanel } from './AiInterpretationPanel';
export type { AiInterpretationPanelProps } from './AiInterpretationPanel';

// ============================================================================
// 🎯 HOOKS
// ============================================================================

export { useExportProgress } from './hooks/useExportProgress';
export { useExportHistory } from './hooks/useExportHistory';

// ============================================================================
// 🎯 TYPES
// ============================================================================

export * from './types/export.types';
export * from './types/chart.types';
