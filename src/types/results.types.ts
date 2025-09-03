import type { BaseEntity } from './base.types';

// ===============================
// ENTIDAD RESULT ALINEADA CON BACKEND REAL
// ===============================

export interface Result extends BaseEntity {
  analysisId: number;
  wcagCriterionId: number;
  wcagCriterion: string;
  level: ResultLevel;
  severity: ResultSeverity;
  description: string;
}

// ===============================
// TYPES AUXILIARES
// ===============================

export type ResultLevel =
  | 'violation'
  | 'recommendation'
  | 'potentialViolation'
  | 'manualCheck'
  | 'pass';
export type ResultSeverity = 'high' | 'medium' | 'low';

// ===============================
// REQUEST/RESPONSE TYPES EXACTOS
// ===============================

export interface CreateResultRequest {
  analysisId: number;
  wcagCriterionId: number;
  wcagCriterion: string;
  level: string;
  severity: string;
  description: string;
}

export interface UpdateResultRequest {
  wcagCriterionId?: number;
  wcagCriterion?: string;
  level?: string;
  severity?: string;
  description?: string;
}

// ===============================
// RESPONSE INTERFACES
// ===============================

export interface ResultResponse<T = unknown> {
  data: T;
  success?: boolean;
  message?: string;
}

// ===============================
// FILTROS Y UTILIDADES
// ===============================

export interface ResultFilter {
  analysisId?: number;
  level?: ResultLevel;
  severity?: ResultSeverity;
  wcagCriterionId?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ResultMetrics {
  totalResults: number;
  violationCount: number;
  needsReviewCount: number;
  recommendationCount: number;
  passCount: number;
  severityBreakdown: {
    critical: number;
    serious: number;
    moderate: number;
    minor: number;
  };
  mostCommonLevel: string;
  mostCommonSeverity: string;
}

// ===============================
// VALIDADORES Y CONSTANTES
// ===============================

export const RESULT_LEVELS = [
  'violation',
  'recommendation',
  'potentialViolation',
  'manualCheck',
  'pass',
] as const;

export const RESULT_SEVERITIES = ['high', 'medium', 'low'] as const;

export const validateResultData = (data: Partial<Result>): string[] => {
  const errors: string[] = [];

  if (data.analysisId && data.analysisId <= 0) {
    errors.push('Analysis ID must be a positive number');
  }

  if (data.wcagCriterionId && data.wcagCriterionId <= 0) {
    errors.push('WCAG Criterion ID must be a positive number');
  }

  if (data.level && !RESULT_LEVELS.includes(data.level)) {
    errors.push(`Invalid result level: ${data.level}`);
  }

  if (data.severity && !RESULT_SEVERITIES.includes(data.severity)) {
    errors.push(`Invalid result severity: ${data.severity}`);
  }

  if (data.description && data.description.trim().length === 0) {
    errors.push('Description cannot be empty');
  }

  return errors;
};
