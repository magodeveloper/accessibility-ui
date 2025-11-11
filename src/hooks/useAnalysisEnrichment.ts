/**
 * @fileoverview Hook para Enriquecimiento de Datos de Análisis
 *
 * @module hooks/useAnalysisEnrichment
 * @description
 * Hook personalizado que toma datos procesados de análisis y los enriquece con:
 * - Métricas calculadas
 * - Agrupaciones por prioridad
 * - Rankings de errores
 * - Comparación de herramientas
 * - Datos preparados para visualizaciones
 *
 * @example
 * ```tsx
 * const { enrichedData, impactChartData, topIssuesChartData } = useAnalysisEnrichment(processedData);
 * ```
 */

import { useMemo } from 'react';

import type {
  EnrichedAnalysisData,
  ImpactChartData,
  TopIssuesChartData,
} from '@/types/analysis-results.types';
import type { ProcessedAnalysisData } from '@/types/analysis.types';
import {
  enrichAnalysisData,
  prepareImpactChartData,
  prepareTopIssuesChartData,
} from '@/utils/analysis/analysisEnrichment';

/**
 * Resultado del hook de enriquecimiento
 */
export interface UseAnalysisEnrichmentResult {
  /** Datos enriquecidos */
  enrichedData: EnrichedAnalysisData;
  /** Datos para gráfico de distribución de impacto */
  impactChartData: ImpactChartData;
  /** Datos para gráfico de top errores */
  topIssuesChartData: TopIssuesChartData;
  /** Indicador de si hay datos disponibles */
  hasData: boolean;
  /** Indicador de si hay múltiples herramientas */
  hasMultipleTools: boolean;
}

/**
 * Hook para enriquecer datos de análisis
 *
 * @param data - Datos procesados de análisis
 * @returns Datos enriquecidos y preparados para visualizaciones
 *
 * @example
 * ```tsx
 * function AnalysisResults({ processedData }: { processedData: ProcessedAnalysisData }) {
 *   const { enrichedData, impactChartData, topIssuesChartData } = useAnalysisEnrichment(processedData);
 *
 *   return (
 *     <div>
 *       <h2>Score: {enrichedData.metrics.accessibilityScore}</h2>
 *       <ImpactChart data={impactChartData} />
 *       <TopIssuesChart data={topIssuesChartData} />
 *     </div>
 *   );
 * }
 * ```
 */
export function useAnalysisEnrichment(
  data: ProcessedAnalysisData | null,
): UseAnalysisEnrichmentResult | null {
  // Enriquecer datos (memoizado para evitar recálculos)
  const enrichedData = useMemo(() => {
    if (!data) return null;

    console.log('🟣 ===== useAnalysisEnrichment - Llamando enrichAnalysisData =====');
    const result = enrichAnalysisData(data);
    console.log('🟣 ===== useAnalysisEnrichment - Resultado obtenido =====');

    return result;
  }, [data]);

  // Preparar datos para gráficos (memoizado)
  const impactChartData = useMemo(() => {
    if (!enrichedData) return null;
    return prepareImpactChartData(enrichedData);
  }, [enrichedData]);

  const topIssuesChartData = useMemo(() => {
    if (!enrichedData) return null;
    return prepareTopIssuesChartData(enrichedData);
  }, [enrichedData]);

  // Indicadores
  const hasData = !!enrichedData;
  const hasMultipleTools = enrichedData?.metadata.tool === 'both';

  if (!enrichedData || !impactChartData || !topIssuesChartData) {
    return null;
  }

  return {
    enrichedData,
    impactChartData,
    topIssuesChartData,
    hasData,
    hasMultipleTools,
  };
}
