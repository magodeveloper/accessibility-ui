/**
 * @fileoverview AI Recommendations Types - Tipos para recomendaciones de IA
 * @description
 * Definiciones de tipos TypeScript para el sistema de recomendaciones de accesibilidad
 * generadas por IA, incluyendo:
 * - Recomendaciones individuales con diferentes niveles de detalle
 * - Recursos educativos y enlaces de referencia
 * - Requests y responses para la API de IA
 * - Configuración de prompts por nivel de usuario
 * - Tipos de análisis y priorización de recomendaciones
 *
 * @module types/ai-recommendations.types
 * @version 1.0.0
 * @since 1.0.0
 * @see {@link @/types/analysis.types} - Tipos de análisis
 * @see {@link @/types/preference.types} - Tipos de preferencias (AiResponseLevel)
 * @see {@link @/services/aiRecommendationsService} - Servicio de IA
 *
 * @architecture
 * Estructura de tipos organizada en 5 secciones:
 *
 * 1. **Recomendación Individual**: AIRecommendation con todos los detalles
 * 2. **Recursos y Referencias**: Enlaces, tutoriales, documentación
 * 3. **Request/Response API**: DTOs para comunicación con backend
 * 4. **Configuración de Prompts**: Templates por nivel de usuario
 * 5. **Utilidades y Helpers**: Tipos auxiliares
 *
 * @levels
 * **Niveles de Detalle de Recomendaciones:**
 *
 * - **Basic (Básico):**
 *   - Lenguaje simple y no técnico
 *   - Ejemplos cotidianos y analogías
 *   - Pasos de solución muy claros (3 máximo)
 *   - Sin jerga técnica ni código
 *   - Enfoque en impacto para usuarios finales
 *
 * - **Intermediate (Intermedio):**
 *   - Terminología técnica cuando sea necesario
 *   - Contexto de criterios WCAG
 *   - Ejemplos de código básicos
 *   - Explicación del "por qué" técnico
 *   - Herramientas específicas para validar
 *
 * - **Advanced (Avanzado):**
 *   - Terminología especializada (ARIA, roles, estados)
 *   - Análisis de implicaciones arquitecturales
 *   - Múltiples estrategias de solución con pros/contras
 *   - Código completo con mejores prácticas
 *   - Referencias a especificaciones W3C/WAI-ARIA
 *   - Impacto en tecnologías asistivas específicas
 */

import type { ProcessedAnalysisData, GatewayAnalysisResultItem } from './analysis.types';
import type { AiResponseLevel } from './preference.types';

// ===============================
// RECOMENDACIÓN INDIVIDUAL
// ===============================

/**
 * Nivel de severidad de una recomendación
 */
export type RecommendationSeverity = 'critical' | 'high' | 'medium' | 'low';

/**
 * Categoría de la recomendación según el tipo de problema
 */
export type RecommendationCategory =
  | 'structure' // Problemas de estructura HTML/semántica
  | 'navigation' // Problemas de navegación y foco
  | 'multimedia' // Problemas con imágenes, video, audio
  | 'forms' // Problemas en formularios
  | 'color-contrast' // Problemas de contraste de color
  | 'aria' // Problemas con atributos ARIA
  | 'keyboard' // Problemas de accesibilidad por teclado
  | 'content' // Problemas de contenido y texto
  | 'other'; // Otros problemas

