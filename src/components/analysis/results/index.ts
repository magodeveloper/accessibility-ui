/**
 * @fileoverview Barrel Export - Componentes de Resultados de Análisis de Accesibilidad
 *
 * @module components/analysis/results
 *
 * @description
 * Archivo índice centralizado que exporta todos los componentes, tipos e interfaces relacionados
 * con la visualización y gestión de resultados de análisis de accesibilidad web.
 *
 * **Arquitectura del módulo:**
 * ```
 * AnalysisResults.tsx (Vista - data fetching)
 *   └── AnalysisResultsForm.tsx (Orquestador - enriquecimiento + distribución)
 *       ├── ResultsHeader.tsx                     ← Header + breadcrumbs
 *       ├── StatisticsPanel.tsx                   ← Panel de estadísticas
 *       ├── ResultsExportButtons.tsx              ← Exportación multi-formato
 *       ├── ResultsSummary.tsx                    ← Dashboard de métricas + gráficos
 *       ├── ResultsFilters.tsx                    ← Controles de filtrado
 *       ├── ResultsTabs.tsx                       ← Tabs + navegación
 *       └── ErrorGroupCard.tsx                    ← Cards de errores agrupados
 * ```
 *
 * **Componentes exportados:**
 *
 * 1. **AnalysisResultsForm** (Orquestador principal)
 *    - Gestiona carga de datos (anónimo/autenticado)
 *    - Enriquece datos con métricas calculadas
 *    - Distribuye datos a componentes especializados
 *    - Sistema de filtrado y navegación por tabs
 *
 * 2. **ResultsHeader** (Header + breadcrumbs)
 *    - Breadcrumbs con navegación
 *    - Título con icono animado
 *    - Chips de metadata (fecha, herramienta, duración)
 *    - Alertas contextuales según dataSource
 *
 * 3. **StatisticsPanel** (Panel de estadísticas)
 *    - Información general del análisis
 *    - Métricas Axe-core (tabla)
 *    - Métricas IBM Equal Access (tabla)
 *    - Hover effects y color-coding
 *
 * 4. **ResultsSummary** (Dashboard de métricas)
 *    - Gráficos de distribución de impacto
 *    - Top issues más frecuentes
 *    - Cards de métricas clave (score, errores, nodos)
 *
 * 5. **ResultsTabs** (Navegación por categorías)
 *    - Tabs para violations, incomplete, passes, inapplicable
 *    - Agrupación de errores por ruleId
 *    - Badges con contadores por categoría
 *
 * 6. **ResultsFilters** (Controles de filtrado)
 *    - Filtros por impacto (critical, serious, moderate, minor)
 *    - Filtros por herramienta (axe-core, IBM Equal Access)
 *    - Búsqueda de texto por help o ruleId
 *
 * 7. **ResultsExportButtons** (Exportación multi-formato)
 *    - PDF, Excel, CSV, JSON, HTML (5 formatos)
 *    - Progreso en tiempo real
 *    - Arquitectura modular (14 archivos)
 *
 * **Ejemplo de uso:**
 * ```tsx
 * import { AnalysisResultsForm } from '@/components/analysis/results';
 *
 * <AnalysisResultsForm data={processedData} />
 * ```
 *
 * @see {@link AnalysisResultsForm} Componente orquestador principal
 * @see {@link ResultsSummary} Dashboard de métricas y gráficos
 * @see {@link ResultsTabs} Sistema de navegación por tabs
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2024-11-09
 */

// Componente orquestador principal
export { AnalysisResultsForm } from './AnalysisResultsForm';
export type { AnalysisResultsFormProps } from './AnalysisResultsForm';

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

export { ResultsExportButtons } from './ResultsExportButtons';
export type { ResultsExportButtonsProps } from './ResultsExportButtons';
