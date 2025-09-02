import type { BaseEntity } from './base.types';

export interface ErrorEntry extends BaseEntity {
  result_id: number;
  error_code: string;
  description: string;
  location: string;
}

export interface CreateErrorDTO extends Omit<ErrorEntry, 'id' | 'created_at' | 'updated_at'> {}
export interface UpdateErrorDTO extends Partial<CreateErrorDTO> {}