/**
 * Recomendación individual generada por IA
 *
 * @interface AIRecommendation
 * @property {string} id - Identificador único de la recomendación
 * @property {string} errorId - ID del error del análisis al que corresponde
 * @property {string} wcagCriterion - Criterio WCAG relacionado (ej: "1.4.3")
 * @property {string} wcagLevel - Nivel WCAG (A, AA, AAA)
 * @property {RecommendationSeverity} severity - Severidad del problema
 * @property {RecommendationCategory} category - Categoría del problema
 * @property {string} title - Título descriptivo de la recomendación
 * @property {string} description - Descripción en lenguaje natural
 * @property {string} impact - Impacto en usuarios (audiencias afectadas)
 * @property {string} solution - Solución paso a paso
 * @property {string} [technicalDetails] - Detalles técnicos (solo nivel avanzado)
 * @property {string} [codeExample] - Ejemplo de código para solución
 * @property {string} [badExample] - Ejemplo de código incorrecto
 * @property {string} [goodExample] - Ejemplo de código correcto
 * @property {AIResource[]} resources - Enlaces y recursos útiles
 * @property {string} estimatedEffort - Estimación de tiempo (ej: "5-10 minutos")
 * @property {number} priority - Prioridad 1-10 (10 = más urgente)
 * @property {AiResponseLevel} aiLevel - Nivel al que pertenece esta recomendación
 * @property {string[]} affectedUsers - Tipos de usuarios afectados
 * @property {string[]} tools - Herramientas sugeridas para validar
 * @property {string} generatedAt - Fecha de generación ISO
 */
export interface AIRecommendation {
  id: string;
  errorId: string;
  wcagCriterion: string;
  wcagLevel: string;
  severity: RecommendationSeverity;
  category: RecommendationCategory;
  title: string;
  description: string;
  impact: string;
  solution: string;
  technicalDetails?: string;
  codeExample?: string;
  badExample?: string;
  goodExample?: string;
  resources: AIResource[];
  estimatedEffort: string;
  priority: number;
  aiLevel: AiResponseLevel;
  affectedUsers: string[];
  tools: string[];
  generatedAt: string;
}

// ===============================
// RECURSOS Y REFERENCIAS
// ===============================

/**
 * Tipo de recurso educativo
 */
export type ResourceType = 'documentation' | 'tutorial' | 'tool' | 'article' | 'video' | 'example';

/**
 * Recurso educativo o de referencia
 *
 * @interface AIResource
 * @property {string} title - Título del recurso
 * @property {string} url - URL del recurso
 * @property {ResourceType} type - Tipo de recurso
 * @property {string} [description] - Descripción opcional del recurso
 * @property {string} [language] - Idioma del recurso (es, en)
 */
export interface AIResource {
  title: string;
  url: string;
  type: ResourceType;
  description?: string;
  language?: string;
}

// ===============================
// REQUEST/RESPONSE API
// ===============================

/**
 * Request para generar recomendaciones de IA
 *
 * @interface AIRecommendationRequest
 * @property {ProcessedAnalysisData} analysisData - Datos del análisis procesado
 * @property {AiResponseLevel} userLevel - Nivel del usuario (basic/intermediate/advanced)
 * @property {string} userLanguage - Idioma del usuario (es/en)
 * @property {number} [maxRecommendations] - Número máximo de recomendaciones (default: 10)
 * @property {string[]} [focusAreas] - Criterios WCAG específicos para enfocarse
 * @property {RecommendationSeverity[]} [severityFilter] - Filtrar por severidad
 * @property {RecommendationCategory[]} [categoryFilter] - Filtrar por categoría
 * @property {boolean} [includeCodeExamples] - Incluir ejemplos de código (default: true para intermediate/advanced)
 */
export interface AIRecommendationRequest {
  analysisData: ProcessedAnalysisData;
  userLevel: AiResponseLevel;
  userLanguage: string;
  maxRecommendations?: number;
  focusAreas?: string[];
  severityFilter?: RecommendationSeverity[];
  categoryFilter?: RecommendationCategory[];
  includeCodeExamples?: boolean;
}

/**
 * Resumen estadístico de recomendaciones
 *
 * @interface AIRecommendationsSummary
 * @property {number} totalIssues - Total de problemas encontrados
 * @property {number} criticalIssues - Problemas críticos
 * @property {number} highIssues - Problemas de alta prioridad
 * @property {number} mediumIssues - Problemas de prioridad media
 * @property {number} lowIssues - Problemas de baja prioridad
 * @property {string} estimatedTotalTime - Tiempo estimado total (ej: "2-4 horas")
 * @property {Record<RecommendationCategory, number>} issuesByCategory - Distribución por categoría
 * @property {Record<string, number>} issuesByWCAG - Distribución por criterio WCAG
 * @property {number} complianceScore - Puntuación de cumplimiento 0-100
 */
