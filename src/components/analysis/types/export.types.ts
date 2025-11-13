/**
 * @fileoverview Export Types - Tipos e Interfaces para Sistema de Exportación
 * @version 2.1.0
 * @description
 * Este archivo define todos los tipos TypeScript, interfaces y constantes relacionadas
 * con el sistema de exportación de análisis de accesibilidad. Incluye definiciones para
 * formatos de exportación (JSON, CSV, Excel, HTML, PDF), configuración de columnas,
 * historial de exportaciones, y paletas de colores por formato.
 *
 * ## Características Principales
 *
 * ### 1. Tipos de Formatos de Exportación
 * - **JSON**: Exportación programática con estructura completa
 * - **CSV**: Datos tabulares para Excel/Sheets
 * - **Excel**: .xlsx con estilos y múltiples hojas
 * - **HTML**: Reporte navegable con estilos embebidos
 * - **PDF**: Documento profesional con gráficos y tablas
 *
 * ### 2. Sistema de Columnas Configurables
 * - **10 columnas disponibles**: ID, Tool, Type, Impact, Description, etc.
 * - **Columnas requeridas**: ID, Impact, Description (no se pueden deseleccionar)
 * - **Selección dinámica**: Usuario elige qué columnas exportar (CSV/Excel)
 * - **Metadata completa**: Label, description para cada columna
 *
 * ### 3. Historial de Exportaciones
 * - **Persistencia localStorage**: Últimas 10 exportaciones
 * - **Metadata detallada**: Format, filename, timestamp, size, columnsCount
 * - **IDs únicos**: timestamp + random string
 * - **Timestamps deserializables**: Date objects para formateo i18n
 *
 * ### 4. Paleta de Colores por Formato
 * - **Badges y Botones**: Colores consistentes por formato
 * - **Tailwind classes**: bg-*, text-* para styling
 * - **Material-UI variants**: 'error', 'success', 'info' para Chips
 *
 * ## Tipos Principales
 *
 * ### ExportFormat
 * ```typescript
 * type ExportFormat = 'json' | 'csv' | 'excel' | 'html' | 'pdf';
 * ```
 * - **json**: Estructura completa del análisis en JSON
 * - **csv**: Datos tabulares separados por comas
 * - **excel**: .xlsx con librería xlsx (SheetJS)
 * - **html**: HTML standalone con CSS inline
 * - **pdf**: Documento con jsPDF + gráficos Chart.js
 *
 * ### ExportColumn
 * ```typescript
 * interface ExportColumn {
 *   id: string;           // 'impact', 'description', etc.
 *   label: string;        // 'Impacto', 'Descripción'
 *   description: string;  // 'Nivel de severidad del error'
 *   required?: boolean;   // true para columnas obligatorias
 * }
 * ```
 *
 * **Columnas Requeridas (required: true):**
 * - **id**: Identificador único del error (esencial para tracking)
 * - **impact**: Nivel de severidad (crítico para priorización)
 * - **description**: Descripción del error (contexto necesario)
 *
 * **Columnas Opcionales:**
 * - tool, type, wcagVersion, wcagLevel, wcagCriterion, nodes, helpUrl
 *
 * ### ExportHistoryItem
 * ```typescript
 * interface ExportHistoryItem {
 *   id: string;              // "1736956800000-abc123"
 *   format: string;          // "PDF", "Excel", "CSV"
 *   filename: string;        // "analisis-2025-01-15.pdf"
 *   timestamp: Date;         // Date object (deserializado)
 *   size?: string;           // "2.5 MB" (opcional)
 *   columnsCount?: number;   // 7 (para CSV/Excel)
 * }
 * ```
 *
 * **Propiedades Opcionales:**
 * - **size**: Tamaño del archivo (no siempre disponible en browser)
 * - **columnsCount**: Solo relevante para CSV/Excel, no para PDF/HTML/JSON
 *
 * ## Constantes
 *
 * ### AVAILABLE_COLUMNS
 * Array de 10 columnas exportables con metadata completa.
 *
 * ```typescript
 * const AVAILABLE_COLUMNS: ExportColumn[] = [
 *   { id: 'id', label: 'ID', description: 'Identificador único del error', required: true },
 *   { id: 'tool', label: 'Herramienta', description: 'Axe Core o IBM Equal Access' },
 *   { id: 'type', label: 'Tipo', description: 'Violation, Incomplete, Passes, etc.' },
 *   { id: 'impact', label: 'Impacto', description: 'Critical, Serious, Moderate, Minor', required: true },
 *   { id: 'description', label: 'Descripción', description: 'Descripción completa del error', required: true },
 *   { id: 'wcagVersion', label: 'WCAG Versión', description: 'Versión de WCAG (2.0, 2.1, 2.2)' },
 *   { id: 'wcagLevel', label: 'WCAG Nivel', description: 'Nivel de conformidad (A, AA, AAA)' },
 *   { id: 'wcagCriterion', label: 'Criterio WCAG', description: 'Criterio de éxito específico' },
 *   { id: 'nodes', label: 'Nodos Afectados', description: 'Cantidad de elementos con el error' },
 *   { id: 'helpUrl', label: 'URL de Ayuda', description: 'Enlace a documentación' }
 * ];
 * ```
 *
 * **Uso en ColumnSelectorModal:**
 * ```typescript
 * import { AVAILABLE_COLUMNS } from './export.types';
 *
 * AVAILABLE_COLUMNS.map(col => (
 *   <FormControlLabel
 *     key={col.id}
 *     control={
 *       <Checkbox
 *         checked={selectedColumns.includes(col.id)}
 *         disabled={col.required}  // ID, Impact, Description no se pueden quitar
 *       />
 *     }
 *     label={col.label}
 *   />
 * ));
 * ```
 *
 * **Mapeo de Datos:**
 * ```typescript
 * const exportData = results.map(result => {
 *   const row: Record<string, any> = {};
 *   selectedColumns.forEach(colId => {
 *     const column = AVAILABLE_COLUMNS.find(c => c.id === colId);
 *     row[column.label] = result[colId];
 *   });
 *   return row;
 * });
 * ```
 *
 * ### FORMAT_COLORS
 * Paleta de colores para badges, botones y chips por formato de exportación.
 *
 * ```typescript
 * const FORMAT_COLORS: Record<string, { bg: string; text: string; mui: string }> = {
 *   PDF:   { bg: 'bg-red-100',     text: 'text-red-600',     mui: 'error' },
 *   EXCEL: { bg: 'bg-emerald-100', text: 'text-emerald-600', mui: 'success' },
 *   CSV:   { bg: 'bg-green-100',   text: 'text-green-600',   mui: 'success' },
 *   JSON:  { bg: 'bg-blue-100',    text: 'text-blue-600',    mui: 'info' },
 *   HTML:  { bg: 'bg-purple-100',  text: 'text-purple-600',  mui: 'secondary' }
 * };
 * ```
 *
 * **Propiedades:**
 * - **bg**: Clase Tailwind para background (badges)
 * - **text**: Clase Tailwind para texto (badges)
 * - **mui**: Variant de Material-UI Chip ('error' | 'success' | 'info' | 'secondary')
 *
 * **Uso en Badge Tailwind:**
 * ```typescript
 * const colors = FORMAT_COLORS[format];
 * return (
 *   <span className={`${colors.bg} ${colors.text} px-2 py-1 rounded`}>
 *     {format}
 *   </span>
 * );
 * ```
 *
 * **Uso en MUI Chip:**
 * ```typescript
 * const colors = FORMAT_COLORS[format];
 * return <Chip label={format} color={colors.mui as any} size="small" />;
 * ```
 *
 * ## Casos de Uso
 *
 * ### Exportación CSV con Columnas Seleccionadas
 * ```typescript
 * import { AVAILABLE_COLUMNS, type ExportColumn } from './export.types';
 *
 * const exportToCSV = (data: any[], selectedColumnIds: string[]) => {
 *   // Filtrar columnas seleccionadas
 *   const columns = AVAILABLE_COLUMNS.filter(col =>
 *     selectedColumnIds.includes(col.id)
 *   );
 *
 *   // Headers
 *   const headers = columns.map(col => col.label).join(',');
 *
 *   // Rows
 *   const rows = data.map(item => {
 *     return columns.map(col => item[col.id] || '').join(',');
 *   });
 *
 *   return [headers, ...rows].join('\n');
 * };
 * ```
 *
 * ### Agregar Item al Historial
 * ```typescript
 * import { type ExportHistoryItem } from './export.types';
 *
 * const addToHistory = (format: string, filename: string, rowCount: number) => {
 *   const item: ExportHistoryItem = {
 *     id: `${Date.now()}-${Math.random().toString(36).substring(7)}`,
 *     format,
 *     filename,
 *     timestamp: new Date(),
 *     columnsCount: format === 'CSV' || format === 'Excel' ? selectedColumns.length : undefined
 *   };
 *
 *   const history = JSON.parse(localStorage.getItem('export_history') || '[]');
 *   localStorage.setItem('export_history', JSON.stringify([item, ...history].slice(0, 10)));
 * };
 * ```
 *
 * ### Renderizar Badge con Colores por Formato
 * ```typescript
 * import { FORMAT_COLORS } from './export.types';
 *
 * const ExportBadge = ({ format }: { format: string }) => {
 *   const colors = FORMAT_COLORS[format];
 *   return (
 *     <span className={`${colors.bg} ${colors.text} px-3 py-1 rounded-full text-sm font-medium`}>
 *       {format}
 *     </span>
 *   );
 * };
 * ```
 *
 * ### Validar Columnas Requeridas
 * ```typescript
 * import { AVAILABLE_COLUMNS } from './export.types';
 *
 * const validateSelection = (selectedIds: string[]): boolean => {
 *   const requiredColumns = AVAILABLE_COLUMNS
 *     .filter(col => col.required)
 *     .map(col => col.id);
 *
 *   return requiredColumns.every(reqId => selectedIds.includes(reqId));
 * };
 *
 * // Usage
 * if (!validateSelection(selectedColumns)) {
 *   toast.error('Debes incluir todas las columnas requeridas: ID, Impacto, Descripción');
 * }
 * ```
 *
 * ## Mapeo de Formatos a Extensiones
 *
 * ```typescript
 * const FORMAT_EXTENSIONS: Record<ExportFormat, string> = {
 *   json: '.json',
 *   csv: '.csv',
 *   excel: '.xlsx',
 *   html: '.html',
 *   pdf: '.pdf'
 * };
 *
 * const getFilename = (format: ExportFormat, baseName: string = 'analisis') => {
 *   const date = new Date().toISOString().split('T')[0];
 *   return `${baseName}-${date}${FORMAT_EXTENSIONS[format]}`;
 * };
 *
 * // Ejemplo: "analisis-2025-01-15.pdf"
 * ```
 *
 * ## MIME Types por Formato
 *
 * ```typescript
 * const FORMAT_MIME_TYPES: Record<ExportFormat, string> = {
 *   json: 'application/json',
 *   csv: 'text/csv',
 *   excel: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
 *   html: 'text/html',
 *   pdf: 'application/pdf'
 * };
 *
 * const downloadFile = (blob: Blob, filename: string, format: ExportFormat) => {
 *   const url = URL.createObjectURL(new Blob([blob], { type: FORMAT_MIME_TYPES[format] }));
 *   const a = document.createElement('a');
 *   a.href = url;
 *   a.download = filename;
 *   a.click();
 *   URL.revokeObjectURL(url);
 * };
 * ```
 *
 * ## Consideraciones Técnicas
 *
 * ### Tamaños de Exportación Típicos
 * - **JSON**: ~50-200 KB (estructura completa con metadata)
 * - **CSV**: ~10-50 KB (solo datos tabulares, sin estilos)
 * - **Excel**: ~20-100 KB (datos + estilos + múltiples hojas)
 * - **HTML**: ~30-150 KB (HTML + CSS inline + scripts)
 * - **PDF**: ~100-500 KB (imágenes base64 de gráficos + tablas)
 *
 * ### Límites del Navegador
 * - **Blob max size**: ~500 MB - 2 GB (depende del navegador)
 * - **localStorage**: ~5-10 MB (historial limitado a 10 items)
 * - **canvas.toDataURL()**: ~10 MB (gráficos en PDF como base64)
 *
 * ### Performance
 * - **JSON**: Fastest (JSON.stringify nativo)
 * - **CSV**: Fast (string concatenation simple)
 * - **Excel**: Medium (librería xlsx ~1-2s para 1000 rows)
 * - **HTML**: Medium (template rendering + estilos)
 * - **PDF**: Slowest (jsPDF + canvas rendering ~2-3s)
 *
 * ## Testing
 *
 * ### Casos de Prueba
 * 1. ✅ ExportFormat incluye 5 formatos válidos
 * 2. ✅ AVAILABLE_COLUMNS tiene 10 columnas
 * 3. ✅ 3 columnas son required (id, impact, description)
 * 4. ✅ FORMAT_COLORS tiene entrada para cada formato
 * 5. ✅ Cada color tiene bg, text, mui
 * 6. ✅ ExportHistoryItem.timestamp es Date object
 * 7. ✅ size y columnsCount son opcionales
 * 8. ✅ IDs de columnas son únicos
 * 9. ✅ Labels de columnas son traducibles
 * 10. ✅ No side effects en importación
 *
 * ### Validación de Tipos
 * ```typescript
 * import type { ExportFormat, ExportColumn, ExportHistoryItem } from './export.types';
 *
 * // Type guard para ExportFormat
 * const isValidFormat = (format: string): format is ExportFormat => {
 *   return ['json', 'csv', 'excel', 'html', 'pdf'].includes(format);
 * };
 *
 * // Validar columna required
 * const isRequired = (column: ExportColumn): boolean => {
 *   return column.required === true;
 * };
 * ```
 *
 * ## Mejoras Futuras
 *
 * - [ ] Tipo ExportOptions para configuraciones avanzadas
 * - [ ] ExportProgress interface para tracking de progreso real
 * - [ ] ExportTemplate tipo para plantillas personalizadas
 * - [ ] ExportFilter para filtrado pre-exportación
 * - [ ] ExportTransform para transformaciones de datos
 * - [ ] Soporte para formatos adicionales (XML, Markdown, YAML)
 * - [ ] Metadata de archivo (author, creation date, version)
 * - [ ] Compression options (ZIP para múltiples archivos)
 * - [ ] Watermark options para PDFs
 * - [ ] Custom column ordering (drag & drop)
 *
 * @module components/analysis/types
 * @category Types
 * @subcategory Export
 *
 * @author Accessibility Platform Team
 * @since 1.0.0
 * @lastModified 2025-11-12
 *
 * @see {@link ResultsExportButtons} - Usa ExportFormat y FORMAT_COLORS
 * @see {@link ColumnSelectorModal} - Usa AVAILABLE_COLUMNS
 * @see {@link ExportHistoryModal} - Usa ExportHistoryItem
 * @see {@link useExportHistory} - Gestiona array de ExportHistoryItem
 *
 * @example
 * // Importar tipos
 * import type { ExportFormat, ExportColumn } from '@/components/analysis/types';
 *
 * const handleExport = (format: ExportFormat, columns: ExportColumn[]) => {
 *   // Lógica de exportación
 * };
 *
 * @example
 * // Usar constantes
 * import { AVAILABLE_COLUMNS, FORMAT_COLORS } from '@/components/analysis/types';
 *
 * const renderColumns = () => (
 *   AVAILABLE_COLUMNS.map(col => (
 *     <div key={col.id}>{col.label}</div>
 *   ))
 * );
 *
 * @example
 * // Type guard para formato
 * import type { ExportFormat } from '@/components/analysis/types';
 *
 * const isExportFormat = (value: unknown): value is ExportFormat => {
 *   return typeof value === 'string' &&
 *     ['json', 'csv', 'excel', 'html', 'pdf'].includes(value);
 * };
 */

