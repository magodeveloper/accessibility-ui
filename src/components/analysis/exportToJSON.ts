/**
 * @file exportToJSON.ts
 * @module Export/Exporters/JSON
 * @description
 * Módulo especializado para exportar datos de análisis de accesibilidad web a formato JSON.
 * Genera archivos JSON estructurados, bien formateados y completamente tipados, ideales
 * para integración con otras herramientas, APIs o análisis programático posterior.
 *
 * @features
 * - ✅ JSON válido con pretty-print (indentación de 2 espacios)
 * - ✅ Estructura optimizada y normalizada para consumo programático
 * - ✅ Metadata enriquecida con fecha de exportación ISO 8601
 * - ✅ Métricas agregadas y pre-calculadas
 * - ✅ Resumen ejecutivo con contadores por categoría
 * - ✅ Agrupación por prioridad (Must Fix / Should Fix / Could Fix)
 * - ✅ Top issues ordenados por frecuencia
 * - ✅ Lista completa de errores con detalles WCAG
 * - ✅ Codificación UTF-8 para caracteres especiales
 * - ✅ Descarga automática con liberación de memoria
 *
 * @structure
 * El JSON exportado tiene la siguiente estructura:
 * ```json
 * {
 *   "metadata": {
 *     "exportDate": "2025-11-11T10:30:00.000Z",
 *     "analysisId": "abc123",
 *     "tool": "both",
 *     "inputType": "url",
 *     "duration": 1234
 *   },
 *   "metrics": {
 *     "accessibilityScore": 75,
 *     "totalIssues": 42,
 *     "criticalIssues": 5,
 *     "totalTests": 100,
 *     "testsPassed": 85,
 *     "successRate": 85.5,
 *     "wcagCompliance": { ... }
 *   },
 *   "summary": {
 *     "totalErrors": 42,
 *     "violations": 30,
 *     "incomplete": 8,
 *     "passes": 85
 *   },
 *   "priority": {
 *     "mustFix": 15,
 *     "shouldFix": 20,
 *     "couldFix": 7
 *   },
 *   "topIssues": [ ... ],
 *   "errors": [ ... ]
 * }
 * ```
 *
 * @useCases
 * - **Integración con CI/CD**: Parsear resultados en pipelines automatizados
 * - **Análisis programático**: Procesar datos con scripts Python/Node.js
 * - **Almacenamiento en base de datos**: Importar a MongoDB, PostgreSQL (JSONB), etc.
 * - **Comparación de versiones**: Detectar regresiones entre análisis
 * - **Generación de reportes**: Transformar a otros formatos (PDF, Markdown, etc.)
 * - **APIs REST**: Servir datos a clientes externos
 *
 * @performance
 * - Serialización: ~2-10ms para datasets típicos (100-1000 errores)
 * - Tamaño: ~5-50 KB comprimido, ~20-200 KB sin comprimir
 * - Sin bloqueo del thread principal (operación síncrona rápida)
 * - Formateo automático con indentación (JSON.stringify con space=2)
 *
 * @compatibility
 * - ✅ Formato JSON estándar (RFC 8259)
 * - ✅ Compatible con todos los navegadores modernos
 * - ✅ Parseable con cualquier librería JSON estándar
 * - ✅ Fechas en formato ISO 8601 universal
 * - ✅ UTF-8 encoding para internacionalización
 *
 * @example
 * ```typescript
 * import { exportToJSON } from './exporters/exportToJSON';
 *
 * const filename = `accessibility-report-${Date.now()}.json`;
 * exportToJSON(enrichedData, filename);
 * // ✅ Descarga archivo JSON estructurado con toda la información del análisis
 * ```
 *
 * @example
 * ```typescript
 * // Uso en pipeline de CI/CD
 * exportToJSON(enrichedData, 'report.json');
 * // Luego en Node.js:
 * const report = JSON.parse(fs.readFileSync('report.json', 'utf-8'));
 * if (report.metrics.accessibilityScore < 80) {
 *   process.exit(1); // Fail the build
 * }
 * ```
 *
 * @example
 * ```typescript
 * // Comparación de versiones
 * const before = JSON.parse(fs.readFileSync('report-v1.json'));
 * const after = JSON.parse(fs.readFileSync('report-v2.json'));
 * const regressions = after.priority.mustFix - before.priority.mustFix;
 * console.log(`Nuevos errores críticos: ${regressions}`);
 * ```
 *
 * @author Accessibility Platform Team
 * @version 2.0.0
 * @since 1.0.0
 * @license MIT
 *
 * @see {@link https://datatracker.ietf.org/doc/html/rfc8259 RFC 8259 - JSON Specification}
 * @see {@link https://www.w3.org/WAI/WCAG21/quickref/ WCAG 2.1 Quick Reference}
 */

import type { EnrichedAnalysisData } from '@/types/analysis-results.types';