export interface AIRecommendationsSummary {
  totalIssues: number;
  criticalIssues: number;
  highIssues: number;
  mediumIssues: number;
  lowIssues: number;
  estimatedTotalTime: string;
  issuesByCategory: Record<RecommendationCategory, number>;
  issuesByWCAG: Record<string, number>;
  complianceScore: number;
}

/**
 * Response con recomendaciones de IA
 *
 * @interface AIRecommendationResponse
 * @property {AIRecommendation[]} recommendations - Lista de recomendaciones
 * @property {string} summary - Resumen general en lenguaje natural
 * @property {string} [executiveSummary] - Resumen ejecutivo (para nivel básico)
 * @property {AIRecommendationsSummary} statistics - Estadísticas del análisis
 * @property {AiResponseLevel} userLevel - Nivel del usuario que solicitó
 * @property {string} language - Idioma de las recomendaciones
 * @property {string} generatedAt - Fecha de generación ISO
 * @property {string} [cacheKey] - Key de cache (si está cacheado)
 * @property {number} [cacheExpiresAt] - Timestamp de expiración del cache
 */
export interface AIRecommendationResponse {
  recommendations: AIRecommendation[];
  summary: string;
  executiveSummary?: string;
  statistics: AIRecommendationsSummary;
  userLevel: AiResponseLevel;
  language: string;
  generatedAt: string;
  cacheKey?: string;
  cacheExpiresAt?: number;
}

/**
 * Request para generar recomendación de un solo error
 *
 * @interface SingleRecommendationRequest
 * @property {string} errorId - ID del error específico
 * @property {GatewayAnalysisResultItem} errorData - Datos completos del error
 * @property {AiResponseLevel} userLevel - Nivel del usuario
 * @property {string} userLanguage - Idioma del usuario
 * @property {boolean} [includeCodeExample] - Incluir ejemplo de código
 */
export interface SingleRecommendationRequest {
  errorId: string;
  errorData: GatewayAnalysisResultItem;
  userLevel: AiResponseLevel;
  userLanguage: string;
  includeCodeExample?: boolean;
}

// ===============================
// CONFIGURACIÓN DE PROMPTS
// ===============================

/**
 * Template de prompt para un nivel específico
 *
 * @interface PromptTemplate
 * @property {string} system - Prompt del sistema (instrucciones generales)
 * @property {string} user - Prompt del usuario (template con placeholders)
 * @property {number} maxTokens - Máximo de tokens en la respuesta
 * @property {number} temperature - Temperatura del modelo (0-1)
 */
export interface PromptTemplate {
  system: string;
  user: string;
  maxTokens: number;
  temperature: number;
}

/**
 * Configuración de prompts por nivel
 *
 * @interface AIPromptConfig
 * @property {PromptTemplate} basic - Prompts para nivel básico
 * @property {PromptTemplate} intermediate - Prompts para nivel intermedio
 * @property {PromptTemplate} advanced - Prompts para nivel avanzado
 */
export interface AIPromptConfig {
  basic: PromptTemplate;
  intermediate: PromptTemplate;
  advanced: PromptTemplate;
}

/**
 * Variables disponibles para templates de prompts
 *
 * @interface PromptVariables
 * @property {string} errorId - ID del error
 * @property {string} errorDescription - Descripción del error
 * @property {string} wcagCriterion - Criterio WCAG
 * @property {string} wcagLevel - Nivel WCAG
 * @property {string} impact - Impacto del error
 * @property {string} helpUrl - URL de ayuda
 * @property {string} [htmlSnippet] - Fragmento HTML relacionado
 * @property {string} [selector] - Selector CSS del elemento
 */
export interface PromptVariables {
  errorId: string;
  errorDescription: string;
  wcagCriterion: string;
  wcagLevel: string;
  impact: string;
  helpUrl: string;
  htmlSnippet?: string;
  selector?: string;
}

// ===============================
// UTILIDADES Y HELPERS
// ===============================

/**
 * Estado de carga de recomendaciones
 */
