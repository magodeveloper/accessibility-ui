/**
 * @fileoverview Utilidades para Enriquecimiento de Datos de Análisis
 *
 * @module utils/analysisEnrichment
 * @description
 * Funciones para procesar y enriquecer los datos de análisis con:
 * - Cálculo de métricas (score, compliance, etc.)
 * - Agrupaciones por prioridad
 * - Rankings de errores más frecuentes
 * - Comparación de herramientas
 * - Preparación de datos para visualizaciones
 *
 * @author Accessibility Platform Team
 * @version 1.0.0
 * @created 2025-11-09
 */

import type {
  EnrichedAnalysisData,
  AnalysisMetrics,
  GroupedByPriority,
  TopIssue,
  ToolsComparison,
  WCAGCompliance,
  WCAGComplianceLevel,
  SeverityDistribution,
  ImpactChartData,
  PieChartData,
  TopIssuesChartData,
  BarChartData,
} from '@/types/analysis-results.types';
import type { ProcessedAnalysisData, GatewayImpactLevel } from '@/types/analysis.types';
import type { WCAGLevel } from '@/types/common.types';

// ===============================
// CONSTANTES
// ===============================

/** Pesos para cálculo de score (más alto = más grave) */
const SEVERITY_WEIGHTS: Record<GatewayImpactLevel, number> = {
  critical: 10,
  serious: 5,
  moderate: 2,
  minor: 1,
};

/** Colores para visualizaciones por impacto */
export const IMPACT_COLORS: Record<GatewayImpactLevel, string> = {
  critical: '#DC2626', // Rojo
  serious: '#F59E0B', // Naranja
  moderate: '#FCD34D', // Amarillo
  minor: '#10B981', // Verde
};

/** Colores para visualizaciones WCAG */
export const WCAG_COLORS: Record<WCAGLevel, string> = {
  A: '#3B82F6', // Azul
  AA: '#8B5CF6', // Púrpura
  AAA: '#EC4899', // Rosa
};

// ===============================
// CÁLCULO DE MÉTRICAS
// ===============================

/**
 * Calcula el cumplimiento WCAG por nivel
 */
function calculateWCAGCompliance(data: ProcessedAnalysisData): WCAGCompliance {
  const levelA: WCAGComplianceLevel = { passed: 0, failed: 0, percentage: 0 };
  const levelAA: WCAGComplianceLevel = { passed: 0, failed: 0, percentage: 0 };
  const levelAAA: WCAGComplianceLevel = { passed: 0, failed: 0, percentage: 0 };

  // Contar violaciones por nivel WCAG
  for (const error of data.errorsByType.violations) {
    const level = error.wcag.level;
    if (level === 'A') levelA.failed++;
    else if (level === 'AA') levelAA.failed++;
    else if (level === 'AAA') levelAAA.failed++;
  }

  // Contar pases por nivel WCAG
  for (const error of data.errorsByType.passes) {
    const level = error.wcag.level;
    if (level === 'A') levelA.passed++;
    else if (level === 'AA') levelAA.passed++;
    else if (level === 'AAA') levelAAA.passed++;
  }

  // Calcular porcentajes
  const totalA = levelA.passed + levelA.failed;
  const totalAA = levelAA.passed + levelAA.failed;
  const totalAAA = levelAAA.passed + levelAAA.failed;

  levelA.percentage = totalA > 0 ? Math.round((levelA.passed / totalA) * 100) : 100;
  levelAA.percentage = totalAA > 0 ? Math.round((levelAA.passed / totalAA) * 100) : 100;
  levelAAA.percentage = totalAAA > 0 ? Math.round((levelAAA.passed / totalAAA) * 100) : 100;

  return { levelA, levelAA, levelAAA };
}

/**
 * Calcula la distribución de severidad
 */
