/**
 * @fileoverview Sistema Completo de Exportación Multi-Formato para Resultados de Accesibilidad
 *
 * @module components/analysis/results/ResultsExportButtons
 *
 * @description
 * Componente avanzado que proporciona capacidades de exportación profesional de resultados de análisis
 * de accesibilidad web en 5 formatos diferentes, cada uno optimizado para casos de uso específicos.
 *
 * **Arquitectura del componente:**
 * ```
 * ResultsExportButtons
 * ├── Estado de exportación (progreso, formato activo)
 * ├── Historial de exportaciones (localStorage)
 * ├── Generadores de formato (JSON, CSV, Excel, HTML, PDF)
 * ├── Sistema de gráficos (Chart.js → Canvas → PNG → PDF)
 * └── UI de botones y modal de historial
 * ```
 *
 * **Características principales:**
 * - **Multi-formato**: 5 formatos de exportación profesionales
 * - **Progreso en tiempo real**: Barra de progreso durante generación
 * - **Historial persistente**: Registro de exportaciones en localStorage
 * - **Gráficos avanzados**: 5 tipos de visualizaciones con Chart.js
 * - **Importación dinámica**: Bibliotecas cargadas solo cuando se necesitan
 * - **Manejo de errores**: Recuperación graceful con mensajes al usuario
 * - **Tipado completo**: TypeScript en toda la implementación
 * - **Responsive**: Adaptable a dispositivos móviles
 *
 * **Formatos de exportación disponibles:**
 *
 * | Formato | Tamaño Típico | Tiempo Generación | Mejor Para |
 * |---------|--------------|-------------------|------------|
 * | JSON    | 50-200 KB    | <100ms           | Integración API, backup datos |
 * | CSV     | 20-100 KB    | <100ms           | Análisis en Excel/Sheets |
 * | Excel   | 30-150 KB    | ~500ms           | Reportes ejecutivos |
 * | HTML    | 100-300 KB   | ~200ms           | Visualización web |
 * | PDF     | 200-400 KB   | 2-3s             | Presentaciones formales |
 *
 * **1. Formato JSON - Estructura de datos completa**
 * - Contenido: Metadatos, métricas, errores con detalles completos
 * - Estructura: Objeto con enrichedData completo + timestamp
 * - Uso: Integración con sistemas, backup de datos, análisis programático
 * - Ventajas: Preserva toda la información, fácil de parsear
 *
 * **2. Formato CSV - Tabla optimizada para hojas de cálculo**
 * - Contenido: 10 columnas (ID, Help, Impact, Tool, WCAG, etc.)
 * - Formato: UTF-8 con BOM para compatibilidad Excel en Windows
 * - Uso: Análisis en Excel/Google Sheets, reportes tabulares
 * - Características: Headers descriptivos, escapado de comillas, separador coma
 *
 * **3. Formato Excel - Archivo .xlsx con formato avanzado**
 * - Contenido: Múltiples hojas (Resumen, Errores, Impacto, Tendencia)
 * - Formato: XLSX nativo con ExcelJS (no conversión CSV)
 * - Uso: Reportes ejecutivos, análisis detallado con formato visual
 * - Características: Colores, estilos, celdas fusionadas, anchos automáticos
 * - Compatibilidad: Excel 2010+, LibreOffice, Google Sheets
 *
 * **4. Formato HTML - Reporte visual interactivo**
 * - Contenido: Página HTML completa con CSS embebido
 * - Formato: HTML5 + CSS3 responsive
 * - Uso: Visualización en navegador, compartir por email
 * - Características: Colores semánticos, tablas formateadas, metadata
 * - Compatibilidad: Todos los navegadores modernos
 *
 * **5. Formato PDF - Documento profesional multipágina**
 * - Contenido: Header, métricas, gráficos, tablas, footer paginado
 * - Formato: PDF estándar 1.3+ con jsPDF (A4, portrait)
 * - Uso: Presentaciones, reportes formales, archivo permanente
 * - Características: 5 gráficos Chart.js, colores semánticos, paginación automática
 * - Tiempo generación: 2-3 segundos (incluye renderizado de gráficos)
 *
 * **Sistema de gráficos para PDF:**
 *
 * El componente genera 5 tipos de visualizaciones profesionales usando Chart.js:
 *
 * **Gráfico 1: Dona (Donut Chart) - Distribución de Impacto**
 * - Propósito: Mostrar distribución de errores por nivel de impacto
 * - Datos: Critical, Serious, Moderate, Minor
 * - Colores: Rojo (#dc2626), Naranja (#ea580c), Amarillo (#facc15), Azul (#3b82f6)
 * - Canvas: 400x400px → PDF: 80x80mm centrado
 * - Características: Leyenda inferior con porcentajes, centro hueco, tooltips
 *
 * **Gráfico 2: Barras Horizontales - Top 5 Errores Más Frecuentes**
 * - Propósito: Identificar las reglas que más fallan
 * - Datos: RuleId + conteo de ocurrencias
 * - Colores: Dinámicos según impacto de cada regla
 * - Canvas: 600x400px → PDF: Ancho completo x 70mm
 * - Características: Etiquetas truncadas (30 chars), ordenamiento descendente
 *
 * **Gráfico 3: Líneas - Tendencia por Criterio WCAG**
 * - Propósito: Tendencia de errores por criterio WCAG
 * - Datos: Top 8 criterios WCAG más problemáticos
 * - Colores: Línea azul (#3b82f6) con área rellena
 * - Canvas: 600x350px → PDF: Ancho completo x 65mm
 * - Características: Puntos destacados, ejes rotados 45°, grid suave
 *
 * **Gráfico 4: Radar - Cumplimiento por Categoría**
 * - Propósito: Vista holística del cumplimiento de accesibilidad
 * - Datos: 7 métricas (Violations, Incomplete, Passes, Critical, Moderate, WCAG A, WCAG AA)
 * - Colores: Verde (#10b981) con área semitransparente
 * - Canvas: 450x450px → PDF: 80x80mm centrado
 * - Características: Escala 0-100%, líneas guía cada 20%, 7 ejes radiales
 *
 * **Gráfico 5: Área - Comparación de Herramientas** (condicional)
 * - Propósito: Comparar resultados entre Axe Core e IBM Equal Access
 * - Datos: Distribución por nivel de impacto por herramienta
 * - Colores: Morado (#8b5cf6) vs Cyan (#06b6d4)
 * - Canvas: 600x350px → PDF: Ancho completo x 65mm
 * - Características: Áreas rellenas, solo aparece si hay datos de ambas herramientas
 * - Condicional: Solo se muestra si enrichedData tiene datos de ambas tools
 *
 * **Flujo de generación de gráficos:**
 * ```
 * 1. Crear canvas temporal en memoria (no añadido al DOM)
 * 2. Configurar Chart.js con datos, colores y opciones
 * 3. Renderizar gráfico en canvas
 * 4. Convertir canvas → PNG base64 (toDataURL)
 * 5. Incrustar imagen PNG en PDF con jsPDF.addImage()
 * 6. Destruir instancia Chart.js para liberar memoria
 * 7. Cleanup del canvas temporal
 * ```
 *
 * **Ventajas del sistema de gráficos:**
 * - Gráficos de alta calidad renderizados en tiempo real
 * - Colores consistentes con el diseño del reporte
 * - Sin dependencias pesadas en bundle (importación dinámica)
 * - Compatibilidad universal (cualquier lector PDF puede verlos)
 * - Manejo de errores graceful (continúa sin gráficos si falla)
 * - Canvas temporal destruido después para optimizar memoria
 * - Responsive: Se adaptan al ancho del contenido del PDF
 *
 * **Sistema de historial:**
 * - Almacenamiento: localStorage del navegador (clave: 'export-history')
 * - Límite: 10 exportaciones más recientes (FIFO)
 * - Datos guardados: Formato, timestamp, nombre archivo, tamaño, columnas
 * - Funcionalidad: Ver historial en modal, re-exportar, limpiar todo
 * - Persistencia: Sobrevive recargas de página
 *
 * **Manejo de progreso:**
 * - Estados: idle → exporting → success/error
 * - Progreso: 0% → 25% → 50% → 75% → 100% simulado
 * - Feedback: Toast notifications con sonner
 * - Formato activo mostrado durante exportación
 * - Barra de progreso visual con animación
 *
 * @example
 * // Uso básico
 * ```tsx
 * import { ResultsExportButtons } from '@/components/analysis/results';
 *
 * <ResultsExportButtons enrichedData={analysisData} />
 * ```
 *
 * @example
 * // Con clase personalizada
 * ```tsx
 * <ResultsExportButtons
 *   enrichedData={analysisData}
 *   className="my-4 border-t pt-4"
 * />
 * ```
 *
 * @example
 * // Estructura de enrichedData requerida
 * ```tsx
 * const enrichedData: EnrichedAnalysisData = {
 *   analysisId: 'a1b2c3d4',
 *   toolName: 'Axe Core',
 *   timestamp: '2024-11-09T10:30:00Z',
 *   url: 'https://example.com',
 *   summary: { violations: 10, incomplete: 5, passes: 50, inapplicable: 30 },
 *   violations: [...], // Errores detectados
 *   incomplete: [...], // Tests incompletos
 *   passes: [...], // Tests pasados
 *   // ... más campos
 * };
 * ```
 *
 * @dependencies
 * - **jspdf** (v3.0.3): Generación de documentos PDF profesionales
 * - **exceljs** (v4.4.0): Creación de archivos Excel .xlsx nativos
 * - **chart.js** (v4.5.1): Renderizado de gráficos vectoriales para PDF
 * - **sonner**: Sistema de notificaciones toast
 * - **lucide-react**: Iconos para botones de exportación
 *
 * @performance
 * - Importación dinámica de bibliotecas pesadas (jsPDF, ExcelJS, Chart.js)
 * - Bundle inicial: 0 KB (lazy loading al hacer clic en exportar)
 * - Tiempo JSON: <100ms (JSON.stringify + Blob + download)
 * - Tiempo CSV: <100ms (map + join + BOM + download)
 * - Tiempo Excel: ~500ms (ExcelJS con estilos y múltiples hojas)
 * - Tiempo HTML: ~200ms (template string + CSS embebido)
 * - Tiempo PDF con gráficos: 2-3 segundos (jsPDF + 5 Chart.js renders)
 * - Tamaño JSON típico: 50-200 KB
 * - Tamaño CSV típico: 20-100 KB
 * - Tamaño Excel típico: 30-150 KB
 * - Tamaño HTML típico: 100-300 KB
 * - Tamaño PDF típico: 200-400 KB
 *
 * @technical
 * **Optimizaciones implementadas:**
 * - Lazy loading de dependencias pesadas (import() dinámico)
 * - Canvas temporal para gráficos (no persiste en DOM, liberado después)
 * - Cleanup de objetos URLs después de descarga (URL.revokeObjectURL)
 * - Manejo de memoria con destrucción explícita de Chart.js (chart.destroy())
 * - Progreso incremental para feedback al usuario (simula 0→100%)
 * - Manejo de errores con try/catch y toast error messages
 *
 * **Consideraciones de compatibilidad:**
 * - CSV: BOM UTF-8 para Excel en Windows (evita problemas de encoding)
 * - Excel: Compatible con Excel 2010+, LibreOffice Calc, Google Sheets
 * - PDF: Estándar PDF 1.3+ (compatible con Adobe Reader, Chrome, Firefox)
 * - HTML: HTML5 + CSS3 (IE11+ compatible con polyfills)
 * - Gráficos: PNG base64 embebidos (compatibilidad universal en PDF)
 *
 * **Limitaciones conocidas:**
 * - PDF: Generación puede tardar 2-3 segundos en datasets grandes (>100 errores)
 * - Excel: ExcelJS puede consumir memoria en reportes muy grandes (>1000 filas)
 * - Gráficos: Chart.js requiere canvas support (no funciona en navegadores muy antiguos)
 * - LocalStorage: Historial limitado a 5-10 MB típicamente (varía por navegador)
 *
 * @see {@link EnrichedAnalysisData} Tipo de datos de entrada
 * @see {@link ResultsSummary} Componente contenedor principal
 * @see {@link AnalysisResults} Vista padre que orquesta componentes
 *
 * @author Accessibility Team
 * @version 2.0.0
 * @since 2024-11-09
 * @updated 2024-11-09 - Agregado soporte inicial para PDF con jsPDF
 * @updated 2024-11-09 - Agregados primeros 2 gráficos (dona + barras)
 * @updated 2024-11-09 - Agregados 3 gráficos adicionales (líneas + radar + área)
 * @updated 2024-11-09 - Sistema completo de exportación optimizado y documentado
 */

