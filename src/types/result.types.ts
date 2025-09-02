import type { BaseEntity } from './base.types';

export type Severity = 'high' | 'medium' | 'low';

export interface Result extends BaseEntity {
  analysis_id: number;
  wcag_criterion: string;
  severity: Severity;
  description: string;
}

export interface CreateResultDTO extends Omit<Result, 'id' | 'created_at' | 'updated_at'> {}
export interface UpdateResultDTO extends Partial<CreateResultDTO> {}
