import type { BaseEntity } from './base.types';

export interface History extends BaseEntity {
  user_id: number;
  analysis_id: number;
}

export interface CreateHistoryDTO extends Omit<History, 'id' | 'created_at' | 'updated_at'> {}
