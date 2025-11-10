/**
 * @fileoverview Tipos de Análisis de Accesibilidad - Consolidado
 *
 * @module types/analysis
 * @description
 * Definiciones de tipos completas para:
 * - Entidades de persistencia (Analysis, Result, Error)
 * - Comunicación con Gateway (requests/responses)
 * - Formularios y UI
 * - Procesamiento y visualización de datos
 *
 * @author Accessibility Platform Team
 * @version 2.0.0
 * @created 2025-11-09
 */

import type { BaseEntity } from './base.types';
import type { WCAGVersion, WCAGLevel, AnalysisStatus, AnalysisTool } from './common.types';

// ===============================
// TIPOS DE CONTENIDO
// ===============================
export type AnalysisContentType = 'URL' | 'HTML';

// ===============================
// TIPOS PARA GATEWAY
// ===============================

/**
 * Tipo de entrada para el análisis del Gateway
 */
export type GatewayInputType = 'url' | 'html';

/**
 * Herramienta de análisis en formato Gateway
 */
export type GatewayAnalysisTool = 'axe-core' | 'equal-access' | 'both';

/**
 * Tipo de resultado de análisis del Gateway
 */
export type GatewayResultType =
  | 'violation'
  | 'pass'
  | 'incomplete'
  | 'inapplicable'
  | 'needsReview'
  | 'recommendation';

/**
 * Nivel de impacto de un problema
 */
export type GatewayImpactLevel = 'minor' | 'moderate' | 'serious' | 'critical';

/**
 * Estadísticas de una herramienta
 */
export interface GatewayToolStats {
  violations: number;
  needsReview: number;
  recommendations: number;
  passes: number;
  incomplete: number;
  inapplicable: number;
}

/**
 * Metadata del análisis del Gateway
 */
export interface GatewayAnalysisMetadata {
  'axe-core'?: GatewayToolStats;
  'equal-access'?: GatewayToolStats;
  inputType: GatewayInputType;
  value: string;
  tool: GatewayAnalysisTool;
  duration: number;
}

/**
 * Información WCAG de un error
 */
export interface GatewayWCAGInfo {
  version: WCAGVersion;
  level: WCAGLevel;
  criterion: string | null;
}

/**
 * Nodo afectado por un error
 */
export interface GatewayAffectedNode {
  target: string[];
  html: string;
  failureSummary: string;
}

/**
 * Item de resultado de análisis
 */
export interface GatewayAnalysisResultItem {
  id: string;
  tool: 'axe-core' | 'equal-access';
  type: GatewayResultType;
  impact: GatewayImpactLevel;
  help: string;
  helpUrl: string;
  nodes: GatewayAffectedNode[];
  wcag: GatewayWCAGInfo;
}

/**
 * Resultado de una herramienta
 */
export interface GatewayToolResult {
  tool: 'axe-core' | 'equal-access';
  stats: GatewayToolStats;
  items: GatewayAnalysisResultItem[];
}

/**
 * Información de persistencia
 */
export interface GatewayPersistenceInfo {
  analysis: {
    success: number;
    error: number;
    message: string;
  };
  results: {
    success: number;
    error: number;
    message: string;
  };
  errors: {
    success: number;
    error: number;
    message: string;
  };
  history: {
    success: number;
    error: number;
    message: string;
  };
}

/**
 * Response del análisis del Gateway
 */
export interface GatewayAnalysisData {
  ok: boolean;
  meta: GatewayAnalysisMetadata;
  results: GatewayToolResult[];
  total: number;
  analysisSaved: boolean;
  message: string;
  analysisId: number | null;
  persistence: GatewayPersistenceInfo | null;
  isAnonymous: boolean;
  totalErrors?: number;
  errorsSummary?: {
    resultSaveErrors: number;
    errorSaveErrors: number;
  };
}

/**
 * Response completo del Gateway
 */
export interface GatewayAnalysisResponse {
  ok: boolean;
  data: GatewayAnalysisData;
  requestId: string;
}

/**
 * Body del request para análisis anónimo
 */