function calculateSeverityDistribution(data: ProcessedAnalysisData): SeverityDistribution {
  return {
    critical: data.errorsByImpact.critical.length,
    serious: data.errorsByImpact.serious.length,
    moderate: data.errorsByImpact.moderate.length,
    minor: data.errorsByImpact.minor.length,
  };
}

/**
 * Calcula el score de accesibilidad (0-100)
 * Fórmula: 100 - (errorPonderado / totalTests * 100)
 * Mayor score = mejor accesibilidad
 */
export function calculateAccessibilityScore(data: ProcessedAnalysisData): number {
  const totalErrors =
    data.errorsByImpact.critical.length * SEVERITY_WEIGHTS.critical +
    data.errorsByImpact.serious.length * SEVERITY_WEIGHTS.serious +
    data.errorsByImpact.moderate.length * SEVERITY_WEIGHTS.moderate +
    data.errorsByImpact.minor.length * SEVERITY_WEIGHTS.minor;

  const totalTests =
    data.combinedStats.total.violations +
    data.combinedStats.total.passes +
    data.combinedStats.total.incomplete;

  if (totalTests === 0) return 100;

  // Normalizar el peso total de errores al número de tests
  const errorRatio = totalErrors / totalTests;

  // Score: 100 - (ratio * 100), mínimo 0
  return Math.max(0, Math.round(100 - errorRatio * 10));
}

/**
 * Calcula todas las métricas de análisis
 */
export function calculateMetrics(data: ProcessedAnalysisData): AnalysisMetrics {
  // ✅ FIX: Contar TODOS los tipos de errores (violations + needsReview + incomplete + recommendations)
  const totalIssues = data.allErrors.length;
  const criticalIssues = data.errorsByImpact.critical.length;
  const totalTests =
    data.combinedStats.total.violations +
    data.combinedStats.total.passes +
    data.combinedStats.total.incomplete;
  const testsPassed = data.combinedStats.total.passes;
  const successRate = totalTests > 0 ? Math.round((testsPassed / totalTests) * 100) : 0;

  console.log('📊 [METRICS CALCULATION DEBUG]');
  console.log('  totalIssues (ALL TYPES):', totalIssues);
  console.log('  criticalIssues:', criticalIssues);
  console.log('  combinedStats.total:', data.combinedStats.total);
  console.log('  errorsByImpact counts:', {
    critical: data.errorsByImpact.critical.length,
    serious: data.errorsByImpact.serious.length,
    moderate: data.errorsByImpact.moderate.length,
    minor: data.errorsByImpact.minor.length,
    total:
      data.errorsByImpact.critical.length +
      data.errorsByImpact.serious.length +
      data.errorsByImpact.moderate.length +
      data.errorsByImpact.minor.length,
  });
  console.log('  allErrors by type:', {
    violation: data.allErrors.filter(e => e.type === 'violation').length,
    needsReview: data.allErrors.filter(e => e.type === 'needsReview').length,
    recommendation: data.allErrors.filter(e => e.type === 'recommendation').length,
    pass: data.allErrors.filter(e => e.type === 'pass').length,
    incomplete: data.allErrors.filter(e => e.type === 'incomplete').length,
    inapplicable: data.allErrors.filter(e => e.type === 'inapplicable').length,
  });

  return {
    totalIssues,
    criticalIssues,
    accessibilityScore: calculateAccessibilityScore(data),
    wcagCompliance: calculateWCAGCompliance(data),
    severityDistribution: calculateSeverityDistribution(data),
    totalTests,
    testsPassed,
    successRate,
  };
}

// ===============================
// AGRUPACIONES
// ===============================

/**
 * Agrupa errores por prioridad de corrección
 * - mustFix: Critical + Serious (deben corregirse)
 * - shouldFix: Moderate (deberían corregirse)
 * - couldFix: Minor (podrían corregirse)
 */
