import type { BaseEntity } from './base.types';
import type { WCAGVersion, WCAGLevel, AnalysisStatus, AnalysisTool } from './common.types';

// ===============================
// TIPOS DE CONTENIDO
// ===============================
export type AnalysisContentType = 'URL' | 'HTML';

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
  { value: 'id', label: 'ID' },
  { value: 'date_analysis', label: 'Fecha de Análisis' },
  { value: 'status', label: 'Estado' },
  { value: 'duration_ms', label: 'Duración' },
  { value: 'user_id', label: 'Usuario' },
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

  if (data.summary_result !== undefined && data.summary_result.trim().length === 0) {
    errors.push('Summary result cannot be empty');
  }

  return errors;
}

// ===============================
// FUNCIONES HELPER
// ===============================
export function getAnalysisStatusLabel(status: AnalysisStatus): string {
  const labels: Record<AnalysisStatus, string> = {
    pending: 'Pendiente',
    success: 'Completado',
    error: 'Error',
  };
  return labels[status] || status;
}

export function getAnalysisToolLabel(tool: AnalysisTool): string {
  const labels: Record<AnalysisTool, string> = {
    'axe-core': 'Axe Core',
    'equal-access': 'IBM Equal Access',
    both: 'Ambas Herramientas',
  };
  return labels[tool] || tool;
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