import { useState, useEffect } from 'react';
import { toast } from 'sonner';

import type { EnrichedAnalysisData } from '@/types/analysis-results.types';
import { ErrorHandler } from '@/utils/errorHandler';

/**
 * Props para ResultsExportButtons
 */
export interface ResultsExportButtonsProps {
  /** Datos enriquecidos del análisis */
  enrichedData: EnrichedAnalysisData;
  /** Clase CSS adicional */
  className?: string;
}

/**
 * Configuración de columnas disponibles para exportación
 */
interface ExportColumn {
  id: string;
  label: string;
  description: string;
  required?: boolean;
}

const AVAILABLE_COLUMNS: ExportColumn[] = [
  { id: 'id', label: 'ID', description: 'Identificador único del error', required: true },
  { id: 'tool', label: 'Herramienta', description: 'Axe Core o IBM Equal Access' },
  { id: 'type', label: 'Tipo', description: 'Violation, Incomplete, Passes, etc.' },
  {
    id: 'impact',
    label: 'Impacto',
    description: 'Critical, Serious, Moderate, Minor',
    required: true,
  },
  {
    id: 'description',
    label: 'Descripción',
    description: 'Descripción completa del error',
    required: true,
  },
  { id: 'wcagVersion', label: 'WCAG Versión', description: 'Versión de WCAG (2.0, 2.1, 2.2)' },
  { id: 'wcagLevel', label: 'WCAG Nivel', description: 'Nivel de conformidad (A, AA, AAA)' },
  { id: 'wcagCriterion', label: 'Criterio WCAG', description: 'Criterio de éxito específico' },
  { id: 'nodes', label: 'Nodos Afectados', description: 'Cantidad de elementos con el error' },
  { id: 'helpUrl', label: 'URL de Ayuda', description: 'Enlace a documentación' },
];

/**
 * Interfaz para el historial de exportaciones
 */
interface ExportHistoryItem {
  id: string;
  format: string;
  filename: string;
  timestamp: Date;
  size?: string;
  columnsCount?: number;
}

/**
 * Hook personalizado para progreso de exportación
 */
const useExportProgress = () => {
  const simulateProgress = async (
    toastId: string | number,
    format: string,
    estimatedTime: number,
  ) => {
    const steps = 10;
    const interval = estimatedTime / steps;

    for (let i = 1; i <= steps; i++) {
      const progress = (i / steps) * 100;
      await new Promise(resolve => setTimeout(resolve, interval));

      if (i < steps) {
        toast.loading(`Generando ${format}... ${Math.round(progress)}%`, {
          id: toastId,
        });
      }
    }
  };

  return { simulateProgress };
};