/**
 * @interface JSONExportData
 * @description Estructura del JSON exportado con todos los datos del análisis
 *
 * @property {Object} metadata - Metadatos del análisis y la exportación
 * @property {string} metadata.exportDate - Fecha ISO 8601 de la exportación
 * @property {string} metadata.analysisId - ID único del análisis
 * @property {string} metadata.tool - Herramienta utilizada (axe-core | equal-access | both)
 * @property {string} metadata.inputType - Tipo de entrada analizada (url | html)
 * @property {number} metadata.duration - Duración del análisis en milisegundos
 *
 * @property {Object} metrics - Métricas calculadas del análisis
 * @property {number} metrics.accessibilityScore - Score de 0 a 100
 * @property {number} metrics.totalIssues - Total de problemas detectados
 * @property {number} metrics.criticalIssues - Problemas críticos
 * @property {number} metrics.totalTests - Tests ejecutados
 * @property {number} metrics.testsPassed - Tests pasados exitosamente
 * @property {number} metrics.successRate - Porcentaje de éxito
 * @property {Object} metrics.wcagCompliance - Cumplimiento por nivel WCAG
 *
 * @property {Object} summary - Resumen de errores por tipo
 * @property {number} summary.totalErrors - Total de errores
 * @property {number} summary.violations - Violaciones que deben corregirse
 * @property {number} summary.incomplete - Elementos que necesitan revisión manual
 * @property {number} summary.passes - Tests que pasaron correctamente
 *
 * @property {Object} priority - Agrupación por prioridad de corrección
 * @property {number} priority.mustFix - Critical + Serious (prioridad alta)
 * @property {number} priority.shouldFix - Moderate (prioridad media)
 * @property {number} priority.couldFix - Minor (prioridad baja)
 *
 * @property {Array} topIssues - Top errores más frecuentes con porcentajes
 * @property {Array} errors - Lista completa de todos los errores detectados
 */
interface JSONExportData {
  metadata: {
    exportDate: string;
    analysisId: string | number | null;
    tool: string;
    inputType: string;
    duration: number;
  };
  metrics: EnrichedAnalysisData['metrics'];
  summary: {
    totalErrors: number;
    violations: number;
    incomplete: number;
    passes: number;
  };
  priority: {
    mustFix: number;
    shouldFix: number;
    couldFix: number;
  };
  topIssues: EnrichedAnalysisData['topIssues'];
  errors: EnrichedAnalysisData['allErrors'];
}

/**
 * @function exportToJSON
 * @description
 * Exporta los datos enriquecidos del análisis de accesibilidad a un archivo JSON
 * estructurado, bien formateado y listo para consumo programático o almacenamiento.
 *
 * La función genera un JSON con indentación de 2 espacios para facilitar la lectura
 * humana, incluye metadata de exportación con timestamp ISO 8601, y agrupa los datos
 * en secciones lógicas (metadata, metrics, summary, priority, topIssues, errors).
 *
 * @param {EnrichedAnalysisData} data - Datos enriquecidos del análisis de accesibilidad
 * @param {string} filename - Nombre del archivo JSON a descargar (debe incluir extensión .json)
 *
 * @returns {void} No retorna valor, descarga el archivo directamente
 *
 * @throws {Error} Si el navegador no soporta Blob API o URL.createObjectURL
 *
 * @example
 * ```typescript
 * // Uso básico con nombre de archivo personalizado
 * const timestamp = new Date().toISOString().slice(0, 10);
 * exportToJSON(enrichedData, `accessibility-report-${timestamp}.json`);
 * ```
 *
 * @example
 * ```typescript
 * // Exportación para CI/CD
 * exportToJSON(analysisResults, 'report.json');
 * // Luego: cat report.json | jq '.metrics.accessibilityScore'
 * ```
 *
 * @remarks
 * **Consideraciones importantes:**
 * - El JSON generado usa `JSON.stringify()` con `space=2` para legibilidad
 * - Los datos se exportan tal cual, sin transformaciones ni traducciones
 * - Las fechas están en formato ISO 8601 (UTC)
 * - La codificación es UTF-8 explícita en el MIME type
 * - El Blob URL se libera automáticamente después de la descarga (evita memory leaks)
 * - El archivo incluye la estructura completa del análisis (no hay filtrado)
 *
 * @performance
 * - Serialización JSON: ~2-10ms (dependiendo del tamaño del dataset)
 * - Creación de Blob: <1ms
 * - Descarga: Instantánea (delegada al navegador)
 * - Memoria: Se libera automáticamente con `URL.revokeObjectURL()`
 *
 * @sideEffects
 * - Crea un elemento `<a>` temporal en el DOM
 * - Genera un Blob URL temporal en memoria
 * - Dispara la descarga del archivo en el navegador
 * - Limpia el Blob URL después de la descarga
 */
export const exportToJSON = (data: EnrichedAnalysisData, filename: string): void => {
  // Estructura optimizada del JSON exportado
  const exportData: JSONExportData = {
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

  // Serializar a JSON con formato legible (indentación de 2 espacios)
  const blob = new Blob([JSON.stringify(exportData, null, 2)], {
    type: 'application/json;charset=utf-8',
  });

  // Crear URL temporal y descargar
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();

  // Liberar memoria
  URL.revokeObjectURL(url);
};