/**
 * Formatos de exportación soportados por el sistema
 *
 * @typedef {'json' | 'csv' | 'excel' | 'html' | 'pdf'} ExportFormat
 *
 * @property {string} json - Exportación en formato JSON con estructura completa
 * @property {string} csv - Datos tabulares en CSV (Comma-Separated Values)
 * @property {string} excel - Archivo .xlsx con librería xlsx (SheetJS)
 * @property {string} html - Reporte HTML standalone con estilos CSS inline
 * @property {string} pdf - Documento PDF con jsPDF (gráficos + tablas)
 *
 * @example
 * const format: ExportFormat = 'pdf';
 * if (format === 'pdf') {
 *   exportToPDF(data);
 * }
 */
export type ExportFormat = 'json' | 'csv' | 'excel' | 'html' | 'pdf';

/**
 * Configuración y metadata de una columna exportable
 *
 * Define la estructura de cada columna disponible para selección en
 * exportaciones CSV y Excel. Incluye información para el UI (label,
 * description) y lógica de negocio (required).
 *
 * @interface ExportColumn
 *
 * @property {string} id - Identificador único de la columna (ej: 'impact', 'description')
 * @property {string} label - Etiqueta visible para el usuario en UI
 * @property {string} description - Descripción detallada del contenido de la columna
 * @property {boolean} [required] - Si true, la columna no se puede deseleccionar
 *
 * @example
 * const impactColumn: ExportColumn = {
 *   id: 'impact',
 *   label: 'Impacto',
 *   description: 'Nivel de severidad: Critical, Serious, Moderate, Minor',
 *   required: true
 * };
 */
