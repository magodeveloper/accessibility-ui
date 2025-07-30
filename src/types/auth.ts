export type UserRole = 'ADMIN' | 'USER';

export type VisualTheme = 'CLARO' | 'OSCURO';
export type Language = 'ES' | 'EN';
export type WCAGVersion = '2.0' | '2.1' | '2.2';
export type WCAGLevel = 'A' | 'AA' | 'AAA';
export type ReportFormat = 'PDF' | 'HTML' | 'JSON' | 'EXCEL';
export type AIResponseLevel = 'BASICO' | 'INTERMEDIO' | 'DETALLADO';

export interface UserPreferences {
  wcag_version: WCAGVersion;
  wcag_level: WCAGLevel;
  language: Language;
  visual_theme: VisualTheme;
  report_format: ReportFormat;
  notifications_enabled: boolean;
  ai_response_level: AIResponseLevel;
  font_size: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  preferences: UserPreferences;
}

export interface LoginResponse {
  token: string;
  user: User;
}