export type AIRecommendationLoadingState = 'idle' | 'loading' | 'generating' | 'success' | 'error';

/**
 * Estado de una recomendación en la UI
 *
 * @interface AIRecommendationUIState
 * @property {boolean} expanded - Si está expandida
 * @property {boolean} applied - Si ya fue aplicada
 * @property {boolean} dismissed - Si fue descartada por el usuario
 * @property {string} [notes] - Notas del usuario
 */
export interface AIRecommendationUIState {
  expanded: boolean;
  applied: boolean;
  dismissed: boolean;
  notes?: string;
}

/**
 * Filtros para recomendaciones
 *
 * @interface AIRecommendationFilters
 * @property {RecommendationSeverity[]} [severity] - Filtrar por severidad
 * @property {RecommendationCategory[]} [category] - Filtrar por categoría
 * @property {string[]} [wcagCriterion] - Filtrar por criterio WCAG
 * @property {boolean} [appliedOnly] - Solo aplicadas
 * @property {boolean} [pendingOnly] - Solo pendientes
 */
export interface AIRecommendationFilters {
  severity?: RecommendationSeverity[];
  category?: RecommendationCategory[];
  wcagCriterion?: string[];
  appliedOnly?: boolean;
  pendingOnly?: boolean;
}

/**
 * Ordenamiento de recomendaciones
 */
export type AIRecommendationSortBy =
  | 'priority' // Por prioridad (default)
  | 'severity' // Por severidad
  | 'wcag' // Por criterio WCAG
  | 'effort' // Por esfuerzo estimado
  | 'category'; // Por categoría

/**
 * Configuración de visualización de recomendaciones
 *
 * @interface AIRecommendationDisplayConfig
 * @property {AIRecommendationSortBy} sortBy - Criterio de ordenamiento
 * @property {boolean} groupByCategory - Agrupar por categoría
 * @property {boolean} showCodeExamples - Mostrar ejemplos de código
 * @property {boolean} showResources - Mostrar recursos
 * @property {boolean} compactView - Vista compacta
 */
export interface AIRecommendationDisplayConfig {
  sortBy: AIRecommendationSortBy;
  groupByCategory: boolean;
  showCodeExamples: boolean;
  showResources: boolean;
  compactView: boolean;
}

// ===============================
// CONSTANTES Y VALIDACIONES
// ===============================

/**
 * Severidades ordenadas por prioridad
 */
export const RECOMMENDATION_SEVERITIES: RecommendationSeverity[] = [
  'critical',
  'high',
  'medium',
  'low',
];

/**
 * Categorías de recomendaciones
 */
export const RECOMMENDATION_CATEGORIES: RecommendationCategory[] = [
  'structure',
  'navigation',
  'multimedia',
  'forms',
  'color-contrast',
  'aria',
  'keyboard',
  'content',
  'other',
];

/**
 * Mapeo de severidad a color
 */
export const SEVERITY_COLORS: Record<RecommendationSeverity, string> = {
  critical: 'error',
  high: 'warning',
  medium: 'info',
  low: 'success',
};

/**
 * Mapeo de severidad a íconos
 */
export const SEVERITY_ICONS: Record<RecommendationSeverity, string> = {
  critical: '🔴',
  high: '🟠',
  medium: '🟡',
  low: '🟢',
};

/**
 * Mapeo de categoría a íconos
 */
export const CATEGORY_ICONS: Record<RecommendationCategory, string> = {
  structure: '🏗️',
  navigation: '🧭',
  multimedia: '🎬',
  forms: '📝',
  'color-contrast': '🎨',
  aria: '♿',
  keyboard: '⌨️',
  content: '📄',
  other: '📌',
};

/**
 * Límites de configuración
 */
export const AI_RECOMMENDATION_LIMITS = {
  maxRecommendations: 50,
  minRecommendations: 1,
  defaultMaxRecommendations: 10,
  maxTokensBasic: 500,
  maxTokensIntermediate: 1000,
  maxTokensAdvanced: 2000,
  cacheExpirationHours: 24,
} as const;