export function groupByPriority(data: ProcessedAnalysisData): GroupedByPriority {
  const mustFix = [...data.errorsByImpact.critical, ...data.errorsByImpact.serious];
  const shouldFix = data.errorsByImpact.moderate;
  const couldFix = data.errorsByImpact.minor;

  console.log('🎯 [GROUP BY PRIORITY DEBUG]');
  console.log('  mustFix count:', mustFix.length);
  console.log('  mustFix by type:', {
    violation: mustFix.filter(e => e.type === 'violation').length,
    needsReview: mustFix.filter(e => e.type === 'needsReview').length,
    recommendation: mustFix.filter(e => e.type === 'recommendation').length,
    other: mustFix.filter(e => !['violation', 'needsReview', 'recommendation'].includes(e.type))
      .length,
  });
  console.log('  shouldFix count:', shouldFix.length);
  console.log('  shouldFix by type:', {
    violation: shouldFix.filter(e => e.type === 'violation').length,
    needsReview: shouldFix.filter(e => e.type === 'needsReview').length,
    recommendation: shouldFix.filter(e => e.type === 'recommendation').length,
    other: shouldFix.filter(e => !['violation', 'needsReview', 'recommendation'].includes(e.type))
      .length,
  });
  console.log('  couldFix count:', couldFix.length);
  console.log('  couldFix by type:', {
    violation: couldFix.filter(e => e.type === 'violation').length,
    needsReview: couldFix.filter(e => e.type === 'needsReview').length,
    recommendation: couldFix.filter(e => e.type === 'recommendation').length,
    other: couldFix.filter(e => !['violation', 'needsReview', 'recommendation'].includes(e.type))
      .length,
  });

  return {
    mustFix,
    shouldFix,
    couldFix,
  };
}

// ===============================
// RANKINGS
// ===============================

/**
 * Genera ranking de top errores más frecuentes
 */
export function getTopIssues(data: ProcessedAnalysisData, limit = 10): TopIssue[] {
  // Agrupar errores por ruleId
  const issueMap = new Map<
    string,
    {
      ruleId: string;
      count: number;
      impact: GatewayImpactLevel;
      wcagCriterion: string;
      wcagLevel: WCAGLevel | null;
      description: string;
      helpUrl: string;
    }
  >();

  // Solo contar violaciones (no pases, ni incompletos)
  const violations = data.allErrors.filter(e => e.type === 'violation');

  for (const error of violations) {
    const existing = issueMap.get(error.id);
    if (existing) {
      existing.count++;
    } else {
      issueMap.set(error.id, {
        ruleId: error.id,
        count: 1,
        impact: error.impact,
        wcagCriterion: error.wcag.criterion || 'N/A',
        wcagLevel: error.wcag.level,
        description: error.help,
        helpUrl: error.helpUrl,
      });
    }
  }

  const totalViolations = violations.length;

  // Ordenar por count descendente y tomar top N
  return Array.from(issueMap.values())
    .sort((a, b) => {
      // Primero por count
      if (b.count !== a.count) return b.count - a.count;
      // Luego por severidad (si tienen mismo count)
      return SEVERITY_WEIGHTS[b.impact] - SEVERITY_WEIGHTS[a.impact];
    })
    .slice(0, limit)
    .map(issue => ({
      ...issue,
      percentage: totalViolations > 0 ? Math.round((issue.count / totalViolations) * 100) : 0,
    }));
}

// ===============================
// COMPARACIÓN DE HERRAMIENTAS
// ===============================

/**
 * Compara resultados de múltiples herramientas
 * Solo aplica cuando se usaron ambas herramientas (tool === 'both')
 */
