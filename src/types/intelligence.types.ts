/**
 * @fileoverview Intelligence Types - Tipos para el servicio de interpretación con IA
 * @description
 * Definiciones de tipos TypeScript para el servicio Intelligence API que proporciona
 * interpretaciones de resultados de análisis de accesibilidad mediante IA generativa (GPT-4o).
 *
 * @module types/intelligence.types
 * @version 1.0.0
 * @since 1.0.0
 * @see {@link @/api/services/intelligenceService} - Servicio de Intelligence
 * @see {@link @/types/analysis.types} - Tipos de análisis (para integration)
 */

import type { GatewayAnalysisResultItem } from './analysis.types';

// ===============================
// CONFIGURACIÓN
// ===============================

/**
 * Idioma disponible para interpretación
 *
 * @interface InterpretationLanguage
 * @property {string} id - Código ISO del idioma (es, en, pt, fr)
 * @property {string} name - Nombre del idioma en inglés
 * @property {string} nativeName - Nombre del idioma en su idioma nativo
 */
export interface InterpretationLanguage {
  id: string;
  name: string;
  nativeName: string;
}

/**
 * Response de idiomas disponibles
 *
 * @interface LanguagesResponse
 * @property {InterpretationLanguage[]} languages - Lista de idiomas soportados
 * @property {string} default - Idioma por defecto
 */
export interface LanguagesResponse {
  languages: InterpretationLanguage[];
  default: string;
}

/**
 * Nivel de detalle para la interpretación
 *
 * @interface InterpretationLevel
 * @property {string} id - ID del nivel (basic, intermediate, detailed)
 * @property {string} name - Nombre legible del nivel
 * @property {string} description - Descripción del nivel de detalle
 */
export interface InterpretationLevel {
  id: string;
  name: string;
  description: string;
}

/**
 * Response de niveles de detalle disponibles
 *
 * @interface LevelsResponse
 * @property {InterpretationLevel[]} levels - Lista de niveles disponibles
 * @property {string} default - Nivel por defecto
 */
export interface LevelsResponse {
  levels: InterpretationLevel[];
  default: string;
}

// ===============================
// REQUEST/RESPONSE ANÁLISIS
// ===============================

/**
 * Request para interpretación con IA
 * Debe coincidir con el backend InterpretationRequest en C#
 *
 * @interface InterpretationRequest
 * @property {string} [analysisId] - ID del análisis (opcional)
 * @property {string} [language] - Idioma de la interpretación (default: 'es')
 * @property {string} [level] - Nivel de detalle (default: 'intermediate')
 * @property {unknown} [analysisData] - Datos del análisis a interpretar
 */
export interface InterpretationRequest {
  analysisId?: string;
  language?: string;
  level?: string;
  analysisData?: unknown;
}

/**
 * Response de interpretación generada por IA
 * Debe coincidir con el backend InterpretationResponse en C#
 *
 * @interface InterpretationResponse
 * @property {boolean} ok - Indica si la operación fue exitosa
 * @property {InterpretationData} [data] - Datos de la interpretación
 * @property {string} [requestId] - ID de la petición
 */
export interface InterpretationResponse {
  ok: boolean;
  data?: InterpretationData;
  requestId?: string;
}

/**
 * Datos de la interpretación
 */
export interface InterpretationData {
  interpretation?: InterpretationResult;
  metadata?: InterpretationMetadata;
}

/**
 * Resultado de la interpretación
 */
export interface InterpretationResult {
  language?: string;
  level?: string;
  summary?: InterpretationSummary;
}

/**
 * Resumen de la interpretación
 */
export interface InterpretationSummary {
  quickSummary?: string;
}

/**
 * Metadata de la interpretación
 */
export interface InterpretationMetadata {
  processedAt?: string;
  analysisId?: string;
  processingTimeMs?: number;
  modelUsed?: string;
}

// ===============================
// HEALTH & MONITORING
// ===============================

/**
 * Response del health check del servicio Intelligence
 *
 * @interface InterpretationHealthResponse
 * @property {string} status - Estado del servicio ('healthy')
 * @property {string} service - Nombre del servicio
 * @property {string} timestamp - Timestamp del health check
 */
export interface InterpretationHealthResponse {
  status: string;
  service: string;
  timestamp: string;
}

// ===============================
// TIPOS AUXILIARES
// ===============================

/**
 * Códigos de idiomas soportados
 */
export type SupportedLanguage = 'es' | 'en' | 'pt' | 'fr';

/**
 * Niveles de detalle soportados
 */
export type SupportedDetailLevel = 'basic' | 'intermediate' | 'detailed';

/**
 * Opciones para la interpretación
 *
 * @interface InterpretationOptions
 * @property {SupportedLanguage} [language] - Idioma deseado
 * @property {SupportedDetailLevel} [detailLevel] - Nivel de detalle deseado
 */
export interface InterpretationOptions {
  language?: SupportedLanguage;
  detailLevel?: SupportedDetailLevel;
}
