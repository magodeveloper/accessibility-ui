/**
 * @fileoverview Servicio de Análisis de Accesibilidad Web
 * @module api/services/analysisService
 * @version 1.0.0
 * @author Accessibility Platform Team
 * @created 2025-11-09
 *
 * @description
 * Servicio para la comunicación con el Gateway para análisis de accesibilidad web.
 * Soporta dos modos de operación:
 * - Análisis anónimo: Sin persistencia, resultados temporales
 * - Análisis autenticado: Con persistencia en base de datos
 *
 * @features
 * - ✅ Análisis anónimo sin autenticación
 * - ✅ Análisis autenticado con JWT
 * - ✅ Conversión automática de tipos UI ↔ Gateway
 * - ✅ Manejo centralizado de errores
 * - ✅ Validación de datos de entrada
 * - ✅ Soporte para múltiples herramientas (axe-core, equal-access, both)
 * - ✅ Soporte para múltiples versiones WCAG (2.0, 2.1, 2.2)
 * - ✅ Soporte para múltiples niveles WCAG (A, AA, AAA)
 *
 * @endpoints
 * - POST /api/analyze/anonymous - Análisis anónimo
 * - POST /api/analyze - Análisis autenticado
 *
 * @see {@link @/types/gateway-analysis.types} - Tipos de Gateway
 * @see {@link @/types/analysis.types} - Tipos de análisis
 * @see {@link @/api/client} - Cliente Axios
 */

import { apiClient } from '@/api/client';
import type {
  AnalysisFormData,
  AnonymousAnalysisRequestBody,
  AuthenticatedAnalysisRequestBody,
  GatewayAnalysisResponse,
  GatewayAnalysisTool,
  GatewayInputType,
} from '@/types/analysis.types';

/**
 * Mapper de herramienta UI a Gateway
 * Convierte el formato usado en la UI al formato esperado por el Gateway
 */
const mapToolToGateway = (tool: string): GatewayAnalysisTool => {
  const mapper: Record<string, GatewayAnalysisTool> = {
    'axe-core': 'axe-core',
    'equal-access': 'equal-access',
    both: 'both',
  };
  return mapper[tool] ?? 'axe-core';
};

/**
 * Mapper de tipo de entrada UI a Gateway
 * Convierte el formato usado en la UI al formato esperado por el Gateway
 */
const mapInputTypeToGateway = (inputType: string): GatewayInputType => {
  const mapper: Record<string, GatewayInputType> = {
    url: 'url',
    html: 'html',
  };
  return mapper[inputType] ?? 'url';
};

/**
 * Convierte datos del formulario a formato de request del Gateway
 *
 * @param formData - Datos del formulario de análisis
 * @returns Objeto con formato esperado por el Gateway
 *
 * @example
 * ```typescript
 * const formData: AnalysisFormData = {
 *   inputType: 'url',
 *   value: 'https://example.com',
 *   tool: 'axe-core',
 *   wcagVersion: '2.1',
 *   wcagLevel: 'AA',
 *   cumulativeWcag: true
 * };
 * const requestBody = convertFormDataToRequest(formData);
 * ```
 */
export const convertFormDataToRequest = (
  formData: AnalysisFormData,
): AnonymousAnalysisRequestBody => {
  return {
    inputType: mapInputTypeToGateway(formData.inputType),
    value: formData.value,
    tool: mapToolToGateway(formData.tool),
    wcagVersion: formData.wcagVersion,
    wcagLevel: formData.wcagLevel,
    cumulativeWcag: formData.cumulativeWcag,
  };
};

/**
 * Realiza un análisis de accesibilidad anónimo
 *
 * @param formData - Datos del formulario de análisis
 * @returns Promise con la respuesta del Gateway
 * @throws Error si falla la petición o el formato de respuesta es inválido
 *
 * @remarks
 * - No requiere autenticación
 * - Los resultados NO se persisten en base de datos
 * - Los resultados son temporales y se devuelven directamente
 * - El analysisId será null en la respuesta
 * - isAnonymous será true en la respuesta
 *
 * @example
 * ```typescript
 * try {
 *   const response = await analyzeAnonymous(formData);
 *   console.log('Análisis completado:', response.data);
 * } catch (error) {
 *   console.error('Error en análisis:', error);
 * }
 * ```
 */
export const analyzeAnonymous = async (
  formData: AnalysisFormData,
): Promise<GatewayAnalysisResponse> => {
  const requestBody = convertFormDataToRequest(formData);

  const response = await apiClient.post<GatewayAnalysisResponse>(
    '/api/analyze/anonymous',
    requestBody,
  );

  // Validar formato de respuesta
  if (!response.data || typeof response.data !== 'object') {
    throw new Error('Invalid response format from Gateway');
  }

  if (!response.data.ok) {
    throw new Error(response.data.data?.message ?? 'Analysis failed');
  }

  return response.data;
};

/**
 * Realiza un análisis de accesibilidad autenticado
 *
 * @param formData - Datos del formulario de análisis
 * @param userId - ID del usuario autenticado
 * @param token - Token JWT de autenticación
 * @returns Promise con la respuesta del Gateway
 * @throws Error si falla la petición o el formato de respuesta es inválido
 *
 * @remarks
 * - Requiere autenticación con JWT
 * - Los resultados SE persisten en base de datos
 * - Se crea un registro en la tabla Analysis
 * - Se crean registros en las tablas Results y Errors
 * - Se actualiza el historial del usuario
 * - El analysisId será un número válido en la respuesta
 * - isAnonymous será false en la respuesta
 * - persistence contendrá información del éxito/error de cada operación
 *
 * @example
 * ```typescript
 * try {
 *   const response = await analyzeAuthenticated(formData, userId, token);
 *   console.log('Análisis guardado con ID:', response.data.analysisId);
 * } catch (error) {
 *   console.error('Error en análisis:', error);
 * }
 * ```
 */
export const analyzeAuthenticated = async (
  formData: AnalysisFormData,
  userId: number,
  token: string,
): Promise<GatewayAnalysisResponse> => {
  const requestBody: AuthenticatedAnalysisRequestBody = {
    ...convertFormDataToRequest(formData),
    userId,
  };

  const response = await apiClient.post<GatewayAnalysisResponse>('/api/analyze', requestBody, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  // Validar formato de respuesta
  if (!response.data || typeof response.data !== 'object') {
    throw new Error('Invalid response format from Gateway');
  }

  if (!response.data.ok) {
    throw new Error(response.data.data?.message ?? 'Analysis failed');
  }

  return response.data;
};

/**
 * Objeto del servicio de análisis con todos los métodos disponibles
 *
 * @exports analysisService
 */
export const analysisService = {
  /**
   * Análisis anónimo sin persistencia
   * @see {@link analyzeAnonymous}
   */
  analyzeAnonymous,

  /**
   * Análisis autenticado con persistencia
   * @see {@link analyzeAuthenticated}
   */
  analyzeAuthenticated,

  /**
   * Utilidad para convertir datos del formulario a formato Gateway
   * @see {@link convertFormDataToRequest}
   */
  convertFormDataToRequest,
};