export function compareTools(data: ProcessedAnalysisData): ToolsComparison | null {
  if (data.metadata.tool !== 'both') return null;

  // ✅ FIX: Comparar por WCAG criterion en lugar de error.id
  // Extraer criterios WCAG únicos por herramienta (solo violations)
  const axeViolations = data.allErrors.filter(e => e.tool === 'axe-core' && e.type === 'violation');
  const ibmViolations = data.allErrors.filter(
    e => e.tool === 'equal-access' && e.type === 'violation',
  );

  // Conjuntos de criterios WCAG (filtrar null/undefined)
  const axeCriteria = new Set(
    axeViolations.map(e => e.wcag?.criterion).filter((c): c is string => !!c),
  );

  const ibmCriteria = new Set(
    ibmViolations.map(e => e.wcag?.criterion).filter((c): c is string => !!c),
  );

  // DEBUG: Ver qué criterios WCAG tiene cada herramienta
  console.log('🔧 [TOOLS COMPARISON DEBUG - By WCAG Criterion]');
  console.log('  Axe Criteria:', Array.from(axeCriteria));
  console.log('  IBM Criteria:', Array.from(ibmCriteria));

  // Criterios detectados por ambas herramientas
  const commonCriteria = new Set([...axeCriteria].filter(c => ibmCriteria.has(c)));

  console.log('  Common Criteria:', Array.from(commonCriteria));
  console.log('  Axe unique criteria count:', axeCriteria.size);
  console.log('  IBM unique criteria count:', ibmCriteria.size);
  console.log('  Common criteria count:', commonCriteria.size);

  // Calcular métricas basadas en criterios WCAG
  const axeOnly = axeCriteria.size - commonCriteria.size;
  const ibmOnly = ibmCriteria.size - commonCriteria.size;
  const totalUnique = axeCriteria.size + ibmCriteria.size - commonCriteria.size;
  const agreement = totalUnique > 0 ? Math.round((commonCriteria.size / totalUnique) * 100) : 0;

  return {
    commonIssues: commonCriteria.size,
    axeOnly,
    ibmOnly,
    agreement,
    distribution: {
      'axe-core': axeViolations.length,
      'equal-access': ibmViolations.length,
    },
  };
}

// ===============================
// ENRIQUECIMIENTO PRINCIPAL
// ===============================

/**
 * Enriquece los datos de análisis con todas las métricas y agrupaciones
 */
export function enrichAnalysisData(data: ProcessedAnalysisData): EnrichedAnalysisData {
  console.log('🔵 ===== INICIO enrichAnalysisData =====');

  // ✅ Validaciones defensivas
  if (!data) {
    console.error('❌ enrichAnalysisData: data es null o undefined');
    throw new Error('enrichAnalysisData: data es null o undefined');
  }

  if (!data.metadata) {
    console.error('❌ enrichAnalysisData: data.metadata es null o undefined');
    throw new Error('enrichAnalysisData: data.metadata es null o undefined');
  }

  console.log('📥 INPUT - ProcessedAnalysisData ESTRUCTURA:');
  console.log('  - metadata:', Object.keys(data.metadata));
  console.log('  - combinedStats:', data.combinedStats);
  console.log('  - errorsByType:', {
    violations: data.errorsByType?.violations?.length || 0,
    passes: data.errorsByType?.passes?.length || 0,
    incomplete: data.errorsByType?.incomplete?.length || 0,
    inapplicable: data.errorsByType?.inapplicable?.length || 0,
    needsReview: data.errorsByType?.needsReview?.length || 0,
    recommendations: data.errorsByType?.recommendations?.length || 0,
  });
  console.log('  - errorsByImpact:', {
    critical: data.errorsByImpact?.critical?.length || 0,
    serious: data.errorsByImpact?.serious?.length || 0,
    moderate: data.errorsByImpact?.moderate?.length || 0,
    minor: data.errorsByImpact?.minor?.length || 0,
  });
  console.log('  - errorsByWCAG:', Object.keys(data.errorsByWCAG || {}).length, 'criterios');
  console.log('  - allErrors:', data.allErrors?.length || 0, 'items');
  console.log('  - analysisId:', data.analysisId);
  console.log('  - isAnonymous:', data.isAnonymous);

  // Muestra ejemplo de un item completo con todos sus detalles
  if (data.allErrors && data.allErrors.length > 0) {
    console.log('📋 EJEMPLO DE ITEM COMPLETO (primer error):');
    console.log(JSON.stringify(data.allErrors[0], null, 2));
  }

  const metrics = calculateMetrics(data);
  console.log('📊 METRICS calculadas:', metrics);

  const groupedByPriority = groupByPriority(data);
  console.log('🎯 GROUPED BY PRIORITY:', {
    mustFix: groupedByPriority.mustFix.length,
    shouldFix: groupedByPriority.shouldFix.length,
    couldFix: groupedByPriority.couldFix.length,
  });

  const topIssues = getTopIssues(data);
  console.log('🔝 TOP ISSUES:', topIssues);

  const toolsComparison = compareTools(data);
  console.log('⚙️ TOOLS COMPARISON:', toolsComparison);

  const enrichedData = {
    ...data,
    metrics,
    groupedByPriority,
    topIssues,
    toolsComparison,
  };

  console.log('📤 OUTPUT - EnrichedAnalysisData ESTRUCTURA:');
  console.log('  ✅ Todos los datos originales de ProcessedAnalysisData se mantienen (spread)');
  console.log('  ✅ errorsByType con', data.errorsByType.violations.length, 'violations');
  console.log(
    '  ✅ Cada violation tiene:',
    data.errorsByType.violations[0]?.nodes?.length || 0,
    'nodos (ejemplo)',
  );
  console.log('  ✅ + metrics agregados');
  console.log('  ✅ + groupedByPriority agregado');
  console.log('  ✅ + topIssues agregado');
  console.log('  ✅ + toolsComparison agregado');
  console.log('🔵 ===== FIN enrichAnalysisData =====');

  return enrichedData;
}

