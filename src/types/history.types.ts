import type { BaseEntity } from './base.types';

export interface History extends BaseEntity {
  userId: number; // Alineado con backend: UserId
  analysisId: number; // Alineado con backend: AnalysisId
}

export interface CreateHistoryRequest {
  userId: number;
  analysisId: number;
}

export interface UpdateHistoryRequest extends Partial<CreateHistoryRequest> {}

export interface HistoryResponse<T = History> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface HistoryFilter {
  userId?: number;
  analysisId?: number;
  dateFrom?: string;
  dateTo?: string;
}