/**
 * Gestión del historial de exportaciones
 */
const EXPORT_HISTORY_KEY = 'accessibility_export_history';
const MAX_HISTORY_ITEMS = 10;

const getExportHistory = (): ExportHistoryItem[] => {
  try {
    const stored = localStorage.getItem(EXPORT_HISTORY_KEY);
    if (!stored) return [];

    const history = JSON.parse(stored);
    return history.map((item: ExportHistoryItem) => ({
      ...item,
      timestamp: new Date(item.timestamp),
    }));
  } catch {
    return [];
  }
};

const addToExportHistory = (item: Omit<ExportHistoryItem, 'id' | 'timestamp'>) => {
  try {
    const history = getExportHistory();
    const newItem: ExportHistoryItem = {
      ...item,
      id: `${Date.now()}-${Math.random().toString(36).substring(7)}`,
      timestamp: new Date(),
    };

    const updatedHistory = [newItem, ...history].slice(0, MAX_HISTORY_ITEMS);
    localStorage.setItem(EXPORT_HISTORY_KEY, JSON.stringify(updatedHistory));
  } catch (error) {
    console.error('Error guardando historial de exportación:', error);
  }
};

const clearExportHistory = () => {
  try {
    localStorage.removeItem(EXPORT_HISTORY_KEY);
  } catch (error) {
    console.error('Error limpiando historial:', error);
  }
};

/**
 * Exporta a JSON
 */
const exportToJSON = (data: EnrichedAnalysisData, filename: string) => {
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
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

/**
 * Exporta a CSV con columnas seleccionadas
 */
const exportToCSVWithColumns = (
  data: EnrichedAnalysisData,
  filename: string,
  columns: string[],
) => {
  // Mapeo de columnas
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

  // Headers filtrados
  const headers = columns.map(col => columnMap[col]?.header || col);

  // Datos filtrados
  const rows = data.allErrors.map(error => {
    return columns.map(col => columnMap[col]?.getValue(error) || '').join(',');
  });

  // CSV content
  const csvContent = [headers.join(','), ...rows].join('\n');

  // Descargar
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

/**
 * Exporta a Excel con columnas seleccionadas
 */
const exportToExcelWithColumns = async (data: EnrichedAnalysisData, columns: string[]) => {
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
  trendTitle.value = '� TENDENCIA DE TOP ISSUES';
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
  link.download = finalFilename; // Usar el nombre con fecha
  link.click();
  URL.revokeObjectURL(url);
};

/**
 * Genera un gráfico de dona (impacto) usando Chart.js
 */
const generateImpactChart = async (data: EnrichedAnalysisData): Promise<string> => {
  const { Chart } = await import('chart.js/auto');

  // Crear canvas temporal
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;

  // Preparar datos
  const impactCounts = {
    critical: data.allErrors.filter(e => e.impact === 'critical').length,
    serious: data.allErrors.filter(e => e.impact === 'serious').length,
    moderate: data.allErrors.filter(e => e.impact === 'moderate').length,
    minor: data.allErrors.filter(e => e.impact === 'minor').length,
  };

  const labels = ['Critical', 'Serious', 'Moderate', 'Minor'];
  const chartData = [
    impactCounts.critical,
    impactCounts.serious,
    impactCounts.moderate,
    impactCounts.minor,
  ];
  const colors = ['#ef4444', '#ea580c', '#f59e0b', '#3b82f6'];

  // Crear gráfico
  const chart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [
        {
          data: chartData,
          backgroundColor: colors,
          borderWidth: 2,
          borderColor: '#ffffff',
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { size: 14 },
            padding: 15,
          },
        },
        title: {
          display: true,
          text: 'Distribución de Impacto',
          font: { size: 18, weight: 'bold' },
          padding: { top: 10, bottom: 20 },
        },
      },
    },
  });

  // Convertir a imagen
  const imageData = canvas.toDataURL('image/png');
  chart.destroy();

  return imageData;
};

/**
 * Genera un gráfico de barras (top issues) usando Chart.js
 */
const generateTopIssuesChart = async (data: EnrichedAnalysisData): Promise<string> => {
  const { Chart } = await import('chart.js/auto');

  // Crear canvas temporal
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 400;

  // Preparar datos - Top 5 para que sea legible
  const topIssues = data.topIssues.slice(0, 5);
  const labels = topIssues.map(issue => {
    // Truncar nombres largos
    const maxLength = 25;
    return issue.ruleId.length > maxLength
      ? issue.ruleId.substring(0, maxLength) + '...'
      : issue.ruleId;
  });
  const chartData = topIssues.map(issue => issue.count);

  // Colores según impacto
  const colors = topIssues.map(issue => {
    switch (issue.impact) {
      case 'critical':
        return '#ef4444';
      case 'serious':
        return '#ea580c';
      case 'moderate':
        return '#f59e0b';
      default:
        return '#3b82f6';
    }
  });

  // Crear gráfico
  const chart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Ocurrencias',
          data: chartData,
          backgroundColor: colors,
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: false,
      indexAxis: 'y',
      plugins: {
        legend: {
          display: false,
        },
        title: {
          display: true,
          text: 'Top 5 Errores Más Frecuentes',
          font: { size: 18, weight: 'bold' },
          padding: { top: 10, bottom: 20 },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            precision: 0,
          },
        },
        y: {
          ticks: {
            font: { size: 11 },
          },
        },
      },
    },
  });

  // Convertir a imagen
  const imageData = canvas.toDataURL('image/png');
  chart.destroy();

  return imageData;
};

/**
 * Genera un gráfico de líneas - Tendencia de errores por criterio WCAG
 */
const generateWCAGTrendChart = async (data: EnrichedAnalysisData): Promise<string> => {
  const { Chart } = await import('chart.js/auto');

  // Crear canvas temporal
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 350;

  // Agrupar errores por criterio WCAG
  const wcagCriteria = new Map<string, number>();
  for (const error of data.allErrors) {
    if (error.wcag.criterion) {
      const current = wcagCriteria.get(error.wcag.criterion) || 0;
      wcagCriteria.set(error.wcag.criterion, current + 1);
    }
  }

  // Ordenar por número de errores y tomar top 8
  const sortedCriteria = Array.from(wcagCriteria.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const labels = sortedCriteria.map(([criterion]) => criterion);
  const chartData = sortedCriteria.map(([, count]) => count);

  // Crear gráfico
  const chart = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Número de Errores',
          data: chartData,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointBackgroundColor: '#2563eb',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointHoverRadius: 7,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
        },
        title: {
          display: true,
          text: 'Errores por Criterio WCAG',
          font: { size: 18, weight: 'bold' },
          padding: { top: 10, bottom: 20 },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0,
          },
          title: {
            display: true,
            text: 'Cantidad de Errores',
          },
        },
        x: {
          ticks: {
            font: { size: 10 },
            maxRotation: 45,
            minRotation: 45,
          },
          title: {
            display: true,
            text: 'Criterios WCAG',
          },
        },
      },
    },
  });

  // Convertir a imagen
  const imageData = canvas.toDataURL('image/png');
  chart.destroy();

  return imageData;
};

/**
 * Genera un gráfico de radar - Cumplimiento por categoría
 */
