/**
 * @fileoverview Intelligence Service - Servicio de Interpretación de IA
 * @module api/services/intelligenceService
 * @version 1.0.0
 * @author Accessibility Platform Team
 * @created 2025-11-13
 *
 * @description
 * Servicio para la comunicación con el Intelligence API a través del Gateway.
 * Proporciona funcionalidades de interpretación de resultados de accesibilidad
 * mediante IA generativa (GPT-4o).
 *
 * @features
 * - ✅ Obtención de idiomas disponibles
 * - ✅ Obtención de niveles de detalle
 * - ✅ Análisis e interpretación de resultados con IA
 * - ✅ Health check del servicio
 * - ✅ Manejo centralizado de errores
 * - ✅ Tipos TypeScript estrictos
 *
 * @endpoints
 * - GET /api/interpretation/languages - Obtener idiomas disponibles
 * - GET /api/interpretation/levels - Obtener niveles de detalle
 * - POST /api/interpretation/analyze - Analizar resultados con IA
 * - GET /api/interpretation/health - Health check del servicio
 *
 * @see {@link @/types/intelligence.types} - Tipos del servicio Intelligence
 * @see {@link @/api/client} - Cliente Axios configurado
 */

import { apiClient } from '@/api/client';

import type {
  InterpretationLanguage,
  InterpretationLevel,
  InterpretationRequest,
  InterpretationResponse,
  InterpretationHealthResponse,
  LanguagesResponse,
  LevelsResponse,
} from '@/types/intelligence.types';

/**
 * Base path para los endpoints de Intelligence
 */
const INTELLIGENCE_BASE_PATH = '/api/interpretation';

// ===============================
// CONFIGURACIÓN
// ===============================

/**
 * Obtiene los idiomas disponibles para la interpretación
 *
 * @returns Promise<LanguagesResponse> Lista de idiomas soportados con el idioma por defecto
 * @throws {Error} Si hay error en la comunicación con el Gateway
 *
 * @example
 * ```typescript
 * const { languages, default: defaultLang } = await getLanguages();
 * console.log(languages); // [{ id: 'es', name: 'Español', nativeName: 'Español' }, ...]
 * console.log(defaultLang); // 'es'
 * ```
 */
export const getLanguages = async (): Promise<LanguagesResponse> => {
  const response = await apiClient.get<LanguagesResponse>(`${INTELLIGENCE_BASE_PATH}/languages`);
  return response.data;
};

/**
 * Obtiene los niveles de detalle disponibles para la interpretación
 *
 * @returns Promise<LevelsResponse> Lista de niveles con el nivel por defecto
 * @throws {Error} Si hay error en la comunicación con el Gateway
 *
 * @example
 * ```typescript
 * const { levels, default: defaultLevel } = await getLevels();
 * console.log(levels); // [{ id: 'basic', name: 'Básico', description: '...' }, ...]
 * console.log(defaultLevel); // 'intermediate'
 * ```
 */
export const getLevels = async (): Promise<LevelsResponse> => {
  const response = await apiClient.get<LevelsResponse>(`${INTELLIGENCE_BASE_PATH}/levels`);
  return response.data;
};

// ===============================
// ANÁLISIS E INTERPRETACIÓN
// ===============================

/**
 * Envía resultados de análisis para interpretación con IA
 *
 * @param request - Datos del análisis a interpretar
 * @returns Promise<InterpretationResponse> Interpretación generada por IA
 * @throws {Error} Si hay error en la comunicación o procesamiento
 *
 * @example
 * ```typescript
 * const interpretation = await analyzeWithAI({
 *   analysisResults: analysisData,
 *   language: 'es',
 *   detailLevel: 'intermediate'
 * });
 * console.log(interpretation.interpretation); // Texto de interpretación generado
 * ```
 */
export const analyzeWithAI = async (
  request: InterpretationRequest,
): Promise<InterpretationResponse> => {
  const response = await apiClient.post<InterpretationResponse>(
    `${INTELLIGENCE_BASE_PATH}/analyze`,
    request,
  );
  return response.data;
};

// ===============================
// HEALTH & MONITORING
// ===============================

/**
 * Verifica el estado del servicio Intelligence
 *
 * @returns Promise<InterpretationHealthResponse> Estado del servicio
 * @throws {Error} Si el servicio no está disponible
 *
 * @example
 * ```typescript
 * const health = await getHealth();
 * console.log(health.status); // 'healthy'
 * console.log(health.service); // 'Accessibility Intelligence API'
 * ```
 */
export const getHealth = async (): Promise<InterpretationHealthResponse> => {
  const response = await apiClient.get<InterpretationHealthResponse>(
    `${INTELLIGENCE_BASE_PATH}/health`,
  );
  return response.data;
};

// ===============================
// EXPORT DEFAULT
// ===============================

/**
 * Servicio de Intelligence completo
 */
export const intelligenceService = {
  getLanguages,
  getLevels,
  analyzeWithAI,
  getHealth,
};

export default intelligenceService;
