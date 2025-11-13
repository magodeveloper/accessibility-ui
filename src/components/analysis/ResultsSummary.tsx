/**
 * @fileoverview Dashboard Principal de Resumen de Resultados de Accesibilidad
 *
 * @module components/analysis/results/ResultsSummary
 *
 * @description
 * Componente dashboard que presenta un resumen ejecutivo completo de los resultados del
 * análisis de accesibilidad web. Integra métricas clave, visualizaciones gráficas y
 * comparación de herramientas en una interfaz cohesiva y fácil de interpretar.
 *
 * **Arquitectura del componente:**
 * ```
 * ResultsSummary
 * ├── Sección 1: Métricas Principales (4 cards)
 * │   ├── Score de Accesibilidad (0-100)
 * │   ├── Total de Errores (+ críticos)
 * │   ├── Tests Ejecutados (+ % exitosos)
 * │   └── Compliance WCAG (A/AA/AAA)
 * ├── Sección 2: Errores por Prioridad (3 cards)
 * │   ├── Must Fix (Critical + Serious)
 * │   ├── Should Fix (Moderate)
 * │   └── Could Fix (Minor)
 * ├── Sección 3: Visualizaciones (2 gráficos)
 * │   ├── Distribución por Impacto (donut chart)
 * │   └── Top 10 Errores (bar chart)
 * └── Sección 4: Comparación de Herramientas (condicional)
 *     ├── Errores Comunes
 *     ├── Solo Axe Core
 *     └── Solo IBM Equal Access
 * ```
 *
 * **Características principales:**
 * - **Dashboard ejecutivo**: Vista general de alto nivel para toma de decisiones
 * - **Métricas accionables**: KPIs clave con variantes visuales (success/warning/danger)
 * - **Visualizaciones interactivas**: Gráficos Recharts con tooltips y leyendas
 * - **Sistema de priorización**: Clasificación Must/Should/Could Fix
 * - **Comparación de herramientas**: Análisis de coincidencias entre Axe Core e IBM
 * - **Responsive design**: Grid adaptable de 1 a 4 columnas según viewport
 * - **Componentes reutilizables**: MetricCard, ImpactDistributionChart, TopIssuesChart
 *
 * **Sección 1: Métricas Principales**
 *
 * | Métrica | Valor | Descripción Adicional | Colores |
 * |---------|-------|----------------------|---------|
 * | **Score de Accesibilidad** | 0-100 | - | Verde (≥80), Amarillo (60-79), Rojo (<60) |
 * | **Total de Errores** | Número | X críticos | Info (azul) |
 * | **Tests Ejecutados** | Número | X% exitosos | Default (gris) |
 * | **Compliance WCAG** | Porcentajes | A: X% \| AA: Y% \| AAA: Z% | Info (azul) |
 *
 * **1.1 Score de Accesibilidad**
 * - Rango: 0-100 puntos
 * - Cálculo: Basado en ratio de tests pasados vs total
 * - Variante dinámica:
 *   - ≥80: Verde (success) - Excelente accesibilidad
 *   - 60-79: Amarillo (warning) - Accesibilidad aceptable con mejoras necesarias
 *   - <60: Rojo (danger) - Accesibilidad deficiente, acción urgente requerida
 * - Icono: Checkmark dentro de círculo
 *
 * **1.2 Total de Errores**
 * - Valor principal: Cantidad total de violations detectadas
 * - Descripción: Destaca cantidad de errores críticos
 * - Variante: Info (azul)
 * - Icono: Círculo con signo de exclamación
 * - Útil para: Entender magnitud del problema
 *
 * **1.3 Tests Ejecutados**
 * - Valor principal: Cantidad total de reglas WCAG evaluadas
 * - Descripción: Porcentaje de tests que pasaron exitosamente
 * - Variante: Default (gris)
 * - Icono: Clipboard
 * - Útil para: Verificar cobertura de testing
 *
 * **1.4 Compliance WCAG**
 * - Formato: "A: X% | AA: Y% | AAA: Z%"
 * - Muestra cumplimiento por cada nivel de conformidad WCAG
 * - Nivel A: Requisitos mínimos básicos
 * - Nivel AA: Estándar recomendado para la mayoría de sitios
 * - Nivel AAA: Máximo nivel de accesibilidad
 * - Variante: Info (azul)
 * - Icono: Badge con checkmark
 *
 * **Sección 2: Errores por Prioridad**
 *
 * Sistema de triaje inspirado en metodologías Agile (MoSCoW):
 *
 * | Prioridad | Niveles de Impacto | Color | Recomendación |
 * |-----------|-------------------|-------|---------------|
 * | **Must Fix** | Critical + Serious | Rojo | Resolver antes de lanzar |
 * | **Should Fix** | Moderate | Amarillo | Resolver en sprint actual |
 * | **Could Fix** | Minor | Verde | Backlog para futuras iteraciones |
 *
 * **2.1 Must Fix (Prioridad Alta)**
 * - Incluye: Errores Critical y Serious
 * - Impacto: Bloquean accesibilidad o causan problemas graves
 * - Acción requerida: Resolver antes de producción
 * - Color: Rojo (danger)
 * - Ejemplos: Imágenes sin alt, contraste insuficiente, navegación por teclado bloqueada
 *
 * **2.2 Should Fix (Prioridad Media)**
 * - Incluye: Errores Moderate
 * - Impacto: Dificultan pero no bloquean accesibilidad
 * - Acción requerida: Resolver en iteración actual
 * - Color: Amarillo (warning)
 * - Ejemplos: Labels poco descriptivos, orden de lectura subóptimo
 *
 * **2.3 Could Fix (Prioridad Baja)**
 * - Incluye: Errores Minor
 * - Impacto: Mejoras de UX sin impacto crítico
 * - Acción requerida: Backlog para mejora continua
 * - Color: Verde (success)
 * - Ejemplos: Redundancia de información, mejoras de formato
 *
 * **Sección 3: Visualizaciones**
 *
 * **3.1 Distribución por Nivel de Impacto (Donut Chart)**
 * - Tipo: Gráfico de dona (Recharts PieChart)
 * - Datos: Cantidad de errores por cada nivel (Critical/Serious/Moderate/Minor)
 * - Colores: Rojo/Naranja/Amarillo/Azul según severidad
 * - Altura: 320px
 * - Interactividad: Tooltip con valores absolutos y porcentajes
 * - Utilidad: Identificar rápidamente distribución de problemas
 *
 * **3.2 Top 10 Errores Más Frecuentes (Bar Chart)**
 * - Tipo: Gráfico de barras horizontales (Recharts BarChart)
 * - Datos: Las 10 reglas WCAG que más fallan
 * - Altura: 320px
 * - Eje X: Cantidad de ocurrencias
 * - Eje Y: Nombre de regla WCAG (truncado si es largo)
 * - Colores: Dinámicos según impacto de cada regla
 * - Utilidad: Priorizar esfuerzos en problemas más recurrentes
 *
 * **Sección 4: Comparación de Herramientas (condicional)**
 *
 * Solo aparece cuando `hasMultipleTools === true` (análisis con Axe Core + IBM Equal Access)
 *
 * | Métrica | Descripción | Color |
 * |---------|-------------|-------|
 * | **Errores Comunes** | Detectados por ambas herramientas | Gris |
 * | **% de Acuerdo** | Nivel de coincidencia entre tools | - |
 * | **Solo Axe Core** | Detectados únicamente por Axe | Azul |
 * | **Solo IBM Equal Access** | Detectados únicamente por IBM | Morado |
 *
 * **Interpretación:**
 * - Alto % de acuerdo (>80%): Ambas herramientas coinciden, alta confiabilidad
 * - Errores únicos de Axe: Posibles falsos positivos o mayor sensibilidad
 * - Errores únicos de IBM: Diferentes heurísticas de detección
 * - Estrategia: Priorizar errores comunes, revisar manualmente únicos
 *
 * **Flujo de datos:**
 * ```
 * 1. Padre pasa enrichedData (datos procesados del análisis)
 * 2. ResultsSummary extrae metrics, groupedByPriority, toolsComparison
 * 3. Normaliza datos de gráficos (array vs objeto con data)
 * 4. Renderiza secciones con componentes hijos (MetricCard, Charts)
 * 5. Muestra comparación de herramientas solo si aplica
 * ```
 *
 * **Ventajas del diseño:**
 * - Vista de alto nivel para stakeholders no técnicos
 * - Priorización clara con sistema Must/Should/Could
 * - Visualizaciones para identificar patrones rápidamente
 * - Composición de componentes reutilizables
 * - Responsive para diferentes dispositivos
 * - Condicional para evitar mostrar secciones sin datos
 *
 * @example
 * // Uso básico con herramienta única
 * ```tsx
 * import { ResultsSummary } from '@/components/analysis/results';
 *
 * <ResultsSummary
 *   enrichedData={analysisData}
 *   impactChartData={impactData}
 *   topIssuesChartData={topIssuesData}
 *   hasMultipleTools={false}
 * />
 * ```
 *
 * @example
 * // Con comparación de múltiples herramientas
 * ```tsx
 * <ResultsSummary
 *   enrichedData={enrichedData}
 *   impactChartData={{
 *     data: [
 *       { name: 'Critical', value: 5, color: '#dc2626' },
 *       { name: 'Serious', value: 12, color: '#ea580c' }
 *     ]
 *   }}
 *   topIssuesChartData={{
 *     data: [
 *       { name: 'color-contrast', value: 45, color: '#dc2626' },
 *       { name: 'image-alt', value: 32, color: '#ea580c' }
 *     ]
 *   }}
 *   hasMultipleTools={true}
 * />
 * ```
 *
 * @dependencies
 * - **MetricCard**: Componente presentacional para métricas individuales
 * - **ImpactDistributionChart**: Gráfico de dona con Recharts
 * - **TopIssuesChart**: Gráfico de barras con Recharts
 * - **@/types/analysis-results.types**: Definiciones TypeScript
 *
 * @performance
 * - Renderizado: Ligero (~234 líneas, principalmente composición)
 * - Re-renders: Solo cuando cambian props (enrichedData, chartData)
 * - Grid CSS: Responsive sin JavaScript adicional
 * - Charts: Renderizado optimizado por Recharts (SVG)
 *
 * @accessibility
 * - Estructura semántica: h2 para secciones, divs para layout
 * - Grid responsive: De 1 a 4 columnas según viewport
 * - Colores con contraste WCAG AA
 * - Iconos SVG con viewBox apropiado
 * - Componentes hijos tienen accesibilidad propia
 *
 * @technical
 * **Helpers implementados:**
 * - `getScoreVariant()`: Mapea score numérico a variante visual
 * - `formatWCAGCompliance()`: Formatea porcentajes de compliance
 * - Normalización de datos: Soporta array o objeto con propiedad data
 *
 * **Consideraciones de UX:**
 * - Orden de importancia: Métricas generales → Priorización → Visualizaciones → Comparación
 * - Código de colores consistente: Rojo (peligro), Amarillo (advertencia), Verde (éxito)
 * - Comparación de herramientas al final (contexto adicional, no crítico)
 * - Sección condicional evita confusión cuando no hay múltiples herramientas
 *
 * @see {@link ResultsSummaryProps} Props del componente
 * @see {@link MetricCard} Componente hijo para métricas
 * @see {@link ImpactDistributionChart} Componente hijo para gráfico de impacto
 * @see {@link TopIssuesChart} Componente hijo para gráfico de top errores
 * @see {@link AnalysisResults} Componente padre que orquesta la vista completa
 *
 * @author Accessibility Team
 * @version 2.1.0
 * @since 2024-11-09
 * @updated 2025-11-11 - Internacionalización completa añadida, JSDoc expandido con documentación detallada
 */

