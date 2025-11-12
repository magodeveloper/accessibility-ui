import type { EnrichedAnalysisData } from '../../types/analysis-results.types';

/**
 * Exporta los datos de análisis a formato CSV con columnas seleccionables.
 *
 * Características:
 * - Codificación UTF-8 con BOM para compatibilidad con Excel en Windows
 * - Columnas configurables según selección del usuario
 * - Escapado de comillas dobles en valores
 * - Formato estándar CSV (RFC 4180)
 *
 * @param data - Datos de análisis enriquecidos
 * @param filename - Nombre del archivo a descargar
 * @param columns - IDs de columnas a incluir en el export
 */
export function exportToCSV(data: EnrichedAnalysisData, filename: string, columns: string[]): void {
  // Mapeo de columnas: ID → { header, getValue }
  const columnMap: Record<
    string,
    { header: string; getValue: (error: (typeof data.allErrors)[0]) => string }
  > = {
    id: {
      header: 'ID',
      getValue: error => error.id,
    },
    tool: {
      header: 'Herramienta',
      getValue: error => (error.tool === 'axe-core' ? 'Axe Core' : 'IBM Equal Access'),
    },
    type: {
      header: 'Tipo',
      getValue: error => error.type,
    },
    impact: {
      header: 'Impacto',
      getValue: error => error.impact.toUpperCase(),
    },
    description: {
      header: 'Descripción',
      getValue: error => `"${error.help.replaceAll('"', '""')}"`,
    },
    wcagVersion: {
      header: 'WCAG Versión',
      getValue: error => error.wcag.version,
    },
    wcagLevel: {
      header: 'WCAG Nivel',
      getValue: error => error.wcag.level || 'N/A',
    },
    wcagCriterion: {
      header: 'Criterio WCAG',
      getValue: error => error.wcag.criterion || 'N/A',
    },
    nodes: {
      header: 'Nodos Afectados',
      getValue: error => error.nodes.length.toString(),
    },
    helpUrl: {
      header: 'URL de Ayuda',
      getValue: error => error.helpUrl,
    },
  };

  // Headers filtrados según columnas seleccionadas
  const headers = columns.map(col => columnMap[col]?.header || col);

  // Filas de datos mapeadas a las columnas seleccionadas
  const rows = data.allErrors.map(error => {
    return columns.map(col => columnMap[col]?.getValue(error) || '').join(',');
  });

  // Contenido CSV: headers + rows
  const csvContent = [headers.join(','), ...rows].join('\n');

  // BOM UTF-8 para Excel en Windows (\uFEFF)
  const csvWithBOM = '\uFEFF' + csvContent;

  // Crear Blob y descargar
  const blob = new Blob([csvWithBOM], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
