/**
 * @fileoverview Barrel Export - Componentes de Resultados de Análisis de Accesibilidad
 *
 * @module components/analysis/results
 *
 * @description
 * Archivo índice centralizado que exporta todos los componentes, tipos e interfaces relacionados
 * con la visualización y gestión de resultados de análisis de accesibilidad web.
 *
 * **Propósito:**
 * Facilita las importaciones proporcionando un único punto de entrada para todos los componentes
 * del módulo de resultados. Esto simplifica las declaraciones de import y mantiene el código
 * más limpio y organizado.
 *
 * **Arquitectura del módulo:**
 * ```
 * components/analysis/results/
 * ├── index.ts (este archivo)                     ← Punto de entrada
 * ├── ResultsVisualization.tsx                    ← Container principal
 * ├── ResultsSummary.tsx                          ← Dashboard de métricas
 * ├── ResultsTabs.tsx                             ← Navegación por categorías
 * ├── ResultsFilters.tsx                          ← Controles de filtrado
 * ├── ErrorGroupCard.tsx                          ← Card de grupo de errores
 * ├── MetricCard.tsx                              ← Card de métrica individual
 * ├── ImpactDistributionChart.tsx                 ← Gráfico donut de impactos
 * ├── TopIssuesChart.tsx                          ← Gráfico barras de top issues
 * └── ResultsExportButtons.tsx                    ← Botones de exportación
 * ```
 *
 * **Componentes exportados:**
 *
 * 1. **ResultsVisualization** (Container principal)
 *    - Orquesta toda la vista de resultados
 *    - Maneja carga de datos (anónimo/autenticado)
 *    - Integra todos los componentes hijos
 *
 * 2. **ResultsSummary** (Dashboard de métricas)
 *    - Muestra métricas generales del análisis
 *    - Integra gráficos de distribución
 *    - Cards de métricas clave (score, errores, nodos)
 *
 * 3. **ResultsTabs** (Navegación por categorías)
 *    - Tabs para violations, incomplete, passes, inapplicable
 *    - Agrupación de errores por ruleId
 *    - Badges con contadores por categoría
 *
 * 4. **ResultsFilters** (Controles de filtrado)
 *    - Filtros por impacto (critical, serious, moderate, minor)
 *    - Filtros por herramienta (axe-core, IBM Equal Access)
 *    - Búsqueda de texto por help o ruleId
 *
 * 5. **ErrorGroupCard** (Card de grupo de errores)
 *    - Agrupa errores por misma regla WCAG
 *    - Vista expandible con detalles de nodos afectados
 *    - Badges de impacto y nivel WCAG
 *
 * 6. **MetricCard** (Card de métrica individual)
 *    - Muestra una métrica única con icono y valor
 *    - Variantes de color según tipo de métrica
 *    - Reutilizable en múltiples contextos
 *
 * 7. **ImpactDistributionChart** (Gráfico donut)
 *    - Visualiza distribución de errores por impacto
 *    - Gráfico de donut con Recharts
 *    - Tooltips y leyenda interactiva
 *
 * 8. **TopIssuesChart** (Gráfico de barras)
 *    - Muestra los problemas más frecuentes
 *    - Gráfico de barras horizontales
 *    - Comparación visual de ocurrencias
 *
 * 9. **ResultsExportButtons** (Botones de exportación)
 *    - Exportación a 5 formatos (PDF, Excel, CSV, JSON, Markdown)
 *    - Progreso de exportación en tiempo real
 *    - Historial de exportaciones
 *
 * **Tipos exportados:**
 * - Props interfaces para todos los componentes
 * - TabType: 'violations' | 'incomplete' | 'passes' | 'inapplicable'
 * - FiltersState: Estado de filtros activos
 *
 * **Beneficios del barrel export:**
 * - Importaciones simplificadas y consistentes
 * - Mejor tree-shaking (elimina código no usado)
 * - Encapsulación de la estructura interna
 * - Facilita refactorización sin romper imports externos
 * - Documentación centralizada del módulo
 *
 * @example
 * // Sin barrel export (importaciones verbosas)
 * ```tsx
 * import { ResultsVisualization } from './components/analysis/results/ResultsVisualization';
 * import { ResultsSummary } from './components/analysis/results/ResultsSummary';
 * import { ResultsTabs } from './components/analysis/results/ResultsTabs';
 * ```
 *
 * @example
 * // Con barrel export (importaciones limpias)
 * ```tsx
 * import {
 *   ResultsVisualization,
 *   ResultsSummary,
 *   ResultsTabs
 * } from '@/components/analysis/results';
 * ```
 *
 * @example
 * // Importar solo tipos
 * ```tsx
 * import type {
 *   ResultsVisualizationProps,
 *   TabType,
 *   FiltersState
 * } from '@/components/analysis/results';
 * ```
 *
 * @see {@link ResultsVisualization} Componente principal del módulo
 * @see {@link ResultsSummary} Dashboard de métricas y gráficos
 * @see {@link ResultsTabs} Sistema de navegación por tabs
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2024-11-09
 */

export { ResultsVisualization } from './ResultsVisualization';
export type { ResultsVisualizationProps } from './ResultsVisualization';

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

export { ResultsExportButtons } from './ResultsExportButtons';
export type { ResultsExportButtonsProps } from './ResultsExportButtons';
