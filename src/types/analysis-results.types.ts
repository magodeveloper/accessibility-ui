/**
 * @fileoverview Tipos para Vista de Resultados de Análisis
 *
 * @module types/analysis-results
 * @description
 * Tipos adicionales para la vista de resultados enriquecida con:
 * - Métricas calculadas
 * - Agrupaciones priorizadas
 * - Rankings de errores
 * - Comparación de herramientas
 * - Datos para visualizaciones
 *
 * @author Accessibility Platform Team
 * @version 1.0.0
 * @created 2025-11-09
 */

import type {
  GatewayAnalysisResultItem,
  GatewayImpactLevel,
  ProcessedAnalysisData,
} from './analysis.types';
import type { WCAGLevel } from './common.types';

// ===============================
// MÉTRICAS CALCULADAS
// ===============================

/**
 * Nivel de cumplimiento WCAG
 */
export interface WCAGComplianceLevel {
  /** Pruebas pasadas */
  passed: number;
  /** Pruebas fallidas */
  failed: number;
  /** Porcentaje de cumplimiento (0-100) */
  percentage: number;
}

/**
 * Cumplimiento por niveles WCAG
 */
export interface WCAGCompliance {
  levelA: WCAGComplianceLevel;
  levelAA: WCAGComplianceLevel;
  levelAAA: WCAGComplianceLevel;
}

/**
 * Distribución de severidad
 */
export interface SeverityDistribution {
  critical: number;
  serious: number;
  moderate: number;
  minor: number;
}

/**
 * Métricas de análisis calculadas
 */
export interface AnalysisMetrics {
  /** Total de problemas encontrados */
  totalIssues: number;
  /** Problemas críticos */
  criticalIssues: number;
  /** Score de accesibilidad (0-100, mayor es mejor) */
  accessibilityScore: number;
  /** Cumplimiento WCAG por niveles */
  wcagCompliance: WCAGCompliance;
  /** Distribución por severidad */
  severityDistribution: SeverityDistribution;
  /** Total de pruebas ejecutadas */
  totalTests: number;
  /** Pruebas pasadas */
  testsPassed: number;
  /** Tasa de éxito (0-100) */
  successRate: number;
}

// ===============================
// AGRUPACIONES PRIORIZADAS
// ===============================

/**
 * Agrupación por prioridad de corrección
 */
export interface GroupedByPriority {
  /** Errores críticos y serios - DEBEN corregirse */
  mustFix: GatewayAnalysisResultItem[];
  /** Errores moderados - DEBERÍAN corregirse */
  shouldFix: GatewayAnalysisResultItem[];
  /** Errores menores - PODRÍAN corregirse */
  couldFix: GatewayAnalysisResultItem[];
}

// ===============================
// RANKING DE ERRORES
// ===============================

/**
 * Información de un error frecuente
 */
export interface TopIssue {
  /** ID de la regla */
  ruleId: string;
  /** Número de ocurrencias */
  count: number;
  /** Nivel de impacto */
  impact: GatewayImpactLevel;
  /** Criterio WCAG asociado */
  wcagCriterion: string;
  /** Nivel WCAG */
  wcagLevel: WCAGLevel | null;
  /** Porcentaje del total de errores */
  percentage: number;
  /** Descripción corta del problema */
  description: string;
  /** URL de documentación */
  helpUrl: string;
}

// ===============================
// COMPARACIÓN DE HERRAMIENTAS
// ===============================

/**
 * Comparación entre herramientas (Axe vs IBM)
 */
export interface ToolsComparison {
  /** Problemas detectados por ambas herramientas */
  commonIssues: number;
  /** Problemas detectados solo por Axe Core */
  axeOnly: number;
  /** Problemas detectados solo por IBM Equal Access */
  ibmOnly: number;
  /** Porcentaje de coincidencia (0-100) */
  agreement: number;
  /** Distribución por herramienta */
  distribution: {
    'axe-core': number;
    'equal-access': number;
  };
}

// ===============================
// DATOS ENRIQUECIDOS
// ===============================

/**
 * Datos de análisis enriquecidos con métricas y agrupaciones
 */
export interface EnrichedAnalysisData extends ProcessedAnalysisData {
  /** Métricas calculadas */
  metrics: AnalysisMetrics;
  /** Agrupación por prioridad de corrección */
  groupedByPriority: GroupedByPriority;
  /** Top errores más frecuentes */
  topIssues: TopIssue[];
  /** Comparación de herramientas (solo si se usaron ambas) */
  toolsComparison: ToolsComparison | null;
}

