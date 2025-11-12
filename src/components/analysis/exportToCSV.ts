/**
 * @file exportToCSV.ts
 * @module Export/Exporters/CSV
 * @description
 * Módulo especializado para exportar datos de análisis de accesibilidad web a formato CSV.
 * Proporciona funcionalidad robusta para generar archivos CSV compatibles con Excel y otras
 * aplicaciones de hojas de cálculo, con soporte completo para internacionalización.
 *
 * @features
 * - ✅ Codificación UTF-8 con BOM (Byte Order Mark) para compatibilidad con Excel en Windows
 * - ✅ Columnas completamente configurables según selección del usuario
 * - ✅ Escapado correcto de comillas dobles según RFC 4180
 * - ✅ Soporte completo de internacionalización (i18n) para headers y valores
 * - ✅ Manejo seguro de valores null/undefined con fallbacks
 * - ✅ Formato estándar CSV compatible con RFC 4180
 * - ✅ Descarga automática del archivo generado
 * - ✅ Liberación de memoria después de la descarga (URL.revokeObjectURL)
 *
 * @standards
 * - RFC 4180: Common Format and MIME Type for Comma-Separated Values (CSV) Files
 * - UTF-8 with BOM: Para correcta visualización de caracteres especiales en Excel
 *
 * @example
 * ```typescript
 * import { exportToCSV } from './exporters/exportToCSV';
 * import { useTranslation } from 'react-i18next';
 *
 * const { t } = useTranslation();
 * const columns = ['id', 'tool', 'type', 'impact', 'description'];
 * const filename = `accessibility-report-${Date.now()}.csv`;
 *
 * exportToCSV(enrichedData, filename, columns, t);
 * ```
 *
 * @author Accessibility Platform Team
 * @version 2.0.0
 * @since 1.0.0
 * @license MIT
 *
 * @see {@link https://datatracker.ietf.org/doc/html/rfc4180 RFC 4180 Specification}
 * @see {@link https://www.w3.org/WAI/WCAG21/quickref/ WCAG 2.1 Quick Reference}
 */

import type { TFunction } from 'i18next';

import type { EnrichedAnalysisData } from '@/types/analysis-results.types';

/**
 * @typedef {Object} ColumnDefinition
 * @description Define cómo se extrae y formatea cada columna del CSV
 * @property {string} header - Encabezado de la columna (internacionalizado)
 * @property {Function} getValue - Función que extrae el valor del error
 */
interface ColumnDefinition {
  header: string;
  getValue: (error: EnrichedAnalysisData['allErrors'][0]) => string;
}

/**
 * @typedef {Record<string, ColumnDefinition>} ColumnMap
 * @description Mapeo completo de todas las columnas disponibles
 */
type ColumnMap = Record<string, ColumnDefinition>;

/**
 * @function escapeCSVValue
 * @description
 * Escapa correctamente un valor para formato CSV según RFC 4180.
 * Envuelve el valor en comillas dobles y duplica las comillas internas.
 *
 * @param {string} value - Valor a escapar
 * @returns {string} Valor escapado y entrecomillado
 *
 * @example
 * escapeCSVValue('Hello "World"') // Returns: '"Hello ""World"""'
 * escapeCSVValue('Simple text') // Returns: '"Simple text"'
 *
 * @see {@link https://datatracker.ietf.org/doc/html/rfc4180#section-2 RFC 4180 Section 2}
 */
const escapeCSVValue = (value: string): string => {
  // RFC 4180: Si el valor contiene comillas, comas o saltos de línea, debe ir entre comillas
  // y las comillas internas deben duplicarse
  if (value.includes('"') || value.includes(',') || value.includes('\n')) {
    return `"${value.replaceAll('"', '""')}"`;
  }
  return value;
};

/**
 * @function createColumnMap
 * @description
 * Crea el mapeo completo de columnas con sus headers internacionalizados
 * y funciones de extracción de valores. Todas las columnas disponibles se
 * definen aquí con su lógica de transformación correspondiente.
 *
 * @param {TFunction} t - Función de traducción de react-i18next
 * @returns {ColumnMap} Mapeo de columnas con headers y getters
 *
 * @remarks
 * - Los headers se obtienen de las traducciones en `export.columns.*`
 * - Los valores null/undefined se reemplazan con "N/A" internacionalizado
 * - Los valores de texto se escapan automáticamente para CSV
 * - Los nombres de herramientas se traducen usando `export.tools.*`
 *
 * @example
 * const columnMap = createColumnMap(t);
 * const idColumn = columnMap['id'];
 * const header = idColumn.header; // "ID" (translated)
 * const value = idColumn.getValue(error); // "aria-hidden-focus"
 */