const generateComplianceRadarChart = async (data: EnrichedAnalysisData): Promise<string> => {
  const { Chart } = await import('chart.js/auto');

  // Crear canvas temporal
  const canvas = document.createElement('canvas');
  canvas.width = 450;
  canvas.height = 450;

  // Calcular métricas de cumplimiento por categoría
  const totalTests = data.metrics.totalTests;
  const categories = [
    'Violations',
    'Incomplete',
    'Passes',
    'Critical',
    'Moderate',
    'WCAG A',
    'WCAG AA',
  ];

  // Calcular porcentajes (0-100)
  const scores = [
    100 - (data.errorsByType.violations.length / totalTests) * 100,
    100 - (data.errorsByType.incomplete.length / totalTests) * 100,
    (data.errorsByType.passes.length / totalTests) * 100,
    100 - (data.metrics.criticalIssues / totalTests) * 100,
    100 - (data.allErrors.filter(e => e.impact === 'moderate').length / totalTests) * 100,
    data.metrics.wcagCompliance.levelA.percentage,
    data.metrics.wcagCompliance.levelAA.percentage,
  ];

  // Crear gráfico
  const chart = new Chart(canvas, {
    type: 'radar',
    data: {
      labels: categories,
      datasets: [
        {
          label: 'Cumplimiento (%)',
          data: scores,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.2)',
          borderWidth: 3,
          pointRadius: 5,
          pointBackgroundColor: '#10b981',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointHoverRadius: 7,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
        },
        title: {
          display: true,
          text: 'Radar de Cumplimiento por Categoría',
          font: { size: 18, weight: 'bold' },
          padding: { top: 10, bottom: 20 },
        },
      },
      scales: {
        r: {
          beginAtZero: true,
          max: 100,
          ticks: {
            stepSize: 20,
            callback: function (value) {
              return value + '%';
            },
          },
          pointLabels: {
            font: { size: 11 },
          },
        },
      },
    },
  });

  // Convertir a imagen
  const imageData = canvas.toDataURL('image/png');
  chart.destroy();

  return imageData;
};

/**
 * Genera un gráfico de área - Distribución por herramienta
 */
const generateToolDistributionChart = async (data: EnrichedAnalysisData): Promise<string> => {
  const { Chart } = await import('chart.js/auto');

  // Crear canvas temporal
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 350;

  // Agrupar errores por herramienta y nivel de impacto
  const axeErrors = data.allErrors.filter(e => e.tool === 'axe-core');
  const ibmErrors = data.allErrors.filter(e => e.tool === 'equal-access');

  const impacts = ['critical', 'serious', 'moderate', 'minor'];
  const labels = ['Critical', 'Serious', 'Moderate', 'Minor'];

  const axeData = impacts.map(impact => axeErrors.filter(e => e.impact === impact).length);
  const ibmData = impacts.map(impact => ibmErrors.filter(e => e.impact === impact).length);

  // Crear gráfico
  const chart = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Axe Core',
          data: axeData,
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.3)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointBackgroundColor: '#8b5cf6',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
        },
        {
          label: 'IBM Equal Access',
          data: ibmData,
          borderColor: '#06b6d4',
          backgroundColor: 'rgba(6, 182, 212, 0.3)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointBackgroundColor: '#06b6d4',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
        },
        title: {
          display: true,
          text: 'Distribución de Errores por Herramienta',
          font: { size: 18, weight: 'bold' },
          padding: { top: 10, bottom: 20 },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          stacked: false,
          ticks: {
            precision: 0,
          },
          title: {
            display: true,
            text: 'Cantidad de Errores',
          },
        },
        x: {
          title: {
            display: true,
            text: 'Nivel de Impacto',
          },
        },
      },
      interaction: {
        intersect: false,
        mode: 'index',
      },
    },
  });

  // Convertir a imagen
  const imageData = canvas.toDataURL('image/png');
  chart.destroy();

  return imageData;
};

/**
 * Exporta a PDF con jsPDF y gráficos
 */