// ===============================
// DATOS PARA VISUALIZACIONES
// ===============================

/**
 * Punto de datos para gráfico de dona/pie
 */
export interface PieChartData {
  name: string;
  value: number;
  color: string;
  percentage: number;
}

/**
 * Punto de datos para gráfico de barras
 */
export interface BarChartData {
  name: string;
  value: number;
  color?: string;
  label?: string;
}

/**
 * Punto de datos para gráfico de radar
 */
export interface RadarChartData {
  criterion: string;
  score: number;
  fullMark: number;
}

/**
 * Datos para gráfico de distribución de impacto
 */
export interface ImpactChartData {
  data: PieChartData[];
  total: number;
}

/**
 * Datos para gráfico de top errores
 */
export interface TopIssuesChartData {
  data: BarChartData[];
  maxValue: number;
}

/**
 * Datos para gráfico de cumplimiento WCAG
 */
export interface WCAGComplianceChartData {
  data: RadarChartData[];
  levels: Array<'A' | 'AA' | 'AAA'>;
}

// ===============================
// FILTROS Y BÚSQUEDA
// ===============================

/**
 * Filtros para vista de resultados
 */
export interface ResultsFilters {
  /** Filtrar por nivel de impacto */
  impact: GatewayImpactLevel[];
  /** Filtrar por criterio WCAG */
  wcagCriterion: string[];
  /** Filtrar por herramienta */
  tool: Array<'axe-core' | 'equal-access'>;
  /** Texto de búsqueda */
  searchText: string;
}

/**
 * Estado de filtros de resultados
 */
export interface ResultsFiltersState extends ResultsFilters {
  /** Resetear todos los filtros */
  reset: () => void;
  /** Actualizar un filtro específico */
  update: (key: keyof ResultsFilters, value: unknown) => void;
}

// ===============================
// PAGINACIÓN
// ===============================

/**
 * Estado de paginación
 */
export interface PaginationState {
  /** Página actual (1-indexed) */
  currentPage: number;
  /** Items por página */
  pageSize: number;
  /** Total de items */
  totalItems: number;
  /** Total de páginas */
  totalPages: number;
  /** Ir a página específica */
  goToPage: (page: number) => void;
  /** Página siguiente */
  nextPage: () => void;
  /** Página anterior */
  previousPage: () => void;
  /** Cambiar tamaño de página */
  setPageSize: (size: number) => void;
}

// ===============================
// VISTAS Y NAVEGACIÓN
// ===============================

/**
 * Tipo de vista de resultados
 */
export type ResultsViewType =
  | 'summary' // Vista resumen/dashboard
  | 'violations' // Violaciones
  | 'needsReview' // Necesita revisión
  | 'recommendations' // Recomendaciones
  | 'passes' // Pases
  | 'incomplete' // Incompletos
  | 'inapplicable'; // No aplicables

/**
 * Estado de navegación de resultados
 */
export interface ResultsNavigationState {
  /** Vista actual */
  currentView: ResultsViewType;
  /** ID del error seleccionado (si hay uno) */
  selectedErrorId: string | null;
  /** Índice del nodo seleccionado */
  selectedNodeIndex: number;
  /** Cambiar vista */
  setView: (view: ResultsViewType) => void;
  /** Seleccionar error */
  selectError: (errorId: string | null) => void;
  /** Navegar entre nodos */
  navigateNode: (direction: 'next' | 'previous') => void;
}

// ===============================
// PERSISTENCIA DE RESULTADOS
// ===============================

/**
 * Key para sessionStorage de resultados anónimos
 */
export const ANONYMOUS_RESULTS_KEY = 'accessibility_anonymous_results';

/**
 * Metadata de resultados persistidos
 */
export interface PersistedResultsMetadata {
  /** Timestamp de creación */
  timestamp: string;
  /** Timestamp de expiración */
  expiresAt: string;
  /** Request ID del análisis */
  requestId: string;
  /** Es análisis anónimo */
  isAnonymous: boolean;
}

/**
 * Datos de resultados persistidos en sessionStorage
 */
export interface PersistedResults {
  /** Metadata */
  metadata: PersistedResultsMetadata;
  /** Datos de análisis */
  data: EnrichedAnalysisData;
}