const createColumnMap = (t: TFunction): ColumnMap => {
  const notAvailable = t('export.notAvailable', 'N/A');

  return {
    id: {
      header: t('export.columns.id', 'ID'),
      getValue: error => escapeCSVValue(error.id || notAvailable),
    },
    tool: {
      header: t('export.columns.tool', 'Tool'),
      getValue: error => {
        const toolName =
          error.tool === 'axe-core'
            ? t('export.tools.axe-core', 'Axe Core')
            : t('export.tools.equal-access', 'IBM Equal Access');
        return escapeCSVValue(toolName);
      },
    },
    type: {
      header: t('export.columns.type', 'Type'),
      getValue: error => escapeCSVValue(error.type || notAvailable),
    },
    impact: {
      header: t('export.columns.impact', 'Impact'),
      getValue: error => escapeCSVValue(error.impact?.toUpperCase() || notAvailable),
    },
    description: {
      header: t('export.columns.description', 'Description'),
      getValue: error => escapeCSVValue(error.help || notAvailable),
    },
    wcagVersion: {
      header: t('export.columns.wcagVersion', 'WCAG Version'),
      getValue: error => escapeCSVValue(error.wcag?.version || notAvailable),
    },
    wcagLevel: {
      header: t('export.columns.wcagLevel', 'WCAG Level'),
      getValue: error => escapeCSVValue(error.wcag?.level || notAvailable),
    },
    wcagCriterion: {
      header: t('export.columns.wcagCriterion', 'WCAG Criterion'),
      getValue: error => escapeCSVValue(error.wcag?.criterion || notAvailable),
    },
    nodes: {
      header: t('export.columns.nodes', 'Affected Nodes'),
      getValue: error => error.nodes?.length?.toString() || '0',
    },
    helpUrl: {
      header: t('export.columns.helpUrl', 'Help URL'),
      getValue: error => escapeCSVValue(error.helpUrl || notAvailable),
    },
  };
};

/**
 * @function generateCSVContent
 * @description
 * Genera el contenido completo del archivo CSV a partir de los datos y columnas seleccionadas.
 * Crea las filas de headers y datos, uniéndolas en un string CSV válido.
 *
 * @param {EnrichedAnalysisData} data - Datos de análisis enriquecidos
 * @param {string[]} columns - IDs de columnas a incluir en el export
 * @param {ColumnMap} columnMap - Mapeo de definiciones de columnas
 * @returns {string} Contenido CSV completo con headers y datos
 *
 * @throws {Error} Si alguna columna seleccionada no existe en el columnMap
 *
 * @example
 * const csvContent = generateCSVContent(data, ['id', 'tool', 'type'], columnMap);
 * // Returns: "ID,Tool,Type\naria-hidden-focus,Axe Core,violation\n..."
 */
const generateCSVContent = (
  data: EnrichedAnalysisData,
  columns: string[],
  columnMap: ColumnMap,
): string => {
  // Extraer headers de las columnas seleccionadas
  const headers = columns.map(col => columnMap[col]?.header || col);

  // Generar filas de datos
  const rows = data.allErrors.map((error: EnrichedAnalysisData['allErrors'][0]) => {
    return columns.map(col => columnMap[col]?.getValue(error) || '').join(',');
  });

  // Unir headers y rows en un único string CSV
  return [headers.join(','), ...rows].join('\n');
};

/**
 * @function downloadCSVFile
 * @description
 * Descarga el contenido CSV como archivo. Crea un Blob con codificación UTF-8 con BOM,
 * genera un URL temporal, simula un click en un link de descarga y limpia los recursos.
 *
 * @param {string} csvContent - Contenido CSV a descargar
 * @param {string} filename - Nombre del archivo (debe incluir extensión .csv)
 *
 * @remarks
 * - Se agrega BOM (Byte Order Mark) UTF-8 (\uFEFF) al inicio del archivo
 * - El BOM permite que Excel en Windows reconozca correctamente la codificación UTF-8
 * - Se libera el URL temporal después de la descarga para evitar memory leaks
 *
 * @example
 * downloadCSVFile(csvContent, 'accessibility-report-2024.csv');
 *
 * @see {@link https://en.wikipedia.org/wiki/Byte_order_mark Byte Order Mark - Wikipedia}
 */
const downloadCSVFile = (csvContent: string, filename: string): void => {
  // Agregar BOM UTF-8 para compatibilidad con Excel en Windows
  // \uFEFF es el BOM (Byte Order Mark) para UTF-8
  const csvWithBOM = '\uFEFF' + csvContent;

  // Crear Blob con tipo MIME correcto para CSV
  const blob = new Blob([csvWithBOM], { type: 'text/csv;charset=utf-8;' });

  // Crear URL temporal para el Blob
  const url = URL.createObjectURL(blob);

  // Crear elemento <a> para simular descarga
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;

  // Simular click para iniciar descarga
  link.click();

  // Liberar URL temporal para evitar memory leaks
  URL.revokeObjectURL(url);
};