export interface AnonymousAnalysisRequestBody {
  inputType: GatewayInputType;
  value: string;
  tool: GatewayAnalysisTool;
  wcagVersion: WCAGVersion;
  wcagLevel: WCAGLevel;
  cumulativeWcag: boolean;
}

/**
 * Body del request para análisis autenticado
 */
export interface AuthenticatedAnalysisRequestBody extends AnonymousAnalysisRequestBody {
  userId: number;
}

/**
 * Resumen de estadísticas combinadas
 */
export interface CombinedAnalysisStats {
  total: GatewayToolStats;
  byTool: {
    'axe-core'?: GatewayToolStats;
    'equal-access'?: GatewayToolStats;
  };
}

/**
 * Agrupación de errores por tipo
 */
export interface ErrorsByType {
  violations: GatewayAnalysisResultItem[];
  needsReview: GatewayAnalysisResultItem[];
  recommendations: GatewayAnalysisResultItem[];
  passes: GatewayAnalysisResultItem[];
  incomplete: GatewayAnalysisResultItem[];
  inapplicable: GatewayAnalysisResultItem[];
}

/**
 * Agrupación de errores por impacto
 */
export interface ErrorsByImpact {
  critical: GatewayAnalysisResultItem[];
  serious: GatewayAnalysisResultItem[];
  moderate: GatewayAnalysisResultItem[];
  minor: GatewayAnalysisResultItem[];
}

/**
 * Agrupación de errores por criterio WCAG
 */
export interface ErrorsByWCAG {
  [criterion: string]: GatewayAnalysisResultItem[];
}

/**
 * Datos procesados para visualización
 */
export interface ProcessedAnalysisData {
  metadata: GatewayAnalysisMetadata;
  combinedStats: CombinedAnalysisStats;
  errorsByType: ErrorsByType;
  errorsByImpact: ErrorsByImpact;
  errorsByWCAG: ErrorsByWCAG;
  allErrors: GatewayAnalysisResultItem[];
  analysisId: number | null;
  isAnonymous: boolean;
  persistence: GatewayPersistenceInfo | null;
  requestId: string;
  timestamp: string;
}

// ===============================
// TIPOS PARA FORMULARIO DE ANÁLISIS
// ===============================
/**
 * Datos del formulario de análisis
 * Este tipo representa los datos que el usuario ingresa en el formulario
 */
export interface AnalysisFormData {
  /**
   * Tipo de entrada para el análisis
   */
  inputType: 'url' | 'html';

  /**
   * Valor de entrada (URL o HTML según inputType)
   */
  value: string;

  /**
   * Herramienta de análisis a utilizar
   */
  tool: 'axe-core' | 'equal-access' | 'both';

  /**
   * Versión WCAG a utilizar
   */
  wcagVersion: WCAGVersion;

  /**
   * Nivel WCAG a utilizar
   */
  wcagLevel: WCAGLevel;

  /**
   * Si se deben incluir criterios de versiones anteriores
   */
  cumulativeWcag: boolean;
}

/**
 * Formato legacy del formulario (usado actualmente en AnalysisForm.tsx)
 * Mantener compatibilidad hasta migración completa
 */
export interface AnalysisFormDataLegacy {
  content_type: 'URL' | 'HTML';
  source_url?: string;
  content_input?: string;
  tool_used: 'axe_core' | 'equal_access' | 'both';
  wcag_version: WCAGVersion;
  wcag_level: WCAGLevel;
}

/**
 * Convierte datos del formulario legacy al formato nuevo
 */
export function convertLegacyFormData(legacy: AnalysisFormDataLegacy): AnalysisFormData {
  // Mapear tool_used a tool
  const toolMap: Record<string, 'axe-core' | 'equal-access' | 'both'> = {
    axe_core: 'axe-core',
    equal_access: 'equal-access',
    both: 'both',
  };

  return {
    inputType: legacy.content_type === 'URL' ? 'url' : 'html',
    value: legacy.content_type === 'URL' ? (legacy.source_url ?? '') : (legacy.content_input ?? ''),
    tool: toolMap[legacy.tool_used] ?? 'axe-core',
    wcagVersion: legacy.wcag_version,
    wcagLevel: legacy.wcag_level,
    cumulativeWcag: true, // Default para legacy forms
  };
}