import { Box, Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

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
import { WcagPrinciplesChart } from './WcagPrinciplesChart';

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
  const { t } = useTranslation();
  const { metrics, groupedByPriority, toolsComparison } = enrichedData;

  // Normalizar los datos de los gráficos
  const impactData = Array.isArray(impactChartData) ? impactChartData : impactChartData.data;
  const topIssuesData = Array.isArray(topIssuesChartData)
    ? topIssuesChartData
    : topIssuesChartData.data;

  // Mapear allErrors al formato esperado por WcagPrinciplesChart
  const wcagChartErrors = enrichedData.allErrors.map(error => ({
    id: error.id,
    impact: error.impact,
    wcagCriterion: error.wcag.criterion || 'unknown',
    description: error.help,
    html: error.nodes[0]?.html,
    selector: error.nodes[0]?.target.join(', '),
  }));

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Sección de métricas principales */}
      <Box>
        <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold' }}>
          {t('analysis.results.summary.mainMetrics')}
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              lg: 'repeat(4, 1fr)',
            },
            gap: 2,
          }}
        >
          {/* Score de accesibilidad */}
          <MetricCard
            label={t('analysis.results.summary.accessibilityScore')}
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
            label={t('analysis.results.summary.totalErrors')}
            value={metrics.totalIssues}
            variant="info"
            description={t('analysis.results.summary.criticalCount', {
              count: metrics.criticalIssues,
            })}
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
            label={t('analysis.results.summary.testsExecuted')}
            value={metrics.totalTests}
            variant="default"
            description={t('analysis.results.summary.successfulRate', {
              rate: metrics.successRate.toFixed(1),
            })}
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
            label={t('analysis.results.summary.wcagCompliance')}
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
            sx={{
              '& .MuiTypography-h4': {
                fontSize: '1.25rem', // Reducido de 2.125rem (h4) a 1.25rem (h6)
              },
            }}
          />
        </Box>
      </Box>

      {/* Sección de priorización */}
      <Box>
        <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold' }}>
          {t('analysis.results.summary.errorsByPriority')}
        </Typography>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
            gap: 2,
          }}
        >
          <MetricCard
            label={`🔴 ${t('analysis.results.summary.mustFix')}`}
            value={groupedByPriority.mustFix.length}
            variant="danger"
            description={t('analysis.results.summary.mustFixDesc')}
          />
          <MetricCard
            label={`🟡 ${t('analysis.results.summary.shouldFix')}`}
            value={groupedByPriority.shouldFix.length}
            variant="warning"
            description={t('analysis.results.summary.shouldFixDesc')}
          />
          <MetricCard
            label={`🟢 ${t('analysis.results.summary.couldFix')}`}
            value={groupedByPriority.couldFix.length}
            variant="success"
            description={t('analysis.results.summary.couldFixDesc')}
          />
        </Box>
      </Box>

      {/* Gráficos */}
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'repeat(2, 1fr)' },
          gap: 3,
        }}
      >
        {/* Distribución por impacto */}
        <ImpactDistributionChart
          data={impactData}
          title={t('analysis.results.summary.impactDistributionTitle')}
          height={320}
        />

        {/* Top errores */}
        <TopIssuesChart
          data={topIssuesData}
          title={t('analysis.results.summary.topIssuesTitle')}
          height={320}
        />

        {/* Distribución por principios WCAG */}
        <Box sx={{ gridColumn: { xs: '1', lg: '1 / -1' } }}>
          <WcagPrinciplesChart errors={wcagChartErrors} />
        </Box>
      </Box>

      {/* Comparación de herramientas (si aplica) */}
      {hasMultipleTools && toolsComparison && (
        <Box>
          <Typography variant="h4" sx={{ mb: 2, fontWeight: 'bold' }}>
            {t('analysis.results.summary.toolsComparison')}
          </Typography>
          <Paper
            elevation={1}
            sx={{
              borderRadius: 1,
              border: 1,
              borderColor: 'divider',
              p: 3,
            }}
          >
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' },
                gap: 3,
              }}
            >
              <Box>
                <Typography variant="body2" fontWeight="medium" color="text.secondary">
                  {t('analysis.results.summary.commonErrors')}
                </Typography>
                <Typography variant="h3" fontWeight="bold" sx={{ mt: 1 }}>
                  {toolsComparison.commonIssues}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                  {t('analysis.results.summary.agreementRate', {
                    rate: toolsComparison.agreement.toFixed(1),
                  })}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" fontWeight="medium" color="text.secondary">
                  {t('analysis.results.summary.axeOnly')}
                </Typography>
                <Typography variant="h3" fontWeight="bold" color="primary" sx={{ mt: 1 }}>
                  {toolsComparison.axeOnly}
                </Typography>
              </Box>
              <Box>
                <Typography variant="body2" fontWeight="medium" color="text.secondary">
                  {t('analysis.results.summary.ibmOnly')}
                </Typography>
                <Typography variant="h3" fontWeight="bold" color="secondary" sx={{ mt: 1 }}>
                  {toolsComparison.ibmOnly}
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Box>
      )}
    </Box>
  );
}
