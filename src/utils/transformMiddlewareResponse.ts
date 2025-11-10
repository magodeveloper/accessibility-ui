/**
 * @fileoverview Transformador de Respuestas del Middleware a ProcessedAnalysisData
 *
 * @module utils/analysis/transformMiddlewareResponse
 *
 * @description
 * Transforma las respuestas del middleware de análisis al formato ProcessedAnalysisData
 * utilizado por los componentes de visualización de resultados.
 *
 * **Flujo de transformación:**
 * ```
 * Middleware Response (Gateway Format)
 *     ↓
 * transformMiddlewareResponse()
 *     ↓
 * ProcessedAnalysisData (UI Format)
 *     ↓
 * Components (ResultsVisualization, etc.)
 * ```
 *
 * **Formatos soportados:**
 * - ✅ Análisis autenticado (con analysisId y persistence)
 * - ✅ Análisis anónimo (sin analysisId)
 * - ✅ Single tool (axe-core o equal-access)
 * - ✅ Both tools (axe-core + equal-access)
 * - ✅ URL y HTML input types
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2024-11-09
 * @created 2024-11-09
 */

import type {
  CombinedAnalysisStats,
  ErrorsByImpact,
  ErrorsByType,
  ErrorsByWCAG,
  GatewayAnalysisMetadata,
  GatewayAnalysisResultItem,
  GatewayPersistenceInfo,
  GatewayToolResult,
  ProcessedAnalysisData,
} from '@/types/analysis.types';

/**
 * Estructura de la respuesta del middleware
 *
 * @interface MiddlewareResponse
 */
export interface MiddlewareResponse {
  ok: boolean;
  data: {
    ok: boolean;
    meta: GatewayAnalysisMetadata;
    results: GatewayToolResult[];
    total: number;
    analysisSaved: boolean;
    message: string;
    analysisId: number | null;
    persistence: GatewayPersistenceInfo | null;
    isAnonymous: boolean;
  };
  requestId: string;
}

/**
 * Transforma la respuesta del middleware al formato ProcessedAnalysisData
 *
 * Esta función es el punto de entrada principal para convertir los datos del
 * middleware al formato esperado por los componentes de visualización.
 *
 * @param response - Respuesta del middleware en formato Gateway
 * @returns Datos procesados en formato ProcessedAnalysisData
 *
 * @example
 * ```typescript
 * const middlewareResponse = await analysisService.getById(analysisId);
 * const processedData = transformMiddlewareResponse(middlewareResponse);
 * setProcessedData(processedData);
 * ```
 */
export function transformMiddlewareResponse(response: MiddlewareResponse): ProcessedAnalysisData {
  const { data, requestId } = response;
  const { meta, results, analysisId, persistence, isAnonymous } = data;

  // Construir stats combinados
  const combinedStats: CombinedAnalysisStats = buildCombinedStats(meta);

  // Extraer todos los items de todas las herramientas
  const allErrors: GatewayAnalysisResultItem[] = extractAllItems(results);

  // Agrupar errores por tipo
  const errorsByType: ErrorsByType = groupByType(allErrors);

  // Agrupar errores por impacto
  const errorsByImpact: ErrorsByImpact = groupByImpact(allErrors);

  // Agrupar errores por criterio WCAG
  const errorsByWCAG: ErrorsByWCAG = groupByWCAG(allErrors);

  return {
    metadata: meta,
    combinedStats,
    errorsByType,
    errorsByImpact,
    errorsByWCAG,
    allErrors,
    analysisId,
    isAnonymous,
    persistence,
    requestId,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Construye las estadísticas combinadas de todas las herramientas
 *
 * @param meta - Metadata del análisis con stats por herramienta
 * @returns Estadísticas combinadas
 */
function buildCombinedStats(meta: GatewayAnalysisMetadata): CombinedAnalysisStats {
  const axeStats = meta['axe-core'];
  const eaStats = meta['equal-access'];

  // Sumar stats de ambas herramientas
  const violations = (axeStats?.violations || 0) + (eaStats?.violations || 0);
  const needsReview = (axeStats?.needsReview || 0) + (eaStats?.needsReview || 0);
  const recommendations = (axeStats?.recommendations || 0) + (eaStats?.recommendations || 0);
  const passes = (axeStats?.passes || 0) + (eaStats?.passes || 0);
  const incomplete = (axeStats?.incomplete || 0) + (eaStats?.incomplete || 0);
  const inapplicable = (axeStats?.inapplicable || 0) + (eaStats?.inapplicable || 0);

  return {
    total: {
      violations,
      needsReview,
      recommendations,
      passes,
      incomplete,
      inapplicable,
    },
    byTool: {
      'axe-core': axeStats || undefined,
      'equal-access': eaStats || undefined,
    },
  };
}

/**
 * Extrae todos los items de todos los resultados de herramientas
 *
 * @param results - Array de resultados por herramienta
 * @returns Array de items
 */
function extractAllItems(results: GatewayToolResult[]): GatewayAnalysisResultItem[] {
  const allItems: GatewayAnalysisResultItem[] = [];

  for (const toolResult of results) {
    allItems.push(...toolResult.items);
  }

  return allItems;
}

/**
 * Agrupa errores por tipo
 *
 * @param errors - Array de errores
 * @returns Errores agrupados por tipo
 */
function groupByType(errors: GatewayAnalysisResultItem[]): ErrorsByType {
  return {
    violations: errors.filter(e => e.type === 'violation'),
    needsReview: errors.filter(e => e.type === 'needsReview'),
    recommendations: errors.filter(e => e.type === 'recommendation'),
    passes: errors.filter(e => e.type === 'pass'),
    incomplete: errors.filter(e => e.type === 'incomplete'),
    inapplicable: errors.filter(e => e.type === 'inapplicable'),
  };
}

/**
 * Agrupa errores por nivel de impacto
 *
 * @param errors - Array de errores
 * @returns Errores agrupados por impacto
 */
function groupByImpact(errors: GatewayAnalysisResultItem[]): ErrorsByImpact {
  return {
    critical: errors.filter(e => e.impact === 'critical'),
    serious: errors.filter(e => e.impact === 'serious'),
    moderate: errors.filter(e => e.impact === 'moderate'),
    minor: errors.filter(e => e.impact === 'minor'),
  };
}

/**
 * Agrupa errores por criterio WCAG
 *
 * @param errors - Array de errores
 * @returns Errores agrupados por criterio WCAG
 */
function groupByWCAG(errors: GatewayAnalysisResultItem[]): ErrorsByWCAG {
  const grouped: ErrorsByWCAG = {};

  for (const error of errors) {
    const criterion = error.wcag.criterion || 'unknown';
    if (!grouped[criterion]) {
      grouped[criterion] = [];
    }
    grouped[criterion].push(error);
  }

  return grouped;
}
