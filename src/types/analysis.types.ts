import type { BaseEntity } from "./base.types";

export type ContentType = 'URL' | 'HTML';

export interface Analysis extends BaseEntity {
  id: number;
  user_id: number;
  date_analysis: string;
  content_type: ContentType;
  content_input: string;
  summary_result: string;
}

export interface CreateAnalysisDTO extends Omit<Analysis, 'id' | 'created_at' | 'updated_at'> {}
export interface UpdateAnalysisDTO extends Partial<CreateAnalysisDTO> {}