import type { BaseEntity } from './base.types';

// ===============================
// ENTIDAD ERROR ALINEADA CON BACKEND REAL
// ===============================

export interface Error extends BaseEntity {
  resultId: number;
  wcagCriterionId: number;
  errorCode: string;
  description: string;
  location: string;
  message: string;
  code: string;
}

// ===============================
// REQUEST/RESPONSE TYPES EXACTOS
// ===============================

export interface CreateErrorRequest {
  resultId: number;
  wcagCriterionId: number;
  errorCode: string;
  description: string;
  location: string;
  message: string;
  code: string;
}

export interface UpdateErrorRequest {
  errorCode?: string;
  description?: string;
  location?: string;
  message?: string;
  code?: string;
}

// ===============================
// RESPONSE WRAPPER
// ===============================

export interface ErrorResponse<T = unknown> {
  data: T;
  success?: boolean;
  message?: string;
}

// ===============================
// FILTROS Y UTILIDADES
// ===============================

export interface ErrorFilter {
  resultId?: number;
  wcagCriterionId?: number;
  errorCode?: string;
  location?: string;
  search?: string;
  page?: number;
  limit?: number;
}

export interface ErrorMetrics {
  totalErrors: number;
  errorsByCode: Record<string, number>;
  errorsByResult: Record<number, number>;
  mostCommonCode: string;
  mostCommonLocation: string;
}

// ===============================
// CONSTANTES
// ===============================

export const ERROR_STATUS = {
  ACTIVE: 'active',
  RESOLVED: 'resolved',
  IGNORED: 'ignored',
} as const;

export type ErrorStatus = (typeof ERROR_STATUS)[keyof typeof ERROR_STATUS];

// ===============================
// VALIDATION FUNCTIONS
// ===============================

export const validateError = (error: Partial<Error>): string[] => {
  const errors: string[] = [];

  if (!error.resultId || error.resultId <= 0) {
    errors.push('El ID del resultado es requerido y debe ser mayor a 0');
  }

  if (!error.wcagCriterionId || error.wcagCriterionId <= 0) {
    errors.push('El ID del criterio WCAG es requerido y debe ser mayor a 0');
  }

  if (!error.errorCode?.trim()) {
    errors.push('El código de error es requerido');
  }

  if (!error.description?.trim()) {
    errors.push('La descripción es requerida');
  }

  if (!error.location?.trim()) {
    errors.push('La ubicación es requerida');
  }

  if (!error.message?.trim()) {
    errors.push('El mensaje es requerido');
  }

  if (!error.code?.trim()) {
    errors.push('El código es requerido');
  }

  return errors;
};

export const validateCreateErrorRequest = (request: Partial<CreateErrorRequest>): string[] => {
  const errors: string[] = [];

  if (!request.resultId || request.resultId <= 0) {
    errors.push('El ID del resultado es requerido y debe ser mayor a 0');
  }

  if (!request.wcagCriterionId || request.wcagCriterionId <= 0) {
    errors.push('El ID del criterio WCAG es requerido y debe ser mayor a 0');
  }

  if (!request.errorCode?.trim()) {
    errors.push('El código de error es requerido');
  }

  if (!request.description?.trim()) {
    errors.push('La descripción es requerida');
  }

  if (!request.location?.trim()) {
    errors.push('La ubicación es requerida');
  }

  if (!request.message?.trim()) {
    errors.push('El mensaje es requerido');
  }

  if (!request.code?.trim()) {
    errors.push('El código es requerido');
  }

  return errors;
};

// ===============================
// HELPER FUNCTIONS
// ===============================

export const isValidError = (error: Partial<Error>): error is Error => {
  return (
    validateError(error).length === 0 &&
    typeof error.id === 'number' &&
    typeof error.createdAt === 'string' &&
    typeof error.updatedAt === 'string'
  );
};

export const isValidCreateErrorRequest = (
  request: Partial<CreateErrorRequest>,
): request is CreateErrorRequest => {
  return validateCreateErrorRequest(request).length === 0;
};