// ===============================
// PREPARACIÓN PARA VISUALIZACIONES
// ===============================

/**
 * Prepara datos para gráfico de distribución de impacto (dona/pie)
 */
export function prepareImpactChartData(data: EnrichedAnalysisData): ImpactChartData {
  const { severityDistribution } = data.metrics;
  const total =
    severityDistribution.critical +
    severityDistribution.serious +
    severityDistribution.moderate +
    severityDistribution.minor;

  const chartData: PieChartData[] = [
    {
      name: 'Critical',
      value: severityDistribution.critical,
      color: IMPACT_COLORS.critical,
      percentage: total > 0 ? Math.round((severityDistribution.critical / total) * 100) : 0,
    },
    {
      name: 'Serious',
      value: severityDistribution.serious,
      color: IMPACT_COLORS.serious,
      percentage: total > 0 ? Math.round((severityDistribution.serious / total) * 100) : 0,
    },
    {
      name: 'Moderate',
      value: severityDistribution.moderate,
      color: IMPACT_COLORS.moderate,
      percentage: total > 0 ? Math.round((severityDistribution.moderate / total) * 100) : 0,
    },
    {
      name: 'Minor',
      value: severityDistribution.minor,
      color: IMPACT_COLORS.minor,
      percentage: total > 0 ? Math.round((severityDistribution.minor / total) * 100) : 0,
    },
  ].filter(item => item.value > 0); // Solo incluir categorías con datos

  return { data: chartData, total };
}

/**
 * Prepara datos para gráfico de top errores (barras)
 */
export function prepareTopIssuesChartData(data: EnrichedAnalysisData): TopIssuesChartData {
  const chartData: BarChartData[] = data.topIssues.map(issue => ({
    name: issue.wcagCriterion, // Usar criterio WCAG en lugar de descripción técnica
    value: issue.count,
    color: IMPACT_COLORS[issue.impact],
    label: `${issue.count} (${issue.percentage}%)`,
  }));

  const maxValue = Math.max(...chartData.map(d => d.value), 0);

  return { data: chartData, maxValue };
}

/**
 * Formatea números grandes con separadores de miles
 */
export function formatNumber(num: number): string {
  return new Intl.NumberFormat('es-ES').format(num);
}

/**
 * Formatea porcentaje con símbolo %
 */
export function formatPercentage(num: number): string {
  return `${num}%`;
}
