import type { BaseEntity } from './base.types';
import type { ReportFormat } from './common.types';

export interface Report extends BaseEntity {
  analysisId: number; // Alineado con backend: AnalysisId
  format: ReportFormat; // Enum del backend: Pdf, Html, Json, Excel
  filePath: string; // Alineado con backend: FilePath
  generationDate: string; // Alineado con backend: GenerationDate (ISO string)
}

export interface CreateReportRequest {
  analysisId: number;
  format: ReportFormat;
  filePath: string;
  generationDate: string;
}

export interface UpdateReportRequest extends Partial<CreateReportRequest> {}

export interface ReportResponse<T = Report> {
  success: boolean;
  data?: T;
  message?: string;
}

export interface ReportFilter {
  analysisId?: number;
  format?: ReportFormat;
  generationDateFrom?: string;
  generationDateTo?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface ReportStatistics {
  totalReports: number;
  reportsByFormat: Array<{ format: ReportFormat; count: number }>;
  reportsByAnalysis: Array<{ analysisId: number; count: number }>;
  recentActivity: Array<{ date: string; count: number }>;
  averageFileSize: number;
  mostUsedFormat: ReportFormat;
}

export interface ReportDownloadRequest {
  id: number;
  format?: ReportFormat;
  includeMetadata?: boolean;
}
