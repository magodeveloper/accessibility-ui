/**
 * @fileoverview Tipos Comunes y Enums del Sistema
 * @module types/common.types
 * @version 1.0.0
 * @author Equipo AccessibilityApp
 * @description
 * Definiciones TypeScript de tipos comunes, enums y estructuras compartidas
 * utilizadas en múltiples módulos del proyecto. Alineados con backend .NET.
 *
 * @features
 * - ✅ Enums de usuario (UserRole, UserStatus)
 * - ✅ Enums de preferencias (VisualTheme, Language, ReportFormat)
 * - ✅ Enums WCAG (WCAGVersion, WCAGLevel)
 * - ✅ Tipos de análisis (AnalysisStatus, AnalysisTool, SeverityLevel)
 * - ✅ Respuestas de API (ApiResponse, ApiError)
 * - ✅ Parámetros de consulta (QueryParams)
 * - ✅ Validación de formularios (ValidationError, FormResponse)
 * - ✅ Type-safe string literals
 *
 * @enums
 * USUARIO:
 * - UserRole: 'admin' | 'user'
 * - UserStatus: 'active' | 'inactive' | 'blocked'
 *
 * PREFERENCIAS:
 * - VisualTheme: 'light' | 'dark'
 * - Language: 'es' | 'en'
 * - ReportFormat: 'pdf' | 'html' | 'json' | 'excel'
 * - AIResponseLevel: 'basic' | 'intermediate' | 'detailed'
 *
 * WCAG:
 * - WCAGVersion: '2.0' | '2.1' | '2.2'
 * - WCAGLevel: 'A' | 'AA' | 'AAA'
 *
 * ANÁLISIS:
 * - AnalysisStatus: 'pending' | 'success' | 'error'
 * - AnalysisTool: 'axe-core' | 'equal-access' | 'both'
 * - SeverityLevel: 'low' | 'medium' | 'high' | 'critical'
 * - ImpactLevel: 'minor' | 'moderate' | 'serious' | 'critical'
 *
 * @interfaces
 * API:
 * - ApiResponse<T>: Respuesta genérica con data tipada y paginación
 * - ApiError: Estructura de error de API
 *
 * QUERY:
 * - QueryParams: Parámetros de paginación, ordenamiento y filtros
 *
 * VALIDACIÓN:
 * - ValidationError: Error de validación de campo
 * - FormResponse<T>: Respuesta de formulario con errores
 *
 * @usage
 * ```typescript
 * // Usar enums
 * const role: UserRole = 'admin';
 * const status: UserStatus = 'active';
 * const theme: VisualTheme = 'dark';
 *
 * // Respuesta de API tipada
 * const response: ApiResponse<User[]> = {
 *   success: true,
 *   data: users,
 *   pagination: { page: 1, limit: 10, total: 100, totalPages: 10 }
 * };
 *
 * @exports
 * ENUMS (11):
 * - UserRole, UserStatus, VisualTheme, Language
 * - WCAGVersion, WCAGLevel, ReportFormat, AIResponseLevel
 * - AnalysisStatus, AnalysisTool, SeverityLevel, ImpactLevel
 *
 * INTERFACES (5):
 * - ApiResponse<T>, ApiError
 * - QueryParams
 * - ValidationError, FormResponse<T>
 *
 * @see {@link @/types/user.types} - User usa UserRole y UserStatus
 * @see {@link @/types/preference.types} - Preferences usa enums de configuración
 * @see {@link @/types/analysis.types} - Analysis usa tipos de análisis
 * @see {@link @/types/base.types} - BaseResponse es similar a ApiResponse
 */

// ===============================
// ENUMS DE USUARIO
// ===============================

/**
 * Rol del usuario en el sistema
 * @type {('admin' | 'user')}
 */
export type UserRole = 'admin' | 'user';

/**
 * Estado del usuario en el sistema
 * @type {('active' | 'inactive' | 'blocked')}
 */
export type UserStatus = 'active' | 'inactive' | 'blocked';

// ===============================
// ENUMS DE PREFERENCIAS
// ===============================

/**
 * Tema visual de la interfaz
 * @type {('light' | 'dark')}
 */
export type VisualTheme = 'light' | 'dark';

/**
 * Idioma de la aplicación
 * @type {('es' | 'en')}
 */
export type Language = 'es' | 'en';

/**
 * Formato de exportación de reportes
 * @type {('pdf' | 'html' | 'json' | 'excel')}
 */
