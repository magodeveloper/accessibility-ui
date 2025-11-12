/**
 * @fileoverview Exportador JSON - Convierte datos enriquecidos a JSON estructurado
 *
 * @module export/exporters/exportToJSON
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2025-11-11
 */

import type { EnrichedAnalysisData } from '@/types/analysis-results.types';

/**
 * Exporta los datos de análisis a formato JSON
 *
 * @param data - Datos enriquecidos del análisis
 * @param filename - Nombre del archivo (debe incluir .json)
 */
export const exportToJSON = (data: EnrichedAnalysisData, filename: string): void => {
  const exportData = {
    metadata: {
      exportDate: new Date().toISOString(),
      analysisId: data.analysisId,
      tool: data.metadata.tool,
      inputType: data.metadata.inputType,
      duration: data.metadata.duration,
    },
    metrics: data.metrics,
    summary: {
      totalErrors: data.allErrors.length,
      violations: data.errorsByType.violations.length,
      incomplete: data.errorsByType.incomplete.length,
      passes: data.errorsByType.passes.length,
    },
    priority: {
      mustFix: data.groupedByPriority.mustFix.length,
      shouldFix: data.groupedByPriority.shouldFix.length,
      couldFix: data.groupedByPriority.couldFix.length,
    },
    topIssues: data.topIssues,
    errors: data.allErrors,
  };

  const blob = new Blob([JSON.stringify(exportData, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};
