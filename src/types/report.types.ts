import type { BaseEntity } from './base.types';
import type { ReportFormat } from './common.types';

export interface Report extends BaseEntity {
  analysis_id: number;
  format: ReportFormat;
  file_path: string;
  generation_date: string;
}

export interface CreateReportDTO extends Omit<Report, 'id' | 'created_at' | 'updated_at'> {}
export interface UpdateReportDTO extends Partial<CreateReportDTO> {}
