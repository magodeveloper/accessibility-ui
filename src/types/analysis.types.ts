import type { BaseEntity } from './base.types';
import type { WCAGVersion, WCAGLevel, AnalysisStatus, AnalysisTool } from './common.types';

export type AnalysisContentType = 'URL' | 'HTML';
export type AnalysisLevel =
  | 'violation'
  | 'recommendation'
  | 'potentialViolation'
  | 'manualCheck'
  | 'pass';

// Resultado enriquecido que viene de la API accessibility-mw
export interface EnrichedAccessibilityResult {
  ruleId: string;
  message: string;
  level: AnalysisLevel;
  snippet: string;
  path: string;
  wcagLevel?: WCAGLevel;
  wcagCriteria?: string[];
  wcagVersions?: WCAGVersion[];
  tool: string; // Información de la herramienta que viene de la API
  impact?: string;
  selector?: string;
  tags?: string[];
}

export interface AnalysisResultJSON {
  violations: number;
  passes: number;
  incomplete?: number;
  inapplicable?: number;
  results?: EnrichedAccessibilityResult[]; // Resultados detallados de la API
}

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

export interface CreateAnalysisDTO {
  user_id: number;
  content_type: AnalysisContentType;
  content_input: string;
  source_url?: string | null;
  tool_used: AnalysisTool;
  wcag_version: WCAGVersion;
  wcag_level: WCAGLevel;
}

export interface UpdateAnalysisDTO {
  status?: AnalysisStatus;
  summary_result?: string;
  result_json?: AnalysisResultJSON;
  error_message?: string;
  duration_ms?: number;
  tool_used?: AnalysisTool;
  wcag_version?: WCAGVersion;
  wcag_level?: WCAGLevel;
}

export interface DeleteAnalysisDTO {
  id: number;
}

export interface AnalysisFilter {
  user_id?: number;
  status?: AnalysisStatus;
  tool_used?: AnalysisTool;
  wcag_version?: WCAGVersion;
  wcag_level?: WCAGLevel;
  date_from?: string;
  date_to?: string;
}