const exportToPDF = async (data: EnrichedAnalysisData, filename: string) => {
  // Importación dinámica para reducir bundle size
  const { jsPDF } = await import('jspdf');

  // Crear documento PDF en formato A4
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Configuración de colores (como tuplas para TypeScript)
  const primaryColor: [number, number, number] = [37, 99, 235]; // blue-600
  const successColor: [number, number, number] = [16, 185, 129]; // green-500
  const warningColor: [number, number, number] = [245, 158, 11]; // amber-500
  const dangerColor: [number, number, number] = [239, 68, 68]; // red-500
  const grayColor: [number, number, number] = [107, 114, 128]; // gray-500
  const darkColor: [number, number, number] = [31, 41, 55]; // gray-800

  // Dimensiones
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  let yPosition = margin;

  // Helper para agregar nueva página si es necesario
  const checkPageBreak = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
      return true;
    }
    return false;
  };

  // ========== HEADER ==========
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 40, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('Reporte de Accesibilidad Web', margin, 20);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, margin, 30);

  yPosition = 50;

  // ========== INFORMACIÓN GENERAL ==========
  doc.setTextColor(...darkColor);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Información General', margin, yPosition);
  yPosition += 10;

  // Determinar nombre de herramienta para PDF
  let pdfToolName: string;
  if (data.metadata.tool === 'both') {
    pdfToolName = 'Ambas';
  } else if (data.metadata.tool === 'axe-core') {
    pdfToolName = 'Axe Core';
  } else {
    pdfToolName = 'IBM Equal Access';
  }

  // Grid de metadata
  const metadataItems = [
    {
      label: 'ID Análisis',
      value: data.analysisId || 'Anónimo',
    },
    {
      label: 'Tipo de Entrada',
      value: data.metadata.inputType.toUpperCase(),
    },
    {
      label: 'Herramienta',
      value: pdfToolName,
    },
    {
      label: 'Duración',
      value: `${data.metadata.duration}ms`,
    },
  ];

  doc.setFontSize(9);
  const boxWidth = (contentWidth - 10) / 2;
  const boxHeight = 15;

  for (const [index, item] of metadataItems.entries()) {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = margin + col * (boxWidth + 10);
    const y = yPosition + row * (boxHeight + 5);

    // Fondo gris
    doc.setFillColor(243, 244, 246);
    doc.roundedRect(x, y, boxWidth, boxHeight, 2, 2, 'F');

    // Label
    doc.setTextColor(...grayColor);
    doc.setFont('helvetica', 'normal');
    doc.text(item.label, x + 3, y + 5);

    // Value
    doc.setTextColor(...darkColor);
    doc.setFont('helvetica', 'bold');
    doc.text(String(item.value), x + 3, y + 11);
  }

  yPosition += Math.ceil(metadataItems.length / 2) * (boxHeight + 5) + 10;

  // ========== MÉTRICAS PRINCIPALES ==========
  checkPageBreak(50);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkColor);
  doc.text('Métricas Principales', margin, yPosition);
  yPosition += 10;

  // Determinar color del score para PDF
  let scoreMetricColor: [number, number, number];
  if (data.metrics.accessibilityScore >= 80) {
    scoreMetricColor = successColor;
  } else if (data.metrics.accessibilityScore >= 60) {
    scoreMetricColor = warningColor;
  } else {
    scoreMetricColor = dangerColor;
  }

  const metrics = [
    {
      label: 'Score de Accesibilidad',
      value: `${data.metrics.accessibilityScore}/100`,
      color: scoreMetricColor,
    },
    {
      label: 'Total de Errores',
      value: data.metrics.totalIssues.toString(),
      sublabel: `${data.metrics.criticalIssues} críticos`,
      color: dangerColor,
    },
    {
      label: 'Tests Ejecutados',
      value: data.metrics.totalTests.toString(),
      sublabel: `${data.metrics.successRate.toFixed(1)}% exitosos`,
      color: primaryColor,
    },
  ];

  const metricBoxWidth = (contentWidth - 20) / 3;
  const metricBoxHeight = 25;

  for (const [index, metric] of metrics.entries()) {
    const x = margin + index * (metricBoxWidth + 10);
    const y = yPosition;

    // Fondo con color
    doc.setFillColor(...metric.color);
    doc.roundedRect(x, y, metricBoxWidth, metricBoxHeight, 3, 3, 'F');

    // Label
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(metric.label, x + metricBoxWidth / 2, y + 5, {
      align: 'center',
    });

    // Value
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(metric.value, x + metricBoxWidth / 2, y + 14, {
      align: 'center',
    });

    // Sublabel
    if (metric.sublabel) {
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.text(metric.sublabel, x + metricBoxWidth / 2, y + 20, {
        align: 'center',
      });
    }
  }

  yPosition += metricBoxHeight + 15;

  // ========== ERRORES POR PRIORIDAD ==========
  checkPageBreak(40);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkColor);
  doc.text('Errores por Prioridad', margin, yPosition);
  yPosition += 10;

  const priorities = [
    {
      label: 'Must Fix',
      value: data.groupedByPriority.mustFix.length,
      sublabel: 'Critical + Serious',
      color: dangerColor,
    },
    {
      label: 'Should Fix',
      value: data.groupedByPriority.shouldFix.length,
      sublabel: 'Moderate',
      color: warningColor,
    },
    {
      label: 'Could Fix',
      value: data.groupedByPriority.couldFix.length,
      sublabel: 'Minor',
      color: successColor,
    },
  ];

  for (const [index, priority] of priorities.entries()) {
    const x = margin + index * (metricBoxWidth + 10);
    const y = yPosition;

    doc.setFillColor(...priority.color);
    doc.roundedRect(x, y, metricBoxWidth, metricBoxHeight, 3, 3, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(priority.label, x + metricBoxWidth / 2, y + 5, {
      align: 'center',
    });

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(priority.value.toString(), x + metricBoxWidth / 2, y + 14, {
      align: 'center',
    });

    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text(priority.sublabel, x + metricBoxWidth / 2, y + 20, {
      align: 'center',
    });
  }

  yPosition += metricBoxHeight + 15;

  // ========== GRÁFICOS ==========
  // Generar gráficos de forma asíncrona
  try {
    checkPageBreak(90);

    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...darkColor);
    doc.text('Visualizaciones y Análisis Gráfico', margin, yPosition);
    yPosition += 10;

    // === GRÁFICO 1: Distribución de Impacto (Dona) ===
    const impactChartImage = await generateImpactChart(data);
    const chartWidth = 80;
    const chartHeight = 80;

    // Centrar el gráfico
    const chartX = margin + (contentWidth - chartWidth) / 2;
    doc.addImage(impactChartImage, 'PNG', chartX, yPosition, chartWidth, chartHeight);
    yPosition += chartHeight + 10;

    // === GRÁFICO 2: Top 5 Errores (Barras Horizontales) ===
    checkPageBreak(90);

    const topIssuesChartImage = await generateTopIssuesChart(data);
    const topChartWidth = contentWidth;
    const topChartHeight = 70;

    doc.addImage(topIssuesChartImage, 'PNG', margin, yPosition, topChartWidth, topChartHeight);
    yPosition += topChartHeight + 15;

    // === GRÁFICO 3: Tendencia por Criterio WCAG (Líneas) ===
    checkPageBreak(90);

    const wcagTrendImage = await generateWCAGTrendChart(data);
    const wcagChartWidth = contentWidth;
    const wcagChartHeight = 65;

    doc.addImage(wcagTrendImage, 'PNG', margin, yPosition, wcagChartWidth, wcagChartHeight);
    yPosition += wcagChartHeight + 15;

    // === GRÁFICO 4: Radar de Cumplimiento ===
    checkPageBreak(90);

    const radarChartImage = await generateComplianceRadarChart(data);
    const radarChartWidth = 80;
    const radarChartHeight = 80;

    // Centrar el gráfico radar
    const radarChartX = margin + (contentWidth - radarChartWidth) / 2;
    doc.addImage(radarChartImage, 'PNG', radarChartX, yPosition, radarChartWidth, radarChartHeight);
    yPosition += radarChartHeight + 10;

    // === GRÁFICO 5: Distribución por Herramienta (Área) ===
    // Solo mostrar si hay datos de ambas herramientas
    const hasAxeData = data.allErrors.some(e => e.tool === 'axe-core');
    const hasIbmData = data.allErrors.some(e => e.tool === 'equal-access');

    if (hasAxeData && hasIbmData) {
      checkPageBreak(90);

      const toolDistImage = await generateToolDistributionChart(data);
      const toolChartWidth = contentWidth;
      const toolChartHeight = 65;

      doc.addImage(toolDistImage, 'PNG', margin, yPosition, toolChartWidth, toolChartHeight);
      yPosition += toolChartHeight + 15;
    }
  } catch (error) {
    console.error('Error generando gráficos para PDF:', error);
    // Continuar sin gráficos si hay error
  }

  // ========== TOP 10 ERRORES ==========
  checkPageBreak(100);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkColor);
  doc.text('Top 10 Errores Más Frecuentes', margin, yPosition);
  yPosition += 10;

  // Tabla header
  doc.setFillColor(243, 244, 246);
  doc.rect(margin, yPosition, contentWidth, 8, 'F');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkColor);
  doc.text('#', margin + 2, yPosition + 5);
  doc.text('Regla', margin + 10, yPosition + 5);
  doc.text('Impacto', margin + 90, yPosition + 5);
  doc.text('Ocurr.', margin + 120, yPosition + 5);
  doc.text('%', margin + 140, yPosition + 5);

  yPosition += 10;

  // Tabla rows
  for (const [index, issue] of data.topIssues.slice(0, 10).entries()) {
    checkPageBreak(15);

    if (index % 2 === 0) {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, yPosition - 3, contentWidth, 10, 'F');
    }

    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...darkColor);

    // Número
    doc.text(`${index + 1}`, margin + 2, yPosition + 3);

    // Regla (truncada si es muy larga)
    const ruleText =
      issue.ruleId.length > 30 ? issue.ruleId.substring(0, 30) + '...' : issue.ruleId;
    doc.text(ruleText, margin + 10, yPosition + 3);

    // Impacto - determinar color
    let impactColor: [number, number, number];
    if (issue.impact === 'critical') {
      impactColor = dangerColor;
    } else if (issue.impact === 'serious') {
      impactColor = [234, 88, 12]; // orange-700
    } else if (issue.impact === 'moderate') {
      impactColor = warningColor;
    } else {
      impactColor = primaryColor;
    }

    doc.setTextColor(...impactColor);
    doc.setFont('helvetica', 'bold');
    doc.text(issue.impact.toUpperCase(), margin + 90, yPosition + 3);

    // Ocurrencias
    doc.setTextColor(...darkColor);
    doc.setFont('helvetica', 'normal');
    doc.text(issue.count.toString(), margin + 120, yPosition + 3);

    // Porcentaje
    doc.text(`${issue.percentage.toFixed(1)}%`, margin + 140, yPosition + 3);

    yPosition += 10;
  }

  yPosition += 5;

  // ========== RESUMEN POR CATEGORÍA ==========
  checkPageBreak(60);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkColor);
  doc.text('Resumen por Categoría', margin, yPosition);
  yPosition += 10;

  const categories = [
    {
      name: 'Violations',
      count: data.errorsByType.violations.length,
      desc: 'Errores que deben corregirse',
    },
    {
      name: 'Incomplete',
      count: data.errorsByType.incomplete.length,
      desc: 'Necesitan revisión manual',
    },
    {
      name: 'Passes',
      count: data.errorsByType.passes.length,
      desc: 'Tests exitosos',
    },
    {
      name: 'Inapplicable',
      count: data.errorsByType.inapplicable.length,
      desc: 'No aplicables',
    },
  ];

  // Tabla header
  doc.setFillColor(243, 244, 246);
  doc.rect(margin, yPosition, contentWidth, 8, 'F');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkColor);
  doc.text('Categoría', margin + 2, yPosition + 5);
  doc.text('Cantidad', margin + 70, yPosition + 5);
  doc.text('Descripción', margin + 100, yPosition + 5);

  yPosition += 10;

  for (const [index, category] of categories.entries()) {
    checkPageBreak(10);

    if (index % 2 === 0) {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, yPosition - 3, contentWidth, 10, 'F');
    }

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...darkColor);
    doc.text(category.name, margin + 2, yPosition + 3);

    doc.setFont('helvetica', 'normal');
    doc.text(category.count.toString(), margin + 70, yPosition + 3);
    doc.text(category.desc, margin + 100, yPosition + 3);

    yPosition += 10;
  }

  // ========== FOOTER ==========
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const totalPages = (doc as any).internal.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    // Línea separadora
    doc.setDrawColor(...grayColor);
    doc.setLineWidth(0.5);
    doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);

    // Texto del footer
    doc.setFontSize(8);
    doc.setTextColor(...grayColor);
    doc.setFont('helvetica', 'normal');
    doc.text('Reporte generado por Accessibility Analysis Tool', pageWidth / 2, pageHeight - 10, {
      align: 'center',
    });

    // Número de página
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - margin, pageHeight - 10, {
      align: 'right',
    });
  }

  // Guardar el PDF
  doc.save(filename);
};