export type ReportFormat = 'pdf' | 'html' | 'json' | 'excel';

/**
 * Nivel de detalle en respuestas de IA
 * @type {('basic' | 'intermediate' | 'detailed')}
 */
export type AIResponseLevel = 'basic' | 'intermediate' | 'detailed';

// ===============================
// ENUMS WCAG
// ===============================

/**
 * Versión del estándar WCAG
 * @type {('2.0' | '2.1' | '2.2')}
 */
export type WCAGVersion = '2.0' | '2.1' | '2.2';

/**
 * Nivel de conformidad WCAG
 * @type {('A' | 'AA' | 'AAA')}
 */
export type WCAGLevel = 'A' | 'AA' | 'AAA';

// ===============================
// TIPOS DE ANÁLISIS
// ===============================

/**
 * Estado del análisis de accesibilidad
 * @type {('pending' | 'success' | 'error')}
 */
export type AnalysisStatus = 'pending' | 'success' | 'error';

/**
 * Herramienta de análisis a utilizar
 * @type {('axe-core' | 'equal-access' | 'both')}
 */
export type AnalysisTool = 'axe-core' | 'equal-access' | 'both';

/**
 * Nivel de severidad de un problema
 * @type {('low' | 'medium' | 'high' | 'critical')}
 */
export type SeverityLevel = 'low' | 'medium' | 'high' | 'critical';

/**
 * Nivel de impacto de un problema de accesibilidad
 * @type {('minor' | 'moderate' | 'serious' | 'critical')}
 */
export type ImpactLevel = 'minor' | 'moderate' | 'serious' | 'critical';

// ===============================
// TIPOS DE RESPUESTA API
// ===============================

/**
 * Respuesta genérica de la API con paginación
 *
 * @interface ApiResponse
 * @template T - Tipo de datos contenidos en la respuesta
 * @property {boolean} success - Indica si la operación fue exitosa
 * @property {T} data - Datos de la respuesta (tipados)
 * @property {string} [message] - Mensaje opcional (éxito o error)
 * @property {string[]} [errors] - Array de mensajes de error
 * @property {object} [pagination] - Información de paginación
 *
 */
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

/**
 * Estructura de error de la API
 *
 * @interface ApiError
 * @property {string} [message] - Mensaje descriptivo del error
 * @property {string} [error] - Mensaje de error alternativo
 * @property {string} [title] - Título del error (formato ProblemDetails)
 * @property {string} [detail] - Detalle del error (formato ProblemDetails)
 * @property {string} [code] - Código de error (ej: 'VALIDATION_ERROR')
 * @property {string[] | Record<string, string[]>} [errors] - Errores de validación
 * @property {Record<string, unknown>} [details] - Detalles adicionales del error
 *
 */
export interface ApiError {
  message?: string;
  error?: string;
  title?: string;
  detail?: string;
  code?: string;
  errors?: string[] | Record<string, string[]>;
  details?: Record<string, unknown>;
  [key: string]: unknown;
}

// ===============================
// TIPOS DE CONSULTA
// ===============================

/**
 * Parámetros de consulta para listados con paginación y filtros
 *
 * @interface QueryParams
 * @property {number} [page] - Número de página (base 1)
 * @property {number} [limit] - Cantidad de resultados por página
 * @property {string} [sort] - Campo por el cual ordenar
 * @property {'asc' | 'desc'} [order] - Dirección del ordenamiento
 * @property {string} [search] - Término de búsqueda
 * @property {Record<string, unknown>} [filters] - Filtros adicionales
 *
 */
export interface QueryParams {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
  search?: string;
  filters?: Record<string, unknown>;
}

// ===============================
// TIPOS DE VALIDACIÓN
// ===============================

/**
 * Error de validación de un campo de formulario
 *
 * @interface ValidationError
 * @property {string} field - Nombre del campo con error
 * @property {string} message - Mensaje descriptivo del error
 * @property {string} code - Código del error (ej: 'REQUIRED', 'INVALID_FORMAT')
 *
 */
export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

/**
 * Respuesta de formulario con datos y errores de validación
 *
 * @interface FormResponse
 * @template T - Tipo de datos en caso de éxito
 * @property {boolean} success - Indica si el formulario se procesó correctamente
 * @property {T} [data] - Datos en caso de éxito
 * @property {ValidationError[]} [errors] - Array de errores de validación
 *
 */
export interface FormResponse<T = unknown> {
  success: boolean;
  data?: T;
  errors?: ValidationError[];
}
