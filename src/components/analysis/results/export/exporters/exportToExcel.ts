import type { EnrichedAnalysisData } from '../../types/analysis-results.types';

/**
 * Exporta los datos de análisis a formato Excel (.xlsx) con múltiples hojas y estilos.
 *
 * Características:
 * - Importación dinámica de ExcelJS (reduce bundle size)
 * - 6 hojas: Resumen, Top Errores, Todos los Errores, Cumplimiento WCAG, Distribución Impacto, Tendencia
 * - Columnas configurables para hoja de errores
 * - Estilos avanzados: colores, negrita, celdas fusionadas, filtros
 * - Anchos de columna automáticos
 * - Formato condicional según valores
 *
 * @param data - Datos de análisis enriquecidos
 * @param columns - IDs de columnas a incluir en la hoja de errores
 */
export async function exportToExcel(data: EnrichedAnalysisData, columns: string[]): Promise<void> {
  // Importación dinámica para reducir bundle size
  const ExcelJS = await import('exceljs');
  const workbook = new ExcelJS.Workbook();

  // Metadatos del workbook
  workbook.creator = 'Accessibility Analysis Tool';
  workbook.created = new Date();
  workbook.modified = new Date();
  workbook.lastPrinted = new Date();

  // ========================================
  // HOJA 1: RESUMEN EJECUTIVO
  // ========================================
  const summarySheet = workbook.addWorksheet('Resumen Ejecutivo', {
    properties: { tabColor: { argb: 'FF2563EB' } },
    views: [{ showGridLines: true }],
  });

  // Título principal
  summarySheet.mergeCells('A1:F1');
  const titleCell = summarySheet.getCell('A1');
  titleCell.value = 'REPORTE DE ACCESIBILIDAD WEB';
  titleCell.font = { size: 18, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF2563EB' },
  };
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' };
  summarySheet.getRow(1).height = 35;

  // Información general
  summarySheet.addRow([]);
  summarySheet.addRow(['INFORMACIÓN GENERAL']).font = { bold: true, size: 14 };
  summarySheet.addRow(['ID Análisis:', data.analysisId || 'Anónimo']);
  summarySheet.addRow(['Tipo de Entrada:', data.metadata.inputType]);

  // Determinar nombre de herramienta
  let toolName: string;
  if (data.metadata.tool === 'both') {
    toolName = 'Ambas';
  } else if (data.metadata.tool === 'axe-core') {
    toolName = 'Axe Core';
  } else {
    toolName = 'IBM Equal Access';
  }
  summarySheet.addRow(['Herramienta:', toolName]);
  summarySheet.addRow(['Duración:', `${data.metadata.duration}ms`]);
  summarySheet.addRow(['Fecha:', new Date().toLocaleString('es-ES')]);

  // Métricas principales
  summarySheet.addRow([]);
  summarySheet.addRow(['MÉTRICAS PRINCIPALES']).font = { bold: true, size: 14 };

  const metricsStartRow = summarySheet.lastRow!.number + 1;

  // Score de Accesibilidad
  summarySheet.addRow(['Score de Accesibilidad', data.metrics.accessibilityScore]);
  const scoreCell = summarySheet.getCell(`B${metricsStartRow}`);
  scoreCell.numFmt = '0';
  scoreCell.font = { bold: true, size: 16 };

  // Determinar color según score
  let scoreFillColor: string;
  if (data.metrics.accessibilityScore >= 80) {
    scoreFillColor = 'FF10B981'; // Verde
  } else if (data.metrics.accessibilityScore >= 60) {
    scoreFillColor = 'FFF59E0B'; // Amarillo
  } else {
    scoreFillColor = 'FFEF4444'; // Rojo
  }

  scoreCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: scoreFillColor },
  };
  scoreCell.alignment = { horizontal: 'center' };

  // Otras métricas
  summarySheet.addRow(['Total de Errores', data.metrics.totalIssues]);
  summarySheet.addRow(['Errores Críticos', data.metrics.criticalIssues]);
  summarySheet.addRow(['Tests Ejecutados', data.metrics.totalTests]);
  summarySheet.addRow(['Tests Pasados', data.metrics.testsPassed]);
  summarySheet.addRow(['Tasa de Éxito (%)', data.metrics.successRate]);

  // Errores por prioridad
  summarySheet.addRow([]);
  summarySheet.addRow(['ERRORES POR PRIORIDAD']).font = { bold: true, size: 14 };
  summarySheet.addRow(['Must Fix (Critical+Serious)', data.groupedByPriority.mustFix.length]);
  summarySheet.addRow(['Should Fix (Moderate)', data.groupedByPriority.shouldFix.length]);
  summarySheet.addRow(['Could Fix (Minor)', data.groupedByPriority.couldFix.length]);

  // Errores por tipo
  summarySheet.addRow([]);
  summarySheet.addRow(['ERRORES POR CATEGORÍA']).font = { bold: true, size: 14 };
  summarySheet.addRow(['Violations', data.errorsByType.violations.length]);
  summarySheet.addRow(['Incomplete', data.errorsByType.incomplete.length]);
  summarySheet.addRow(['Passes', data.errorsByType.passes.length]);
  summarySheet.addRow(['Inapplicable', data.errorsByType.inapplicable.length]);

  // Ajustar anchos de columna
  summarySheet.getColumn(1).width = 30;
  summarySheet.getColumn(2).width = 20;

  // ========================================
  // HOJA 2: TOP ISSUES
  // ========================================
  const topIssuesSheet = workbook.addWorksheet('Top Errores', {
    properties: { tabColor: { argb: 'FFEF4444' } },
  });

  // Headers con estilo
  const topHeaders = [
    '#',
    'Regla',
    'Descripción',
    'Impacto',
    'Ocurrencias',
    'Porcentaje',
    'Criterio WCAG',
    'Nivel WCAG',
  ];
  const topHeaderRow = topIssuesSheet.addRow(topHeaders);
  topHeaderRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  topHeaderRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1F2937' },
  };
  topHeaderRow.alignment = { horizontal: 'center', vertical: 'middle' };
  topHeaderRow.height = 25;

  // Datos de top issues
  for (const [index, issue] of data.topIssues.entries()) {
    const row = topIssuesSheet.addRow([
      index + 1,
      issue.ruleId,
      issue.description,
      issue.impact.toUpperCase(),
      issue.count,
      issue.percentage,
      issue.wcagCriterion || 'N/A',
      issue.wcagLevel || 'N/A',
    ]);

    // Colorear según impacto
    const impactCell = row.getCell(4);
    impactCell.font = { bold: true };
    switch (issue.impact) {
      case 'critical':
        impactCell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFEF4444' },
        };
        break;
      case 'serious':
        impactCell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFEA580C' },
        };
        break;
      case 'moderate':
        impactCell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF59E0B' },
        };
        break;
      default:
        impactCell.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FF3B82F6' },
        };
    }

    // Formato de porcentaje
    row.getCell(6).numFmt = '0.00"%"';
  }

  // Ajustar anchos
  topIssuesSheet.getColumn(1).width = 5;
  topIssuesSheet.getColumn(2).width = 30;
  topIssuesSheet.getColumn(3).width = 50;
  topIssuesSheet.getColumn(4).width = 12;
  topIssuesSheet.getColumn(5).width = 12;
  topIssuesSheet.getColumn(6).width = 12;
  topIssuesSheet.getColumn(7).width = 15;
  topIssuesSheet.getColumn(8).width = 12;

  // Filtros
  topIssuesSheet.autoFilter = {
    from: 'A1',
    to: 'H1',
  };

  // ========================================
  // HOJA 3: TODOS LOS ERRORES (con columnas personalizadas)
  // ========================================
  const errorsSheet = workbook.addWorksheet('Todos los Errores', {
    properties: { tabColor: { argb: 'FFF59E0B' } },
  });

  // Mapeo de columnas disponibles
  const columnMap: Record<
    string,
    {
      header: string;
      getValue: (error: (typeof data.allErrors)[0]) => string | number;
      width?: number;
    }
  > = {
    id: { header: 'ID', getValue: error => error.id, width: 30 },
    tool: {
      header: 'Herramienta',
      getValue: error => (error.tool === 'axe-core' ? 'Axe Core' : 'IBM Equal Access'),
      width: 18,
    },
    type: { header: 'Tipo', getValue: error => error.type, width: 12 },
    impact: { header: 'Impacto', getValue: error => error.impact, width: 12 },
    description: { header: 'Descripción', getValue: error => error.help, width: 60 },
    wcagVersion: { header: 'WCAG Versión', getValue: error => error.wcag.version, width: 12 },
    wcagLevel: { header: 'WCAG Nivel', getValue: error => error.wcag.level || 'N/A', width: 12 },
    wcagCriterion: {
      header: 'Criterio WCAG',
      getValue: error => error.wcag.criterion || 'N/A',
      width: 15,
    },
    nodes: { header: 'Nodos Afectados', getValue: error => error.nodes.length, width: 15 },
    helpUrl: { header: 'URL de Ayuda', getValue: error => error.helpUrl, width: 50 },
  };

  // Filtrar columnas seleccionadas
  const selectedColumnConfigs = columns
    .map(colId => ({
      id: colId,
      ...columnMap[colId],
    }))
    .filter(col => col.header); // Solo columnas válidas

  // Headers filtrados
  const errorHeaders = selectedColumnConfigs.map(col => col.header);
  const errorHeaderRow = errorsSheet.addRow(errorHeaders);
  errorHeaderRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  errorHeaderRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1F2937' },
  };
  errorHeaderRow.height = 25;

  // Datos de todos los errores (filtrados por columnas seleccionadas)
  for (const error of data.allErrors) {
    const rowData = selectedColumnConfigs.map(col => col.getValue(error));
    errorsSheet.addRow(rowData);
  }

  // Ajustar anchos de columnas según configuración
  for (const [index, col] of selectedColumnConfigs.entries()) {
    if (col.width) {
      errorsSheet.getColumn(index + 1).width = col.width;
    }
  }

  // Filtros (dinámico según número de columnas)
  const lastColumnLetter = String.fromCodePoint(64 + selectedColumnConfigs.length); // A=65
  errorsSheet.autoFilter = {
    from: 'A1',
    to: `${lastColumnLetter}1`,
  };

  // Congelar primera fila
  errorsSheet.views = [{ state: 'frozen', ySplit: 1 }];

  // ========================================
  // HOJA 4: CUMPLIMIENTO WCAG
  // ========================================
  const wcagSheet = workbook.addWorksheet('Cumplimiento WCAG', {
    properties: { tabColor: { argb: 'FF10B981' } },
  });

  // Título
  wcagSheet.mergeCells('A1:D1');
  const wcagTitle = wcagSheet.getCell('A1');
  wcagTitle.value = 'CUMPLIMIENTO WCAG';
  wcagTitle.font = { size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  wcagTitle.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF10B981' },
  };
  wcagTitle.alignment = { horizontal: 'center', vertical: 'middle' };
  wcagSheet.getRow(1).height = 30;

  // Headers
  wcagSheet.addRow([]);
  const wcagHeaders = wcagSheet.addRow(['Nivel WCAG', 'Pasados', 'Fallidos', 'Porcentaje']);
  wcagHeaders.font = { bold: true };
  wcagHeaders.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFE5E7EB' },
  };

  // Datos de cumplimiento
  const wcagData = [
    [
      'Nivel A',
      data.metrics.wcagCompliance.levelA.passed,
      data.metrics.wcagCompliance.levelA.failed,
      data.metrics.wcagCompliance.levelA.percentage,
    ],
    [
      'Nivel AA',
      data.metrics.wcagCompliance.levelAA.passed,
      data.metrics.wcagCompliance.levelAA.failed,
      data.metrics.wcagCompliance.levelAA.percentage,
    ],
    [
      'Nivel AAA',
      data.metrics.wcagCompliance.levelAAA.passed,
      data.metrics.wcagCompliance.levelAAA.failed,
      data.metrics.wcagCompliance.levelAAA.percentage,
    ],
  ];

  for (const rowData of wcagData) {
    const row = wcagSheet.addRow(rowData);
    const percentCell = row.getCell(4);
    percentCell.numFmt = '0.00"%"';

    // Colorear según porcentaje
    const percentage = rowData[3] as number;
    if (percentage >= 80) {
      percentCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF10B981' },
      };
    } else if (percentage >= 60) {
      percentCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF59E0B' },
      };
    } else {
      percentCell.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFEF4444' },
      };
    }
  }

  // Ajustar anchos
  wcagSheet.getColumn(1).width = 15;
  wcagSheet.getColumn(2).width = 15;
  wcagSheet.getColumn(3).width = 15;
  wcagSheet.getColumn(4).width = 15;

  // ========================================
  // HOJA 5: DISTRIBUCIÓN POR IMPACTO
  // ========================================
  const impactSheet = workbook.addWorksheet('Distribución Impacto', {
    properties: { tabColor: { argb: 'FF8B5CF6' } },
  });

  // Headers
  const impactHeaders = impactSheet.addRow(['Nivel de Impacto', 'Cantidad', 'Porcentaje']);
  impactHeaders.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  impactHeaders.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1F2937' },
  };

  // Calcular distribución
  const totalErrors = data.allErrors.length;
  const impactCounts = {
    critical: data.allErrors.filter(e => e.impact === 'critical').length,
    serious: data.allErrors.filter(e => e.impact === 'serious').length,
    moderate: data.allErrors.filter(e => e.impact === 'moderate').length,
    minor: data.allErrors.filter(e => e.impact === 'minor').length,
  };

  const impactData = [
    ['Critical', impactCounts.critical, (impactCounts.critical / totalErrors) * 100],
    ['Serious', impactCounts.serious, (impactCounts.serious / totalErrors) * 100],
    ['Moderate', impactCounts.moderate, (impactCounts.moderate / totalErrors) * 100],
    ['Minor', impactCounts.minor, (impactCounts.minor / totalErrors) * 100],
  ];

  for (const rowData of impactData) {
    const row = impactSheet.addRow(rowData);
    row.getCell(3).numFmt = '0.00"%"';
  }

  // Ajustar anchos
  impactSheet.getColumn(1).width = 20;
  impactSheet.getColumn(2).width = 15;
  impactSheet.getColumn(3).width = 15;

  // ========================================
  // HOJA 6: TENDENCIA DE TOP ISSUES
  // ========================================
  const trendSheet = workbook.addWorksheet('Tendencia Top Issues', {
    properties: { tabColor: { argb: 'FF06B6D4' } },
  });

  // Título
  trendSheet.mergeCells('A1:C1');
  const trendTitle = trendSheet.getCell('A1');
  trendTitle.value = '📊 TENDENCIA DE TOP ISSUES';
  trendTitle.font = { size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  trendTitle.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF06B6D4' },
  };
  trendTitle.alignment = { horizontal: 'center', vertical: 'middle' };
  trendSheet.getRow(1).height = 30;

  // Headers
  trendSheet.addRow([]);
  const trendHeaders = trendSheet.addRow(['Posición', 'Regla', 'Ocurrencias']);
  trendHeaders.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  trendHeaders.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF1F2937' },
  };

  // Datos de tendencia (top 10 issues)
  for (const [index, issue] of data.topIssues.slice(0, 10).entries()) {
    const row = trendSheet.addRow([index + 1, issue.ruleId, issue.count]);
    if (index % 2 === 0) {
      row.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFF3F4F6' },
      };
    }
  }

  trendSheet.getColumn(1).width = 12;
  trendSheet.getColumn(2).width = 35;
  trendSheet.getColumn(3).width = 15;

  // ========================================
  // GENERAR Y DESCARGAR ARCHIVO
  // ========================================
  // Generar nombre con fecha actual
  const now = new Date();
  const dateStr = now.toISOString().split('T')[0]; // YYYY-MM-DD
  const finalFilename = `reporte_analisis_${dateStr}.xlsx`;

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = finalFilename;
  link.click();
  URL.revokeObjectURL(url);
}