/**
 * Exporta a HTML
 */
const exportToHTML = (
  data: EnrichedAnalysisData,
  filename: string = 'reporte-accesibilidad.html',
) => {
  const html = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reporte de Accesibilidad - ${data.analysisId || 'Anónimo'}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      background: #f5f5f5;
    }
    .container {
      background: white;
      border-radius: 8px;
      padding: 30px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    header {
      border-bottom: 3px solid #2563eb;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    h1 { color: #1e40af; font-size: 2em; margin-bottom: 10px; }
    h2 { color: #1e40af; font-size: 1.5em; margin: 30px 0 15px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }
    h3 { color: #374151; font-size: 1.2em; margin: 20px 0 10px; }
    .metadata {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
      margin-bottom: 30px;
    }
    .metadata-item {
      background: #f3f4f6;
      padding: 15px;
      border-radius: 6px;
    }
    .metadata-item strong { display: block; color: #6b7280; font-size: 0.9em; margin-bottom: 5px; }
    .metadata-item span { font-size: 1.3em; font-weight: bold; color: #1f2937; }
    .metrics {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
      margin-bottom: 30px;
    }
    .metric-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      border-radius: 8px;
      text-align: center;
    }
    .metric-card.success { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
    .metric-card.warning { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); }
    .metric-card.danger { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); }
    .metric-value { font-size: 2.5em; font-weight: bold; margin: 10px 0; }
    .metric-label { font-size: 0.9em; opacity: 0.9; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
      background: white;
    }
    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
    }
    th {
      background: #f3f4f6;
      font-weight: 600;
      color: #374151;
    }
    tr:hover { background: #f9fafb; }
    .badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.85em;
      font-weight: 600;
      text-transform: uppercase;
    }
    .badge-critical { background: #fee2e2; color: #991b1b; }
    .badge-serious { background: #fed7aa; color: #9a3412; }
    .badge-moderate { background: #fef3c7; color: #92400e; }
    .badge-minor { background: #dbeafe; color: #1e40af; }
    footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      text-align: center;
      color: #6b7280;
      font-size: 0.9em;
    }
    @media print {
      body { background: white; }
      .container { box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>Reporte de Accesibilidad Web</h1>
      <p>Generado el ${new Date().toLocaleString('es-ES')}</p>
    </header>

    <section>
      <h2>Información General</h2>
      <div class="metadata">
        <div class="metadata-item">
          <strong>Tipo de Entrada</strong>
          <span>${data.metadata.inputType.toUpperCase()}</span>
        </div>
        <div class="metadata-item">
          <strong>Herramienta</strong>
          <span>${(() => {
            if (data.metadata.tool === 'both') return 'Ambas';
            if (data.metadata.tool === 'axe-core') return 'Axe Core';
            return 'IBM Equal Access';
          })()}</span>
        </div>
        <div class="metadata-item">
          <strong>Duración</strong>
          <span>${data.metadata.duration}ms</span>
        </div>
        <div class="metadata-item">
          <strong>ID Análisis</strong>
          <span>${data.analysisId || 'Anónimo'}</span>
        </div>
      </div>
    </section>

    <section>
      <h2>Métricas Principales</h2>
      <div class="metrics">
        <div class="metric-card ${(() => {
          if (data.metrics.accessibilityScore >= 80) return 'success';
          if (data.metrics.accessibilityScore >= 60) return 'warning';
          return 'danger';
        })()}
        }">
          <div class="metric-label">Score de Accesibilidad</div>
          <div class="metric-value">${data.metrics.accessibilityScore}/100</div>
        </div>
        <div class="metric-card danger">
          <div class="metric-label">Total de Errores</div>
          <div class="metric-value">${data.metrics.totalIssues}</div>
          <div class="metric-label">${data.metrics.criticalIssues} críticos</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Tests Ejecutados</div>
          <div class="metric-value">${data.metrics.totalTests}</div>
          <div class="metric-label">${data.metrics.successRate.toFixed(1)}% exitosos</div>
        </div>
      </div>
    </section>

    <section>
      <h2>Errores por Prioridad</h2>
      <div class="metrics">
        <div class="metric-card danger">
          <div class="metric-label">Must Fix</div>
          <div class="metric-value">${data.groupedByPriority.mustFix.length}</div>
          <div class="metric-label">Critical + Serious</div>
        </div>
        <div class="metric-card warning">
          <div class="metric-label">Should Fix</div>
          <div class="metric-value">${data.groupedByPriority.shouldFix.length}</div>
          <div class="metric-label">Moderate</div>
        </div>
        <div class="metric-card success">
          <div class="metric-label">Could Fix</div>
          <div class="metric-value">${data.groupedByPriority.couldFix.length}</div>
          <div class="metric-label">Minor</div>
        </div>
      </div>
    </section>

    <section>
      <h2>Top 10 Errores Más Frecuentes</h2>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Regla</th>
            <th>Impacto</th>
            <th>Ocurrencias</th>
            <th>Porcentaje</th>
          </tr>
        </thead>
        <tbody>
          ${data.topIssues
            .slice(0, 10)
            .map(
              (issue, index) => `
            <tr>
              <td>${index + 1}</td>
              <td><strong>${issue.ruleId}</strong><br><small>${issue.description}</small></td>
              <td><span class="badge badge-${issue.impact}">${issue.impact}</span></td>
              <td>${issue.count}</td>
              <td>${issue.percentage.toFixed(1)}%</td>
            </tr>
          `,
            )
            .join('')}
        </tbody>
      </table>
    </section>

    <section>
      <h2>Resumen por Categoría</h2>
      <table>
        <thead>
          <tr>
            <th>Categoría</th>
            <th>Cantidad</th>
            <th>Descripción</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Violations</strong></td>
            <td>${data.errorsByType.violations.length}</td>
            <td>Errores que deben corregirse</td>
          </tr>
          <tr>
            <td><strong>Incomplete</strong></td>
            <td>${data.errorsByType.incomplete.length}</td>
            <td>Necesitan revisión manual</td>
          </tr>
          <tr>
            <td><strong>Passes</strong></td>
            <td>${data.errorsByType.passes.length}</td>
            <td>Tests exitosos</td>
          </tr>
          <tr>
            <td><strong>Inapplicable</strong></td>
            <td>${data.errorsByType.inapplicable.length}</td>
            <td>No aplicables</td>
          </tr>
        </tbody>
      </table>
    </section>

    <footer>
      <p><strong>Reporte generado por Accessibility Analysis Tool</strong></p>
      <p>© 2025 - Este reporte es solo informativo y debe ser verificado por un especialista en accesibilidad web</p>
    </footer>
  </div>
</body>
</html>
  `;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

/**
 * Componente de botones de exportación
 */
export function ResultsExportButtons({
  enrichedData,
  className = '',
}: Readonly<ResultsExportButtonsProps>) {
  const [exporting, setExporting] = useState<string | null>(null);
  const [showColumnSelector, setShowColumnSelector] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState<string[]>(
    AVAILABLE_COLUMNS.map(col => col.id),
  );
  const [pendingFormat, setPendingFormat] = useState<'csv' | 'excel' | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [exportHistory, setExportHistory] = useState<ExportHistoryItem[]>([]);

  // Hook de progreso
  const { simulateProgress } = useExportProgress();

  // Helper: Obtener clases CSS según formato
  const getFormatIconClasses = (format: string): string => {
    switch (format) {
      case 'PDF':
        return 'bg-red-100 text-red-600';
      case 'EXCEL':
        return 'bg-emerald-100 text-emerald-600';
      case 'CSV':
        return 'bg-green-100 text-green-600';
      case 'JSON':
        return 'bg-blue-100 text-blue-600';
      case 'HTML':
        return 'bg-purple-100 text-purple-600';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getFormatBadgeClasses = (format: string): string => {
    switch (format) {
      case 'PDF':
        return 'bg-red-100 text-red-700';
      case 'EXCEL':
        return 'bg-emerald-100 text-emerald-700';
      case 'CSV':
        return 'bg-green-100 text-green-700';
      case 'JSON':
        return 'bg-blue-100 text-blue-700';
      case 'HTML':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  // Cargar historial al montar
  useEffect(() => {
    setExportHistory(getExportHistory());
  }, []);

  const handleExport = async (format: 'json' | 'csv' | 'excel' | 'html' | 'pdf') => {
    // CSV y Excel permiten selección de columnas
    if (format === 'csv' || format === 'excel') {
      setPendingFormat(format);
      setShowColumnSelector(true);
      return;
    }

    // Otros formatos se exportan directamente
    setExporting(format);
    const timestamp = new Date().toISOString().slice(0, 10);
    const baseFilename = `accesibilidad-${enrichedData.analysisId || 'anonimo'}-${timestamp}`;
    const fullFilename = `${baseFilename}.${format}`;

    try {
      // Toast de inicio con progreso para PDF
      const loadingToast = toast.loading(`Generando archivo ${format.toUpperCase()}...`);

      // Simular progreso para formatos pesados
      if (format === 'pdf') {
        const progressPromise = simulateProgress(loadingToast, format.toUpperCase(), 2000);
        const exportPromise = exportToPDF(enrichedData, fullFilename);
        await Promise.all([progressPromise, exportPromise]);
      } else {
        switch (format) {
          case 'json':
            exportToJSON(enrichedData, fullFilename);
            break;
          case 'html':
            exportToHTML(enrichedData, fullFilename);
            break;
        }
      }

      // Agregar al historial
      addToExportHistory({
        format: format.toUpperCase(),
        filename: fullFilename,
        size: `~${Math.round(JSON.stringify(enrichedData).length / 1024)}KB`,
      });

      // Actualizar estado del historial
      setExportHistory(getExportHistory());

      // Toast de éxito
      toast.success(`Archivo ${format.toUpperCase()} exportado exitosamente`, {
        id: loadingToast,
        description: `Se descargó: ${fullFilename}`,
        duration: 4000,
        action: {
          label: 'Ver historial',
          onClick: () => setShowHistory(true),
        },
      });
    } catch (error) {
      console.error(`Error exportando ${format}:`, error);
      // Toast de error con mensaje del backend
      const errorMessage = ErrorHandler.extractErrorMessage(
        error,
        'Ocurrió un error inesperado al generar el archivo',
      );
      toast.error(`❌ Error al exportar ${format.toUpperCase()}`, {
        description: errorMessage,
        duration: 5000,
      });
    } finally {
      setExporting(null);
    }
  };

  // Confirmar exportación con columnas seleccionadas
  const handleConfirmExport = async () => {
    if (!pendingFormat) return;

    setShowColumnSelector(false);
    setExporting(pendingFormat);
    const timestamp = new Date().toISOString().slice(0, 10);
    const baseFilename = `accesibilidad-${enrichedData.analysisId || 'anonimo'}-${timestamp}`;
    const formatName = pendingFormat.toUpperCase();
    const fullFilename =
      pendingFormat === 'csv'
        ? `${baseFilename}.csv`
        : `reporte_analisis_${timestamp.split('T')[0]}.xlsx`;

    try {
      // Toast de inicio con progreso para Excel
      const loadingToast = toast.loading(
        `Generando archivo ${formatName} con ${selectedColumns.length} columnas...`,
      );

      if (pendingFormat === 'csv') {
        exportToCSVWithColumns(enrichedData, fullFilename, selectedColumns);
      } else if (pendingFormat === 'excel') {
        // Simular progreso para Excel
        const progressPromise = simulateProgress(
          loadingToast,
          `${formatName} (${selectedColumns.length} columnas)`,
          3000,
        );
        const exportPromise = exportToExcelWithColumns(enrichedData, selectedColumns);
        await Promise.all([progressPromise, exportPromise]);
      }

      // Agregar al historial
      addToExportHistory({
        format: formatName,
        filename: fullFilename,
        size: `~${Math.round((JSON.stringify(enrichedData).length / 1024) * 1.2)}KB`,
        columnsCount: selectedColumns.length,
      });

      // Actualizar estado del historial
      setExportHistory(getExportHistory());

      // Toast de éxito
      toast.success(`Archivo ${formatName} exportado exitosamente`, {
        id: loadingToast,
        description: `${selectedColumns.length} columnas incluidas • ${enrichedData.allErrors.length} errores exportados`,
        duration: 4000,
        action: {
          label: 'Ver historial',
          onClick: () => setShowHistory(true),
        },
      });
    } catch (error) {
      console.error(`Error exportando ${pendingFormat}:`, error);
      // Toast de error
      toast.error(`❌ Error al exportar ${formatName}`, {
        description:
          error instanceof Error
            ? error.message
            : 'Ocurrió un error inesperado al generar el archivo',
        duration: 5000,
      });
    } finally {
      setExporting(null);
      setPendingFormat(null);
    }
  };

  // Cancelar selección de columnas
  const handleCancelColumnSelector = () => {
    setShowColumnSelector(false);
    setPendingFormat(null);
    toast.info('Exportación cancelada', {
      description: 'No se generó ningún archivo',
      duration: 2000,
    });
  };

  // Toggle columna individual
  const handleToggleColumn = (columnId: string) => {
    const column = AVAILABLE_COLUMNS.find(col => col.id === columnId);
    if (column?.required) return; // No se pueden deseleccionar columnas requeridas

    setSelectedColumns(prev =>
      prev.includes(columnId) ? prev.filter(id => id !== columnId) : [...prev, columnId],
    );
  };

  // Seleccionar/Deseleccionar todas
  const handleToggleAll = () => {
    if (selectedColumns.length === AVAILABLE_COLUMNS.length) {
      // Deseleccionar todas excepto las requeridas
      setSelectedColumns(AVAILABLE_COLUMNS.filter(col => col.required).map(col => col.id));
    } else {
      // Seleccionar todas
      setSelectedColumns(AVAILABLE_COLUMNS.map(col => col.id));
    }
  };

  return (
    <>
      {/* Modal de Historial de Exportaciones */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-hidden rounded-lg bg-white shadow-xl">
            {/* Header */}
            <div className="border-b border-gray-200 bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-white">Historial de Exportaciones</h3>
                  <p className="mt-1 text-sm text-blue-100">
                    Últimas {exportHistory.length} exportaciones realizadas
                  </p>
                </div>
                <button
                  onClick={() => setShowHistory(false)}
                  className="rounded-lg p-2 text-white hover:bg-blue-800 transition-colors"
                  aria-label="Cerrar historial"
                >
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="max-h-96 overflow-y-auto p-6">
              {exportHistory.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center">
                  <svg
                    className="h-16 w-16 text-gray-300 mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                  <p className="text-gray-600 font-medium">No hay exportaciones recientes</p>
                  <p className="text-sm text-gray-500 mt-1">
                    Las exportaciones aparecerán aquí automáticamente
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {exportHistory.map(item => (
                    <div
                      key={item.id}
                      className="flex items-start gap-4 rounded-lg border-2 border-gray-200 bg-gray-50 p-4 transition-all hover:border-blue-300 hover:bg-blue-50"
                    >
                      {/* Icono según formato */}
                      <div
                        className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg ${getFormatIconClasses(item.format)}`}
                      >
                        <span className="text-lg font-bold">{item.format.substring(0, 3)}</span>
                      </div>

                      {/* Información */}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{item.filename}</p>
                        <div className="mt-1 flex flex-wrap gap-3 text-sm text-gray-600">
                          <span className="flex items-center gap-1">
                            <svg
                              className="h-4 w-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            {new Date(item.timestamp).toLocaleString('es-ES', {
                              day: '2-digit',
                              month: 'short',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                          {item.size && (
                            <span className="flex items-center gap-1">
                              <svg
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
                                />
                              </svg>
                              {item.size}
                            </span>
                          )}
                          {item.columnsCount && (
                            <span className="flex items-center gap-1">
                              <svg
                                className="h-4 w-4"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2"
                                />
                              </svg>
                              {item.columnsCount} columnas
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Badge de formato */}
                      <span
                        className={`flex-shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${getFormatBadgeClasses(item.format)}`}
                      >
                        {item.format}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-gray-200 bg-gray-50 px-6 py-4">
              <button
                onClick={() => {
                  if (confirm('¿Estás seguro de que deseas limpiar todo el historial?')) {
                    clearExportHistory();
                    setExportHistory([]);
                    toast.success('Historial limpiado', {
                      duration: 2000,
                    });
                  }
                }}
                disabled={exportHistory.length === 0}
                className="rounded-md border border-red-300 bg-white px-4 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Limpiar historial
              </button>
              <button
                onClick={() => setShowHistory(false)}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Selector de Columnas */}
      {showColumnSelector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-lg bg-white shadow-xl">
            {/* Header */}
            <div className="border-b border-gray-200 bg-gray-50 px-6 py-4">
              <h3 className="text-lg font-semibold text-gray-900">
                Seleccionar Columnas para Exportar
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                Elige qué información deseas incluir en tu archivo {pendingFormat?.toUpperCase()}
              </p>
            </div>

            {/* Content */}
            <div className="max-h-96 overflow-y-auto p-6">
              {/* Botón Seleccionar/Deseleccionar Todas */}
              <div className="mb-4 flex items-center justify-between rounded-lg bg-blue-50 px-4 py-3">
                <div>
                  <p className="font-medium text-blue-900">
                    {selectedColumns.length} de {AVAILABLE_COLUMNS.length} columnas seleccionadas
                  </p>
                  <p className="text-sm text-blue-700">
                    Las columnas marcadas con * son obligatorias
                  </p>
                </div>
                <button
                  onClick={handleToggleAll}
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  {selectedColumns.length === AVAILABLE_COLUMNS.length
                    ? 'Deseleccionar Opcionales'
                    : 'Seleccionar Todas'}
                </button>
              </div>

              {/* Lista de Columnas */}
              <div className="space-y-2">
                {AVAILABLE_COLUMNS.map(column => (
                  <label
                    key={column.id}
                    aria-label={`${column.required ? 'Columna requerida' : 'Seleccionar columna'}: ${column.label}`}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 transition-all ${
                      selectedColumns.includes(column.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                    } ${column.required ? 'opacity-75' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedColumns.includes(column.id)}
                      onChange={() => handleToggleColumn(column.id)}
                      disabled={column.required}
                      aria-label={column.label}
                      className="mt-1 h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:cursor-not-allowed"
                    />
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-gray-900">
                          {column.label}
                          {column.required && <span className="text-red-500">*</span>}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-gray-600">{column.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-3 border-t border-gray-200 bg-gray-50 px-6 py-4">
              <button
                onClick={handleCancelColumnSelector}
                className="rounded-md border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleConfirmExport}
                disabled={selectedColumns.length === 0}
                className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Exportar {pendingFormat?.toUpperCase()} ({selectedColumns.length} columnas)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Botones de Exportación */}
      <div className={`flex flex-wrap gap-3 ${className}`}>
        <button
          onClick={() => handleExport('json')}
          disabled={exporting !== null}
          className="flex items-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          title="Exportar como JSON"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          {exporting === 'json' ? 'Exportando...' : 'Exportar JSON'}
        </button>

        <button
          onClick={() => handleExport('csv')}
          disabled={exporting !== null}
          className="flex items-center gap-2 rounded-md bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          title="Exportar como CSV"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          {exporting === 'csv' ? 'Exportando...' : 'Exportar CSV'}
        </button>

        <button
          onClick={() => handleExport('excel')}
          disabled={exporting !== null}
          className="flex items-center gap-2 rounded-md bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 disabled:opacity-50"
          title="Exportar como Excel"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
            />
          </svg>
          {exporting === 'excel' ? 'Exportando...' : 'Exportar Excel'}
        </button>

        <button
          onClick={() => handleExport('html')}
          disabled={exporting !== null}
          className="flex items-center gap-2 rounded-md bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 disabled:opacity-50"
          title="Exportar como HTML"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"
            />
          </svg>
          {exporting === 'html' ? 'Exportando...' : 'Exportar HTML'}
        </button>

        <button
          onClick={() => handleExport('pdf')}
          disabled={exporting !== null}
          className="flex items-center gap-2 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
          title="Exportar como PDF"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
            />
          </svg>
          {exporting === 'pdf' ? 'Exportando...' : 'Exportar PDF'}
        </button>

        {/* Botón de Historial */}
        <button
          onClick={() => setShowHistory(true)}
          disabled={exporting !== null}
          className="flex items-center gap-2 rounded-md border-2 border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 hover:border-gray-400 disabled:opacity-50 relative"
          title="Ver historial de exportaciones"
        >
          <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          Historial
          {exportHistory.length > 0 && (
            <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
              {exportHistory.length}
            </span>
          )}
        </button>
      </div>
    </>
  );
}
