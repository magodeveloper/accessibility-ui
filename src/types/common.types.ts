// Tipos comunes alineados con las entidades del backend

// === ENUMS ALINEADOS CON BACKEND ===
export type UserRole = 'admin' | 'user';
export type UserStatus = 'active' | 'inactive' | 'blocked';
export type VisualTheme = 'light' | 'dark';
export type Language = 'es' | 'en';
export type WCAGVersion = '2.0' | '2.1' | '2.2';
export type WCAGLevel = 'A' | 'AA' | 'AAA';
export type ReportFormat = 'pdf' | 'html' | 'json' | 'excel';
export type AIResponseLevel = 'basic' | 'intermediate' | 'detailed';

// === TIPOS DE ANÁLISIS ===
export type AnalysisStatus = 'pending' | 'in_progress' | 'completed' | 'failed';
export type AnalysisTool = 'accessibility-mw'; // Análisis manejado completamente por la API
export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';
export type ImpactLevel = 'minor' | 'moderate' | 'serious' | 'critical';

// === TIPOS DE RESPUESTA API ===
export interface ApiResponse<T = unknown> {
  success: boolean;
  data: T;
  message?: string;
  errors?: string[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiError {
  message: string;
  code?: string;
  details?: Record<string, unknown>;
}

// === TIPOS DE CONSULTA ===
export interface QueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  search?: string;
  filters?: Record<string, unknown>;
}

// === TIPOS DE VALIDACIÓN ===
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface FormResponse<T = unknown> {
  success: boolean;
  data?: T;
  errors?: ValidationError[];
}