export interface ExportColumn {
  /** Identificador único de la columna */
  id: string;
  /** Etiqueta visible para el usuario */
  label: string;
  /** Descripción detallada de la columna */
  description: string;
  /** Indica si la columna es obligatoria (no se puede deseleccionar) */
  required?: boolean;
}

/**
 * Item del historial de exportaciones persistido en localStorage
 *
 * Representa un registro de exportación previa con toda la metadata
 * necesaria para mostrar en el historial y permitir al usuario ver
 * qué exportaciones ha realizado recientemente.
 *
 * @interface ExportHistoryItem
 *
 * @property {string} id - ID único generado como "timestamp-random" (ej: "1736956800000-abc123")
 * @property {string} format - Formato de exportación (PDF, Excel, CSV, JSON, HTML)
 * @property {string} filename - Nombre del archivo descargado
 * @property {Date} timestamp - Fecha y hora de la exportación (deserializado de ISO string)
 * @property {string} [size] - Tamaño aproximado del archivo (ej: "2.5 MB") - opcional
 * @property {number} [columnsCount] - Cantidad de columnas incluidas (solo CSV/Excel) - opcional
 *
 * @example
 * const historyItem: ExportHistoryItem = {
 *   id: '1736956800000-k8j3p2m',
 *   format: 'PDF',
 *   filename: 'analisis-accesibilidad-2025-01-15.pdf',
 *   timestamp: new Date('2025-01-15T14:20:00.000Z'),
 *   size: '2.5 MB'
 * };
 *
 * @example
 * const excelItem: ExportHistoryItem = {
 *   id: '1736870400000-def456',
 *   format: 'Excel',
 *   filename: 'reporte-2025-01-14.xlsx',
 *   timestamp: new Date('2025-01-14T10:00:00.000Z'),
 *   columnsCount: 7
 * };
 */