// ===============================
// INTERFACE PRINCIPAL
// ===============================
export interface Analysis extends BaseEntity {
  user_id: number;
  date_analysis: string;
  content_type: AnalysisContentType;
  content_input: string;
  source_url?: string | null;
  tool_used: AnalysisTool;
  status: AnalysisStatus;
  summary_result?: string | null;
  result_json?: AnalysisResultJSON | null;
  error_message?: string | null;
  duration_ms?: number | null;
  wcag_version: WCAGVersion;
  wcag_level: WCAGLevel;
}

// ===============================
// TIPOS PARA RESULT_JSON
// ===============================
export interface AnalysisResultJSON {
  violations: number;
  passes: number;
  incomplete?: number;
  inapplicable?: number;
  results?: EnrichedAccessibilityResult[];
  summary?: {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    incompleteTests?: number;
  };
  metadata?: {
    analysisDate: string;
    tool: string;
    wcagVersion: WCAGVersion;
    wcagLevel: WCAGLevel;
  };
}

export interface EnrichedAccessibilityResult {
  ruleId: string;
  message: string;
  level: 'violation' | 'recommendation' | 'potentialViolation' | 'manualCheck' | 'pass';
  snippet: string;
  path: string;
  wcagLevel?: WCAGLevel;
  wcagCriteria?: string[];
  wcagVersions?: WCAGVersion[];
  tool: string;
  impact?: string;
  selector?: string;
  tags?: string[];
  severity?: 'high' | 'medium' | 'low';
}

// ===============================
// REQUEST/RESPONSE TYPES EXACTOS
// ===============================
export interface CreateAnalysisRequest {
  user_id: number;
  content_type: AnalysisContentType;
  content_input: string;
  source_url?: string | null;
  tool_used: AnalysisTool;
  wcag_version: WCAGVersion;
  wcag_level: WCAGLevel;
}

export interface UpdateAnalysisRequest {
  status?: AnalysisStatus;
  summary_result?: string;
  result_json?: AnalysisResultJSON;
  error_message?: string;
  duration_ms?: number;
  tool_used?: AnalysisTool;
  wcag_version?: WCAGVersion;
  wcag_level?: WCAGLevel;
}

export interface AnalysisResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
}