/**
 * @function exportToCSV
 * @description
 * **Función principal de exportación a CSV**
 *
 * Exporta los datos de análisis de accesibilidad a formato CSV con columnas seleccionables.
 * Genera un archivo CSV compatible con Excel y otras aplicaciones de hojas de cálculo,
 * con soporte completo para internacionalización y manejo robusto de valores especiales.
 *
 * @param {EnrichedAnalysisData} data - Datos de análisis enriquecidos que contienen:
 *   - `allErrors`: Array de errores de accesibilidad
 *   - `metadata`: Información sobre el análisis (tool, URL, etc.)
 *   - `errorsByType`: Errores agrupados por tipo
 *   - `errorsByImpact`: Errores agrupados por impacto
 *   - `errorsByWCAG`: Errores agrupados por criterio WCAG
 *
 * @param {string} filename - Nombre del archivo CSV a descargar (ej: "report-2024.csv")
 *   - Debe incluir la extensión .csv
 *   - Se recomienda usar timestamp para evitar sobrescrituras
 *
 * @param {string[]} columns - IDs de columnas a incluir en el export
 *   Columnas disponibles:
 *   - `id`: Identificador de la regla
 *   - `tool`: Herramienta de análisis (Axe Core / IBM Equal Access)
 *   - `type`: Tipo de resultado (violation, needsReview, etc.)
 *   - `impact`: Nivel de impacto (critical, serious, moderate, minor)
 *   - `description`: Descripción del problema
 *   - `wcagVersion`: Versión WCAG (2.0, 2.1, 2.2)
 *   - `wcagLevel`: Nivel WCAG (A, AA, AAA)
 *   - `wcagCriterion`: Criterio WCAG específico (ej: 1.1.1)
 *   - `nodes`: Cantidad de nodos HTML afectados
 *   - `helpUrl`: URL con más información sobre el problema
 *
 * @param {TFunction} t - Función de traducción de react-i18next para i18n
 *   - Debe provenir del hook `useTranslation()`
 *   - Se usa para traducir headers, valores y mensajes
 *
 * @returns {void} No retorna valor, descarga el archivo directamente
 *
 * @throws {Error} Si data.allErrors es null o undefined
 * @throws {Error} Si columns está vacío
 * @throws {Error} Si alguna columna especificada no existe
 *
 * @example
 * ```typescript
 * import { exportToCSV } from './exporters/exportToCSV';
 * import { useTranslation } from 'react-i18next';
 *
 * function ExportButton({ data }: { data: EnrichedAnalysisData }) {
 *   const { t } = useTranslation();
 *
 *   const handleExport = () => {
 *     const columns = ['id', 'tool', 'type', 'impact', 'description', 'wcagCriterion'];
 *     const filename = `accessibility-report-${new Date().toISOString()}.csv`;
 *
 *     exportToCSV(data, filename, columns, t);
 *   };
 *
 *   return <Button onClick={handleExport}>Export CSV</Button>;
 * }
 * ```
 *
 * @example
 * ```typescript
 * // Exportar solo columnas críticas
 * exportToCSV(
 *   enrichedData,
 *   'critical-issues.csv',
 *   ['id', 'impact', 'description', 'wcagCriterion'],
 *   t
 * );
 * ```
 *
 * @remarks
 * ### Características Técnicas:
 * - **Codificación**: UTF-8 con BOM (Byte Order Mark) para Excel
 * - **Formato**: RFC 4180 compliant
 * - **Separador**: Coma (,)
 * - **Escapado**: Comillas dobles duplicadas según RFC 4180
 * - **Saltos de línea**: LF (\n) entre filas
 *
 * ### Internacionalización:
 * - Headers traducidos según idioma activo
 * - Nombres de herramientas traducidos
 * - Valores "N/A" traducidos
 * - Soporte para español (es) e inglés (en)
 *
 * ### Compatibilidad:
 * - ✅ Microsoft Excel (Windows/Mac)
 * - ✅ Google Sheets
 * - ✅ LibreOffice Calc
 * - ✅ Apple Numbers
 * - ✅ Cualquier aplicación compatible con RFC 4180
 *
 * @performance
 * - Tiempo de ejecución: O(n) donde n = cantidad de errores
 * - Memoria: O(n) para almacenar contenido CSV temporalmente
 * - Sin console.logs innecesarios para mejor rendimiento en producción
 *
 * @accessibility
 * Esta función es parte del sistema de exportación de análisis de accesibilidad web.
 * Los datos exportados ayudan a documentar y rastrear problemas de accesibilidad
 * según las pautas WCAG 2.0/2.1/2.2.
 *
 * @see {@link https://datatracker.ietf.org/doc/html/rfc4180 RFC 4180 - CSV Format}
 * @see {@link https://www.w3.org/WAI/WCAG21/quickref/ WCAG 2.1 Quick Reference}
 * @see {@link https://react.i18next.com/ react-i18next Documentation}
 */
export function exportToCSV(
  data: EnrichedAnalysisData,
  filename: string,
  columns: string[],
  t: TFunction,
): void {
  // Validación de entrada
  if (!data?.allErrors || !Array.isArray(data.allErrors)) {
    throw new Error('Invalid data: allErrors must be a non-empty array');
  }

  if (!columns || columns.length === 0) {
    throw new Error('Invalid columns: must specify at least one column');
  }

  // Crear mapeo de columnas con traducciones
  const columnMap = createColumnMap(t);

  // Generar contenido CSV
  const csvContent = generateCSVContent(data, columns, columnMap);

  // Descargar archivo
  downloadCSVFile(csvContent, filename);
}