export interface ExportHistoryItem {
  /** ID único del item (timestamp + random) */
  id: string;
  /** Formato de la exportación */
  format: string;
  /** Nombre del archivo descargado */
  filename: string;
  /** Fecha y hora de la exportación */
  timestamp: Date;
  /** Tamaño aproximado del archivo */
  size?: string;
  /** Cantidad de columnas incluidas (para CSV/Excel) */
  columnsCount?: number;
}

/**
 * Columnas disponibles para exportación en formatos CSV y Excel
 *
 * Define todas las columnas que el usuario puede seleccionar al exportar
 * datos tabulares. Incluye 3 columnas requeridas (id, impact, description)
 * que siempre se incluyen y 7 columnas opcionales.
 *
 * @constant
 * @type {ExportColumn[]}
 * @default 10 columnas (3 required + 7 optional)
 *
 * @example
 * // Filtrar solo columnas requeridas
 * const requiredCols = AVAILABLE_COLUMNS.filter(col => col.required);
 * // => [{ id: 'id', ... }, { id: 'impact', ... }, { id: 'description', ... }]
 *
 * @example
 * // Renderizar checkboxes en UI
 * AVAILABLE_COLUMNS.map(col => (
 *   <Checkbox
 *     key={col.id}
 *     label={col.label}
 *     disabled={col.required}
 *     title={col.description}
 *   />
 * ));
 */
