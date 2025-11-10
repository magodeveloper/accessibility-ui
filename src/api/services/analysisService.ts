/**
 * @fileoverview Servicio de Análisis de Accesibilidad Web
 * @module api/services/analysisService
 * @version 2.0.0
 * @author Accessibility Platform Team
 * @created 2025-11-09
 * @updated 2025-11-10
 *
 * @description
 * Servicio para la comunicación con el Gateway para análisis de accesibilidad web.
 * Soporta múltiples modos de operación:
 * - Análisis anónimo: Sin persistencia, resultados temporales
 * - Análisis autenticado: Con persistencia en base de datos
 * - Consulta de análisis guardados: Por ID o por usuario
 *
 * @features
 * - ✅ Análisis anónimo sin autenticación
 * - ✅ Análisis autenticado con JWT
 * - ✅ Consulta de análisis completo por ID
 * - ✅ Consulta de análisis por usuario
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
 * - GET /api/CompositeAnalysis/{id} - Obtener análisis por ID
 * - GET /api/CompositeAnalysis/by-user - Obtener análisis por usuario
 *
 * @see {@link @/types/analysis.types} - Tipos de análisis y Gateway
 * @see {@link @/api/client} - Cliente Axios
 */

import { apiClient } from '@/api/client';
import type {
  AnalysisFormData,
  AnonymousAnalysisRequestBody,
  AuthenticatedAnalysisRequestBody,
  CompleteAnalysisResponse,
  CompleteAnalysesListResponse,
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
 * Obtiene un análisis completo por ID incluyendo todos sus resultados y errores asociados
 *
 * @param analysisId - ID del análisis a obtener
 * @param token - Token JWT de autenticación
 * @returns Promise con el análisis completo
 * @throws Error si falla la petición o el análisis no existe
 *
 * @remarks
 * - Requiere autenticación con JWT
 * - El usuario solo puede acceder a sus propios análisis (a menos que sea admin)
 * - Retorna el análisis completo con resultados y errores anidados
 * - Útil para visualización detallada de análisis guardados
 *
 * @example
 * ```typescript
 * try {
 *   const token = SecureStorage.getToken();
 *   const response = await getAnalysisById(123, token);
 *   console.log('Análisis:', response.analysis);
 *   console.log('Resultados:', response.analysis.results);
 * } catch (error) {
 *   console.error('Error al obtener análisis:', error);
 * }
 * ```
 */
export const getAnalysisById = async (
  analysisId: number,
  token: string,
): Promise<CompleteAnalysisResponse> => {
  const response = await apiClient.get<CompleteAnalysisResponse>(
    `/api/CompositeAnalysis/${analysisId}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  // Validar formato de respuesta
  if (!response.data || typeof response.data !== 'object') {
    throw new Error('Invalid response format from Gateway');
  }

  if (!response.data.analysis) {
    throw new Error('Analysis not found');
  }

  return response.data;
};

/**
 * Obtiene todos los análisis completos de un usuario incluyendo resultados y errores
 *
 * @param userId - ID del usuario
 * @param token - Token JWT de autenticación
 * @returns Promise con la lista de análisis completos del usuario
 * @throws Error si falla la petición
 *
 * @remarks
 * - Requiere autenticación con JWT
 * - El usuario solo puede acceder a sus propios análisis (a menos que sea admin)
 * - Retorna lista de análisis completos con resultados y errores anidados
 * - Útil para historial de análisis del usuario
 *
 * @example
 * ```typescript
 * try {
 *   const token = SecureStorage.getToken();
 *   const response = await getAnalysesByUser(2, token);
 *   console.log('Análisis del usuario:', response.analyses);
 *   response.analyses.forEach(analysis => {
 *     console.log(`ID: ${analysis.id}, Status: ${analysis.status}`);
 *   });
 * } catch (error) {
 *   console.error('Error al obtener análisis:', error);
 * }
 * ```
 */
export const getAnalysesByUser = async (
  userId: number,
  token: string,
): Promise<CompleteAnalysesListResponse> => {
  const response = await apiClient.get<CompleteAnalysesListResponse>(
    `/api/CompositeAnalysis/by-user`,
    {
      params: { userId },
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  // Validar formato de respuesta
  if (!response.data || typeof response.data !== 'object') {
    throw new Error('Invalid response format from Gateway');
  }

  if (!response.data.analyses) {
    throw new Error('Analyses not found');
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
   * Obtener análisis completo por ID
   * @see {@link getAnalysisById}
   */
  getAnalysisById,

  /**
   * Obtener análisis completos por usuario
   * @see {@link getAnalysesByUser}
   */
  getAnalysesByUser,

  /**
   * Utilidad para convertir datos del formulario a formato Gateway
   * @see {@link convertFormDataToRequest}
   */
  convertFormDataToRequest,
};
