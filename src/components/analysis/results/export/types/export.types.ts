/**
 * @fileoverview Tipos e interfaces para el sistema de exportación de resultados
 *
 * @module export/types/export.types
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2025-11-11
 */

/**
 * Formatos de exportación disponibles
 */
export type ExportFormat = 'json' | 'csv' | 'excel' | 'html' | 'pdf';

/**
 * Configuración de una columna exportable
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
 * Item del historial de exportaciones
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
 * Columnas disponibles para exportación CSV/Excel
 */
export const AVAILABLE_COLUMNS: ExportColumn[] = [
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
 * Colores por formato de exportación (para badges y botones)
 */
export const FORMAT_COLORS: Record<string, { bg: string; text: string; mui: string }> = {
  PDF: { bg: 'bg-red-100', text: 'text-red-600', mui: 'error' },
  EXCEL: { bg: 'bg-emerald-100', text: 'text-emerald-600', mui: 'success' },
  CSV: { bg: 'bg-green-100', text: 'text-green-600', mui: 'success' },
  JSON: { bg: 'bg-blue-100', text: 'text-blue-600', mui: 'info' },
  HTML: { bg: 'bg-purple-100', text: 'text-purple-600', mui: 'secondary' },
};