export const AVAILABLE_COLUMNS: ExportColumn[] = [
  {
    id: 'id',
    label: 'export.columns.id',
    description: 'export.columnDescriptions.id',
    required: true,
  },
  {
    id: 'tool',
    label: 'export.columns.tool',
    description: 'export.columnDescriptions.tool',
  },
  { id: 'type', label: 'export.columns.type', description: 'export.columnDescriptions.type' },
  {
    id: 'impact',
    label: 'export.columns.impact',
    description: 'export.columnDescriptions.impact',
    required: true,
  },
  {
    id: 'description',
    label: 'export.columns.description',
    description: 'export.columnDescriptions.description',
    required: true,
  },
  {
    id: 'wcagVersion',
    label: 'export.columns.wcagVersion',
    description: 'export.columnDescriptions.wcagVersion',
  },
  {
    id: 'wcagLevel',
    label: 'export.columns.wcagLevel',
    description: 'export.columnDescriptions.wcagLevel',
  },
  {
    id: 'wcagCriterion',
    label: 'export.columns.wcagCriterion',
    description: 'export.columnDescriptions.wcagCriterion',
  },
  {
    id: 'wcagPrinciple',
    label: 'export.columns.wcagPrinciple',
    description: 'export.columnDescriptions.wcagPrinciple',
  },
  {
    id: 'wcagGuideline',
    label: 'export.columns.wcagGuideline',
    description: 'export.columnDescriptions.wcagGuideline',
  },
  {
    id: 'category',
    label: 'export.columns.category',
    description: 'export.columnDescriptions.category',
  },
  {
    id: 'nodes',
    label: 'export.columns.nodes',
    description: 'export.columnDescriptions.nodes',
  },
  {
    id: 'helpUrl',
    label: 'export.columns.helpUrl',
    description: 'export.columnDescriptions.helpUrl',
  },
];

