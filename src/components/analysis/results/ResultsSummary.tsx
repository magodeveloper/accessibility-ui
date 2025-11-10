/**
 * @file ResultsSummary.tsx
 * @description Componente principal que muestra el resumen de resultados con métricas y gráficos
 *
 * @component ResultsSummary
 * @description Dashboard principal de resultados que incluye:
 * - Cards de métricas principales (score, compliance, total errores)
 * - Gráfico de distribución por impacto (donut chart)
 * - Gráfico de top errores más frecuentes (bar chart)
 * - Información de comparación de herramientas (si aplica)
 *
 * @example
 * ```tsx
 * <ResultsSummary
 *   enrichedData={enrichedAnalysisData}
 *   impactChartData={impactData}
 *   topIssuesChartData={topIssuesData}
 *   hasMultipleTools={true}
 * />
 * ```
 *
 * @created 2025-11-09
 * @author Accessibility Analysis Team
 */

import type {
  BarChartData,
  EnrichedAnalysisData,
  ImpactChartData,
  PieChartData,
  TopIssuesChartData,
} from '@/types/analysis-results.types';

import { ImpactDistributionChart } from './ImpactDistributionChart';
import { MetricCard } from './MetricCard';
import { TopIssuesChart } from './TopIssuesChart';

/**
 * Props para ResultsSummary
 */
export interface ResultsSummaryProps {
  /** Datos enriquecidos del análisis */
  enrichedData: EnrichedAnalysisData;
  /** Datos para el gráfico de distribución de impacto */
  impactChartData: ImpactChartData | PieChartData[];
  /** Datos para el gráfico de top errores */
  topIssuesChartData: TopIssuesChartData | BarChartData[];
  /** Indica si se usaron múltiples herramientas */
  hasMultipleTools: boolean;
}

/**
 * Obtiene el color de la variante según el score
 */
const getScoreVariant = (score: number): 'success' | 'warning' | 'danger' => {
  if (score >= 80) return 'success';
  if (score >= 60) return 'warning';
  return 'danger';
};

/**
 * Formatea el porcentaje de compliance WCAG
 */
const formatWCAGCompliance = (
  wcagCompliance: EnrichedAnalysisData['metrics']['wcagCompliance'],
): string => {
  const { levelA, levelAA, levelAAA } = wcagCompliance;
  return `A: ${levelA.percentage.toFixed(0)}% | AA: ${levelAA.percentage.toFixed(0)}% | AAA: ${levelAAA.percentage.toFixed(0)}%`;
};

/**
 * Componente de resumen de resultados con visualizaciones
 */
export function ResultsSummary({
  enrichedData,
  impactChartData,
  topIssuesChartData,
  hasMultipleTools,
}: Readonly<ResultsSummaryProps>) {
  const { metrics, groupedByPriority, toolsComparison } = enrichedData;

  // Normalizar los datos de los gráficos
  const impactData = Array.isArray(impactChartData) ? impactChartData : impactChartData.data;
  const topIssuesData = Array.isArray(topIssuesChartData)
    ? topIssuesChartData
    : topIssuesChartData.data;

  return (
    <div className="space-y-6">
      {/* Sección de métricas principales */}
      <div>
        <h2 className="mb-4 text-2xl font-bold">Métricas Principales</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Score de accesibilidad */}
          <MetricCard
            label="Score de Accesibilidad"
            value={`${metrics.accessibilityScore}/100`}
            variant={getScoreVariant(metrics.accessibilityScore)}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
          />

          {/* Total de errores */}
          <MetricCard
            label="Total de Errores"
            value={metrics.totalIssues}
            variant="info"
            description={`${metrics.criticalIssues} críticos`}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            }
          />

          {/* Tests ejecutados */}
          <MetricCard
            label="Tests Ejecutados"
            value={metrics.totalTests}
            variant="default"
            description={`${metrics.successRate.toFixed(1)}% exitosos`}
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            }
          />

          {/* Compliance WCAG */}
          <MetricCard
            label="Compliance WCAG"
            value={formatWCAGCompliance(metrics.wcagCompliance)}
            variant="info"
            icon={
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z"
                />
              </svg>
            }
          />
        </div>
      </div>

      {/* Sección de priorización */}
      <div>
        <h2 className="mb-4 text-2xl font-bold">Errores por Prioridad</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <MetricCard
            label="🔴 Must Fix"
            value={groupedByPriority.mustFix.length}
            variant="danger"
            description="Critical y Serious"
          />
          <MetricCard
            label="🟡 Should Fix"
            value={groupedByPriority.shouldFix.length}
            variant="warning"
            description="Moderate"
          />
          <MetricCard
            label="🟢 Could Fix"
            value={groupedByPriority.couldFix.length}
            variant="success"
            description="Minor"
          />
        </div>
      </div>

      {/* Gráficos */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Distribución por impacto */}
        <ImpactDistributionChart
          data={impactData}
          title="Distribución por Nivel de Impacto"
          height={320}
        />

        {/* Top errores */}
        <TopIssuesChart data={topIssuesData} title="Top 10 Errores Más Frecuentes" height={320} />
      </div>

      {/* Comparación de herramientas (si aplica) */}
      {hasMultipleTools && toolsComparison && (
        <div>
          <h2 className="mb-4 text-2xl font-bold">Comparación de Herramientas</h2>
          <div className="rounded-lg border border-gray-200 bg-white p-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
              <div>
                <p className="text-sm font-medium text-gray-600">Errores Comunes</p>
                <p className="mt-2 text-3xl font-bold text-gray-900">
                  {toolsComparison.commonIssues}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {toolsComparison.agreement.toFixed(1)}% de acuerdo
                </p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Solo Axe Core</p>
                <p className="mt-2 text-3xl font-bold text-blue-600">{toolsComparison.axeOnly}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Solo IBM Equal Access</p>
                <p className="mt-2 text-3xl font-bold text-purple-600">{toolsComparison.ibmOnly}</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