export interface AnalysisListResponse extends AnalysisResponse<Analysis[]> {
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AnalysisDetailResponse extends AnalysisResponse<Analysis> {}

export interface AnalysisCreateResponse extends AnalysisResponse<Analysis> {}

export interface AnalysisUpdateResponse extends AnalysisResponse<Analysis> {}

export interface AnalysisDeleteResponse extends AnalysisResponse<{ id: number }> {}

// ===============================
// FILTROS Y BÚSQUEDA
// ===============================
export interface AnalysisFilter {
  user_id?: number;
  status?: AnalysisStatus;
  tool_used?: AnalysisTool;
  wcag_version?: WCAGVersion;
  wcag_level?: WCAGLevel;
  content_type?: AnalysisContentType;
  date_from?: string;
  date_to?: string;
  search?: string;
  page?: number;
  limit?: number;
  sort_by?: 'id' | 'date_analysis' | 'status' | 'duration_ms' | 'user_id';
  sort_order?: 'asc' | 'desc';
}

export interface AnalysisSearchParams {
  query: string;
  filters?: Omit<AnalysisFilter, 'search'>;
}

// ===============================
// TIPOS DE OPERACIONES BATCH
// ===============================
export interface AnalysisBatchRequest {
  ids: number[];
  action: 'delete' | 'updateStatus' | 'reprocess';
  payload?: {
    status?: AnalysisStatus;
    tool_used?: AnalysisTool;
  };
}

export interface AnalysisBatchResponse
  extends AnalysisResponse<{
    processed: number;
    failed: number;
    results: Array<{
      id: number;
      success: boolean;
      error?: string;
    }>;
  }> {}

// ===============================
// MÉTRICAS Y ESTADÍSTICAS
// ===============================
export interface AnalysisMetrics {
  total: number;
  byStatus: Record<AnalysisStatus, number>;
  byTool: Record<AnalysisTool, number>;
  byContentType: Record<AnalysisContentType, number>;
  avgDuration: number;
  successRate: number;
  recentActivity: {
    today: number;
    thisWeek: number;
    thisMonth: number;
  };
  topErrors: Array<{
    error: string;
    count: number;
  }>;
}

// ===============================
// COMPARACIÓN Y REPORTES
// ===============================
export interface AnalysisComparisonRequest {
  analysisIds: number[];
  compareBy: 'results' | 'performance' | 'tools';
}

export interface AnalysisComparisonResponse
  extends AnalysisResponse<{
    analyses: Analysis[];
    comparison: {
      differences: string[];
      similarities: string[];
      recommendations: string[];
    };
  }> {}

export interface AnalysisReportRequest {
  filters?: AnalysisFilter;
  format: 'pdf' | 'excel' | 'csv';
  includeDetails: boolean;
}

export interface AnalysisReportResponse
  extends AnalysisResponse<{
    reportUrl: string;
    filename: string;
    expiresAt: string;
  }> {}

// ===============================
// CONSTANTES Y VALIDACIONES
// ===============================
export const ANALYSIS_CONTENT_TYPES: AnalysisContentType[] = ['URL', 'HTML'];

export const ANALYSIS_SORT_OPTIONS = [
  { value: 'id', labelKey: 'analysis.sort.id' },
  { value: 'date_analysis', labelKey: 'analysis.sort.date' },
  { value: 'status', labelKey: 'analysis.sort.status' },
  { value: 'duration_ms', labelKey: 'analysis.sort.duration' },
  { value: 'user_id', labelKey: 'analysis.sort.user' },
] as const;

// ===============================
// FUNCIONES DE VALIDACIÓN
// ===============================
export function validateAnalysis(data: Partial<CreateAnalysisRequest>): string[] {
  const errors: string[] = [];

  if (!data.user_id || data.user_id <= 0) {
    errors.push('User ID is required and must be a positive number');
  }

  if (!data.content_type) {
    errors.push('Content type is required');
  } else if (!ANALYSIS_CONTENT_TYPES.includes(data.content_type)) {
    errors.push(`Invalid content type: ${data.content_type}`);
  }

  if (!data.content_input || data.content_input.trim().length === 0) {
    errors.push('Content input is required');
  }

  if (data.content_type === 'URL' && data.content_input) {
    try {
      new URL(data.content_input);
    } catch {
      errors.push('Invalid URL format');
    }
  }

  if (!data.tool_used) {
    errors.push('Tool is required');
  }

  if (!data.wcag_version) {
    errors.push('WCAG version is required');
  }

  if (!data.wcag_level) {
    errors.push('WCAG level is required');
  }

  return errors;
}

export function validateAnalysisUpdate(data: Partial<UpdateAnalysisRequest>): string[] {
  const errors: string[] = [];

  if (data.duration_ms !== undefined && data.duration_ms < 0) {
    errors.push('Duration must be a positive number');
  }

  if (data.summary_result?.trim().length === 0) {
    errors.push('Summary result cannot be empty');
  }

  return errors;
}

// ===============================
// FUNCIONES HELPER
// ===============================
/**
 * Obtiene la clave de traducción i18n para un estado de análisis
 * @param status - Estado del análisis (pending, success, error)
 * @returns Clave de traducción para usar con react-i18next
 * @example
 * const t = useTranslation();
 * const label = t(getAnalysisStatusKey('pending')); // "Pendiente" / "Pending"
 */
export function getAnalysisStatusKey(status: AnalysisStatus): string {
  const keys: Record<AnalysisStatus, string> = {
    pending: 'analysis.status.pending',
    success: 'analysis.status.success',
    error: 'analysis.status.error',
  };
  return keys[status] || status;
}

/**
 * Obtiene la clave de traducción i18n para una herramienta de análisis
 * @param tool - Herramienta de análisis (axe-core, equal-access, both)
 * @returns Clave de traducción para usar con react-i18next
 * @example
 * const t = useTranslation();
 * const label = t(getAnalysisToolKey('axe-core')); // "Axe Core"
 */
export function getAnalysisToolKey(tool: AnalysisTool): string {
  const keys: Record<AnalysisTool, string> = {
    'axe-core': 'analysis.tool.axe_core',
    'equal-access': 'analysis.tool.equal_access',
    both: 'analysis.tool.both',
  };
  return keys[tool] || tool;
}

export function formatAnalysisDuration(durationMs: number | null | undefined): string {
  if (!durationMs) return 'N/A';

  if (durationMs < 1000) {
    return `${durationMs}ms`;
  } else if (durationMs < 60000) {
    return `${(durationMs / 1000).toFixed(1)}s`;
  } else {
    return `${(durationMs / 60000).toFixed(1)}min`;
  }
}

export function calculateAnalysisSuccessRate(analyses: Analysis[]): number {
  if (analyses.length === 0) return 0;

  const successCount = analyses.filter(a => a.status === 'success').length;
  return Math.round((successCount / analyses.length) * 100);
}

export function groupAnalysesByStatus(analyses: Analysis[]): Record<AnalysisStatus, Analysis[]> {
  return analyses.reduce(
    (acc, analysis) => {
      if (!acc[analysis.status]) {
        acc[analysis.status] = [];
      }
      acc[analysis.status].push(analysis);
      return acc;
    },
    {} as Record<AnalysisStatus, Analysis[]>,
  );
}

export function extractAnalysisResultSummary(resultJson: AnalysisResultJSON | null): {
  total: number;
  violations: number;
  passes: number;
  incomplete: number;
} {
  if (!resultJson) {
    return { total: 0, violations: 0, passes: 0, incomplete: 0 };
  }

  const violations = resultJson.violations || 0;
  const passes = resultJson.passes || 0;
  const incomplete = resultJson.incomplete || 0;

  return {
    total: violations + passes + incomplete,
    violations,
    passes,
    incomplete,
  };
}

// ===============================
// TIPOS PARA ANÁLISIS COMPLETO (CompositeAnalysis)
// ===============================

/**
 * DTO para error completo con sus detalles
 * Corresponde a CompleteErrorDto del microservicio
 */
export interface CompleteError {
  id: number;
  resultId: number;
  wcagCriterionId: number;
  errorCode: string;
  description: string;
  location: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * DTO para resultado completo con sus errores asociados
 * Corresponde a CompleteResultDto del microservicio
 */
export interface CompleteResult {
  id: number;
  analysisId: number;
  wcagCriterionId: number;
  wcagCriterion: string;
  level: string;
  severity: string;
  description: string;
  createdAt: string;
  updatedAt: string;
  errors: CompleteError[];
}

/**
 * DTO para análisis completo con sus resultados y errores asociados
 * Corresponde a CompleteAnalysisDto del microservicio
 */
export interface CompleteAnalysis {
  id: number;
  userId: number;
  dateAnalysis: string;
  contentType: string;
  contentInput: string | null;
  sourceUrl: string | null;
  toolUsed: string;
  status: string;
  summaryResult: string;
  resultJson: string;
  durationMs: number | null;
  wcagVersion: string;
  wcagLevel: string;
  axeViolations: number | null;
  axeNeedsReview: number | null;
  axeRecommendations: number | null;
  axePasses: number | null;
  axeIncomplete: number | null;
  axeInapplicable: number | null;
  eaViolations: number | null;
  eaNeedsReview: number | null;
  eaRecommendations: number | null;
  eaPasses: number | null;
  eaIncomplete: number | null;
  eaInapplicable: number | null;
  createdAt: string;
  updatedAt: string;
  results: CompleteResult[];
}

/**
 * Respuesta del Gateway para análisis completo por ID
 */
export interface CompleteAnalysisResponse {
  analysis: CompleteAnalysis;
  message: string;
}

/**
 * Respuesta del Gateway para lista de análisis completos por usuario
 */
export interface CompleteAnalysesListResponse {
  analyses: CompleteAnalysis[];
  message: string;
}