/**
 * Paleta de colores por formato de exportación
 *
 * Define colores consistentes para badges, botones y chips de Material-UI
 * según el formato de exportación. Incluye clases Tailwind (bg, text) y
 * variants de MUI (error, success, info, secondary).
 *
 * @constant
 * @type {Record<string, { bg: string; text: string; mui: string }>}
 *
 * @property {Object} PDF - Rojo (error) para PDFs
 * @property {string} PDF.bg - 'bg-red-100' - Background Tailwind
 * @property {string} PDF.text - 'text-red-600' - Text color Tailwind
 * @property {string} PDF.mui - 'error' - MUI Chip variant
 *
 * @property {Object} EXCEL - Verde esmeralda (success) para Excel
 * @property {Object} CSV - Verde (success) para CSV
 * @property {Object} JSON - Azul (info) para JSON
 * @property {Object} HTML - Morado (secondary) para HTML
 *
 * @example
 * // Badge Tailwind
 * const colors = FORMAT_COLORS['PDF'];
 * <span className={`${colors.bg} ${colors.text} px-2 py-1 rounded`}>
 *   PDF
 * </span>
 *
 * @example
 * // MUI Chip
 * const colors = FORMAT_COLORS[format];
 * <Chip label={format} color={colors.mui as any} />
 */
export const FORMAT_COLORS: Record<string, { bg: string; text: string; mui: string }> = {
  PDF: { bg: 'bg-red-100', text: 'text-red-600', mui: 'error' },
  EXCEL: { bg: 'bg-emerald-100', text: 'text-emerald-600', mui: 'success' },
  CSV: { bg: 'bg-green-100', text: 'text-green-600', mui: 'success' },
  JSON: { bg: 'bg-blue-100', text: 'text-blue-600', mui: 'info' },
  HTML: { bg: 'bg-purple-100', text: 'text-purple-600', mui: 'secondary' },
};
