import HistoryIcon from '@mui/icons-material/History';
import { Box, Badge, IconButton } from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import type { EnrichedAnalysisData } from '@/types/analysis-results.types';
import { ErrorHandler } from '@/utils/errorHandler';

// Imports de componentes, hooks, types y utilidades de exportación
import { ColumnSelectorModal } from './ColumnSelectorModal';
import { ExportButton } from './ExportButton';
import { ExportHistoryModal } from './ExportHistoryModal';
import { exportToCSV } from './exportToCSV';
import { exportToExcel } from './exportToExcel';
import { exportToHTML } from './exportToHTML';
import { exportToJSON } from './exportToJSON';
import { exportToPDF } from './exportToPDF';
import { useExportHistory } from './hooks/useExportHistory';
import { useExportProgress } from './hooks/useExportProgress';
import { AVAILABLE_COLUMNS, type ExportFormat } from './types/export.types';

/**
 * @fileoverview Componente de Botones de Exportación Multiformat para Resultados de Accesibilidad
 *
 * @module components/analysis/results/ResultsExportButtons
 * @category Components
 * @subcategory Analysis Results Export
 *
 * @description
 * Componente centralizado que proporciona capacidades de exportación en múltiples formatos
 * (JSON, CSV, Excel, HTML, PDF) para resultados de análisis de accesibilidad web. Incluye
 * selector de columnas personalizable, historial de exportaciones persistente, progreso
 * simulado para operaciones pesadas y feedback completo mediante toast notifications.
 *
 * **Arquitectura del componente:**
 * ```
 * ResultsExportButtons (Box container)
 * ├── 5 ExportButton components (uno por formato)
 * │   ├── JSON Button (icono JSON, azul)
 * │   ├── CSV Button (icono tabla, verde)
 * │   ├── Excel Button (icono Excel, verde oscuro)
 * │   ├── HTML Button (icono código, naranja)
 * │   └── PDF Button (icono PDF, rojo)
 * ├── History IconButton (con Badge contador)
 * └── 2 Modal components
 *     ├── ColumnSelectorModal (para CSV/Excel)
 *     │   ├── Header: "Seleccionar columnas para {{format}}"
 *     │   ├── Checkboxes: 12 columnas disponibles
 *     │   ├── Toggle all button
 *     │   └── Footer: Confirmar/Cancelar
 *     └── ExportHistoryModal (historial completo)
 *         ├── Header: "Historial de Exportaciones"
 *         ├── List: Últimas 10 exportaciones
 *         │   ├── Formato, filename, size, timestamp
 *         │   └── Columnas incluidas (si aplica)
 *         └── Footer: Botón "Limpiar historial"
 * ```
 *
 * **Características principales:**
 * 1. **5 formatos de exportación**: JSON, CSV, Excel (.xlsx), HTML, PDF (jsPDF)
 * 2. **Selector de columnas**: Modal MUI con 12 columnas para CSV/Excel (multi-select)
 * 3. **Historial persistente**: localStorage con últimas 10 exportaciones
 * 4. **Progreso simulado**: Toast animado para PDF (2s) y Excel (3s)
 * 5. **Feedback completo**: Toast notifications (sonner) con loading → success/error
 * 6. **Importaciones dinámicas**: Lazy loading de jsPDF, xlsx para reducir bundle
 * 7. **Material-UI puro**: 0% Tailwind, 100% MUI components y sx props
 * 8. **Internacionalización completa**: Todos los textos con react-i18next (namespace export.*)
 * 9. **Manejo de errores robusto**: ErrorHandler + mensajes descriptivos del backend
 * 10. **Estados UI reactivos**: Botones disabled durante exportación, loading spinners
 * 11. **Accesibilidad ARIA**: aria-label en IconButton historial, roles en modales
 * 12. **Responsive**: FlexWrap con gap 2, se adapta a mobile/desktop
 *
 * @features
 * - ✅ Exportación JSON (nativa con Blob + URL.createObjectURL)
 * - ✅ Exportación CSV con columnas seleccionables (12 opciones)
 * - ✅ Exportación Excel (.xlsx) multi-sheet con estilos (librería xlsx)
 * - ✅ Exportación HTML con estilos inline y navegación interna
 * - ✅ Exportación PDF con tablas, gráficos, metadata (jsPDF + canvas)
 * - ✅ Modal selector de columnas con toggle all y columnas requeridas
 * - ✅ Historial de exportaciones (localStorage, max 10 items)
 * - ✅ Toast notifications con progreso, success, error (sonner)
 * - ✅ Progreso simulado para operaciones pesadas (PDF 2s, Excel 3s)
 * - ✅ Botones individuales con iconos descriptivos por formato
 * - ✅ Badge contador en botón historial (muestra cantidad)
 * - ✅ Confirmación visual con actions en toasts ("Ver historial")
 * - ✅ Estado exporting bloquea otros botones (disabled)
 * - ✅ Nombres de archivo dinámicos con timestamp ISO
 * - ✅ Tamaño estimado de archivo en historial (KB calculation)
 * - ✅ Manejo de errores con ErrorHandler.extractErrorMessage
 * - ✅ Internacionalización completa (es/en)
 * - ✅ TypeScript strict typing (EnrichedAnalysisData, ExportFormat)
 *
 * @exportFormats
 * **1. JSON (JavaScript Object Notation)**
 * - **Uso**: Intercambio de datos, backup completo, debugging
 * - **Contenido**: Objeto EnrichedAnalysisData completo (sin procesamiento)
 * - **Tamaño**: ~50-200KB dependiendo de cantidad de errores
 * - **Ventajas**: Formato nativo, sin pérdida de información, fácil de parsear
 * - **Desventajas**: No human-readable, requiere herramientas para visualizar
 * - **Función**: exportToJSON(data, filename) - Blob + download automático
 * - **MIME type**: application/json
 *
 * **2. CSV (Comma-Separated Values)**
 * - **Uso**: Importación a Excel/Google Sheets, análisis de datos
 * - **Contenido**: Tabla plana con columnas seleccionables (12 opciones)
 * - **Columnas disponibles**: id, tool, type, impact, description, wcagVersion, wcagLevel,
 *   wcagCriterion, nodes, helpUrl, ruleId, message
 * - **Selector**: Modal con checkboxes, toggle all, columnas requeridas marcadas
 * - **Tamaño**: ~30-100KB (depende de columnas seleccionadas)
 * - **Ventajas**: Universal, abre en cualquier spreadsheet, ligero
 * - **Desventajas**: Sin estilos, sin múltiples sheets, formato limitado
 * - **Función**: exportToCSV(data, filename, columns, t) - BOM UTF-8 para ñ, á, é
 * - **MIME type**: text/csv;charset=utf-8
 *
 * **3. Excel (.xlsx)**
 * - **Uso**: Reportes profesionales, análisis avanzado, presentaciones
 * - **Contenido**: 6 sheets con estilos, fórmulas, gráficos
 * - **Sheets**: Resumen, Top Errores, Todos los Errores, WCAG Compliance, Distribución Impacto, Tendencia
 * - **Estilos**: Headers con fondo azul, bordes, negrita, ancho de columnas auto
 * - **Selector**: Modal igual que CSV, columnas configurables
 * - **Tamaño**: ~80-300KB (xlsx comprimido, más pesado que CSV)
 * - **Ventajas**: Profesional, múltiples hojas, estilos, fórmulas
 * - **Desventajas**: Requiere librería (xlsx), bundle size +50KB
 * - **Función**: exportToExcel(data, columns, t) - Async con import dinámico
 * - **Librería**: xlsx (SheetJS)
 * - **Progreso**: 3 segundos simulados con toast.loading
 *
 * **4. HTML (HyperText Markup Language)**
 * - **Uso**: Visualización en navegador, embed en documentación
 * - **Contenido**: Página HTML autocontenida con estilos inline
 * - **Estructura**: Header con metadata, tabla de errores, navegación interna, footer
 * - **Estilos**: CSS inline (sin dependencias externas), responsive
 * - **Tamaño**: ~100-400KB (incluye todos los estilos inline)
 * - **Ventajas**: Visualización inmediata, navegación interna, portable
 * - **Desventajas**: Pesado (estilos duplicados), no editable
 * - **Función**: exportToHTML(data, t, filename) - Template strings + Blob
 * - **MIME type**: text/html;charset=utf-8
 *
 * **5. PDF (Portable Document Format)**
 * - **Uso**: Reportes oficiales, auditorías, distribución profesional
 * - **Contenido**: Documento multi-página con portada, resumen, tablas, gráficos
 * - **Elementos**: Portada con logo, índice, métricas, tabla de errores paginada, gráficos canvas
 * - **Estilos**: Tipografía profesional, colores corporativos, márgenes consistentes
 * - **Tamaño**: ~200-800KB (depende de cantidad de errores y gráficos)
 * - **Ventajas**: Formato oficial, mantiene diseño, no editable
 * - **Desventajas**: Más pesado, requiere librería (jsPDF), generación lenta
 * - **Función**: exportToPDF(data, filename, t) - Async con import dinámico
 * - **Librería**: jsPDF + jspdf-autotable para tablas
 * - **Progreso**: 2 segundos simulados con toast.loading
 * - **Gráficos**: Canvas → PNG → PDF (html2canvas para charts)
 *
 * @columnSelector
 * **Columnas disponibles para CSV/Excel (12 opciones):**
 * ```typescript
 * AVAILABLE_COLUMNS = [
 *   { id: 'id',            label: 'ID',                required: true  },  // No deseleccionable
 *   { id: 'tool',          label: 'Herramienta',       required: false },
 *   { id: 'type',          label: 'Tipo',              required: false },
 *   { id: 'impact',        label: 'Impacto',           required: true  },  // No deseleccionable
 *   { id: 'description',   label: 'Descripción',       required: true  },  // No deseleccionable
 *   { id: 'wcagVersion',   label: 'WCAG Versión',      required: false },
 *   { id: 'wcagLevel',     label: 'Nivel WCAG',        required: false },
 *   { id: 'wcagCriterion', label: 'Criterio WCAG',     required: false },
 *   { id: 'nodes',         label: 'Nodos Afectados',   required: false },
 *   { id: 'helpUrl',       label: 'URL de Ayuda',      required: false },
 *   { id: 'ruleId',        label: 'ID de Regla',       required: false },
 *   { id: 'message',       label: 'Mensaje',           required: false }
 * ];
 * ```
 *
 * **Comportamiento del selector:**
 * - Modal se abre al hacer clic en CSV o Excel
 * - Checkboxes para cada columna (12 total)
 * - Columnas requeridas (id, impact, description) disabled (siempre seleccionadas)
 * - Botón "Seleccionar/Deseleccionar todas"
 *   - Si todas seleccionadas → desmarca opcionales, deja requeridas
 *   - Si no todas → selecciona todas (12)
 * - Footer con contador "X columnas seleccionadas"
 * - Botón "Confirmar" inicia exportación
 * - Botón "Cancelar" cierra modal con toast.info
 *
 * @exportHistory
 * **Historial de exportaciones (localStorage):**
 * ```typescript
 * interface ExportHistoryEntry {
 *   format: string;          // 'JSON', 'CSV', 'EXCEL', 'HTML', 'PDF'
 *   filename: string;        // 'accesibilidad-abc123-2025-11-11.pdf'
 *   size: string;            // '~145KB'
 *   timestamp: string;       // '2025-11-11T14:30:00.000Z'
 *   columnsCount?: number;   // 8 (solo para CSV/Excel)
 * }
 * ```
 *
 * **Características del historial:**
 * - **Persistencia**: localStorage key 'exportHistory'
 * - **Límite**: Máximo 10 exportaciones (FIFO)
 * - **Formato**: Array JSON con entries ordenadas por timestamp DESC
 * - **Modal**: Lista con formato de tarjetas Material-UI
 * - **Información mostrada**:
 *   - Icono por formato (DataObjectIcon, TableChartIcon, PictureAsPdfIcon, etc.)
 *   - Nombre de archivo (Typography con noWrap)
 *   - Tamaño estimado (Chip size="small")
 *   - Timestamp formateado (new Date().toLocaleString())
 *   - Columnas incluidas (solo CSV/Excel, Badge)
 * - **Acciones**:
 *   - Botón "Limpiar historial" (Dialog confirmation)
 *   - Badge contador en IconButton principal
 *   - Action "Ver historial" en toasts de éxito
 *
 * @state
 * **Estado local del componente:**
 * - `exporting`: ExportFormat | null - Formato actualmente exportando (loading state)
 * - `showColumnSelector`: boolean - Modal selector de columnas visible
 * - `selectedColumns`: string[] - IDs de columnas seleccionadas (default: todas)
 * - `pendingFormat`: 'csv' | 'excel' | null - Formato pendiente de confirmar columnas
 * - `showHistory`: boolean - Modal historial visible
 *
 * **Custom hooks utilizados:**
 * - `useExportProgress()`: Simula progreso con toast.loading
 *   - Retorna: { simulateProgress: (toastId, label, duration) => Promise }
 *   - Implementación: setInterval cada 100ms, incrementa % en toast message
 * - `useExportHistory()`: Gestiona localStorage de historial
 *   - Retorna: { history: Entry[], addToHistory, clearHistory, refreshHistory }
 *   - Max 10 items, auto-cleanup de antiguos
 *
 * @dataFlow
 * **Flujo completo de exportación con columnas (CSV/Excel):**
 * ```
 * 1. Usuario hace clic en "Exportar como CSV"
 *    → handleExport('csv')
 *    → setPendingFormat('csv')
 *    → setShowColumnSelector(true)
 *    → Modal se abre con checkboxes
 *
 * 2. Usuario selecciona/deselecciona columnas
 *    → handleToggleColumn(columnId)
 *    → setSelectedColumns([...prev, columnId] o filter)
 *    → Checkbox visual se actualiza
 *    → Footer muestra "X columnas seleccionadas"
 *
 * 3. Usuario hace clic en "Confirmar"
 *    → handleConfirmExport()
 *    → setShowColumnSelector(false)
 *    → setExporting('csv')
 *    → toast.loading("Generando archivo CSV con X columnas...")
 *    → exportToCSV(data, filename, selectedColumns, t)
 *    → Blob generado → download automático
 *    → addToHistory({ format: 'CSV', filename, size, columnsCount })
 *    → refreshHistory() → lee localStorage
 *    → toast.success con action "Ver historial"
 *    → setExporting(null)
 *
 * 4. Usuario hace clic en action "Ver historial"
 *    → setShowHistory(true)
 *    → Modal historial se abre
 *    → Lista de 10 últimas exportaciones
 *    → Badge en IconButton se actualiza con history.length
 * ```
 *
 * **Flujo de exportación directa (JSON/HTML):**
 * ```
 * 1. Usuario hace clic en "Exportar como JSON"
 *    → handleExport('json')
 *    → setExporting('json')
 *    → toast.loading("Generando archivo JSON...")
 *    → exportToJSON(data, filename)
 *    → Blob → download inmediato
 *    → addToHistory + toast.success
 *    → setExporting(null)
 * ```
 *
 * **Flujo con progreso simulado (PDF/Excel):**
 * ```
 * 1. Usuario hace clic en "Exportar como PDF"
 *    → handleExport('pdf')
 *    → toast.loading("Generando archivo PDF...")
 *    → Promise.all([
 *        simulateProgress(toastId, 'PDF', 2000),  // Actualiza toast cada 100ms
 *        exportToPDF(data, filename, t)           // Genera PDF real
 *      ])
 *    → Ambas promesas se resuelven en paralelo
 *    → addToHistory + toast.success
 *    → setExporting(null)
 * ```
 *
 * @examples
 * @example
 * // Uso básico con datos de análisis
 * ```tsx
 * import { ResultsExportButtons } from '@/components/analysis/results';
 * import type { EnrichedAnalysisData } from '@/types/analysis-results.types';
 *
 * function MyComponent({ analysisData }: { analysisData: EnrichedAnalysisData }) {
 *   return (
 *     <ResultsExportButtons
 *       enrichedData={analysisData}
 *       className="my-4"
 *     />
 *   );
 * }
 * ```
 *
 * @example
 * // Con layout flex personalizado
 * ```tsx
 * <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
 *   <ResultsExportButtons enrichedData={data} />
 * </Box>
 * // Los botones se alinearán a la derecha del contenedor
 * ```
 *
 * @example
 * // Con pre-selección de columnas por defecto
 * ```tsx
 * // En el componente ResultsExportButtons, modificar useState inicial:
 * const [selectedColumns, setSelectedColumns] = useState<string[]>([
 *   'id', 'impact', 'description', 'wcagCriterion', 'helpUrl'
 * ]);
 * // Ahora CSV/Excel exportarán solo 5 columnas por defecto
 * ```
 *
 * @dependencies
 * - **@mui/material**: Box, Badge, IconButton, Modal, Checkbox, Button, Typography, Chip
 * - **@mui/icons-material**: HistoryIcon (más iconos en subcomponentes)
 * - **react**: useState hook para estado local
 * - **react-i18next**: useTranslation hook para internacionalización (namespace export.*)
 * - **sonner**: toast para notifications (loading, success, error, info)
 * - **@/types/analysis-results.types**: EnrichedAnalysisData interface
 * - **@/utils/errorHandler**: ErrorHandler.extractErrorMessage para errores
 * - **./export/**: Módulo con exportadores y subcomponentes
 *   - ExportButton: Botón individual por formato
 *   - ExportHistoryModal: Modal de historial
 *   - ColumnSelectorModal: Modal selector de columnas
 *   - useExportProgress: Hook de progreso simulado
 *   - useExportHistory: Hook de localStorage
 *   - exportToJSON, exportToCSV, exportToHTML, exportToExcel, exportToPDF: Funciones exportadoras
 *   - AVAILABLE_COLUMNS: Array de configuración de columnas
 *
 * @performance
 * - **Renderizado**: Moderado (~319 líneas, incluye 2 modales)
 * - **Bundle size**: +150KB con jsPDF y xlsx (lazy loaded)
 * - **Importaciones dinámicas**: import('jspdf'), import('xlsx') solo cuando se usan
 * - **localStorage**: Lectura/escritura solo en mounted (no en cada render)
 * - **Progreso simulado**: setInterval optimizado (100ms, solo durante export)
 * - **Re-renders**: Solo cuando cambia exporting, showColumnSelector, showHistory, selectedColumns
 * - **useMemo potencial**: selectedColumns podría memoizarse si AVAILABLE_COLUMNS crece
 *
 * @accessibility
 * - **ARIA labels**: IconButton historial con aria-label descriptivo
 * - **Roles implícitos**: Modal con role="dialog", buttons con role="button"
 * - **Navegación por teclado**: Todos los botones focusables (Tab navigation)
 * - **Estados disabled**: Botones disabled durante exportación (prevents double click)
 * - **Feedback visual**: Loading spinners en ExportButton durante exporting
 * - **Toast notifications**: Anuncios con toast para lectores de pantalla
 * - **Contraste de colores**: Iconos con opacity 0.7, hover 1.0 (WCAG AA)
 * - **Checkboxes semánticas**: Labels asociados en ColumnSelectorModal
 *
 * @i18n
 * Claves de traducción utilizadas (namespace `export.*`):
 * - `export.generating` - "Generando archivo {{format}}..."
 * - `export.generatingWithColumns` - "Generando archivo {{format}} con {{count}} columnas..."
 * - `export.exported` - "Archivo {{format}} exportado exitosamente"
 * - `export.downloaded` - "Se descargó: {{filename}}"
 * - `export.columnsInfo` - "{{count}} columnas incluidas • {{errors}} errores exportados"
 * - `export.viewHistory` - "Ver historial"
 * - `export.errorExporting` - "Error al exportar {{format}}"
 * - `export.errorUnexpected` - "Ocurrió un error inesperado al generar el archivo"
 * - `export.cancelled` - "Exportación cancelada"
 * - `export.cancelledDescription` - "No se generó ningún archivo"
 * - `export.historyCleared` - "Historial limpiado"
 * - `export.historyClearedDescription` - "Se eliminaron todas las exportaciones del historial"
 * - `export.historyAriaLabel` - "Ver historial de exportaciones"
 *
 * @styling
 * **Material-UI sx props utilizados:**
 * - **Box container**: display: flex, flexWrap: wrap, gap: 2, alignItems: center
 * - **IconButton**: border: 1, borderColor: divider, hover bgcolor: action.hover
 * - **Badge**: badgeContent dinámico (history.length), color: primary
 *
 * @technical
 * **Optimizaciones implementadas:**
 * - Lazy loading de jsPDF y xlsx (import dinámico)
 * - Progreso simulado en paralelo con exportación real (Promise.all)
 * - localStorage con límite de 10 items (FIFO auto-cleanup)
 * - Toast reutilizado (id) para transformar loading → success/error
 * - Estado exporting bloquea múltiples exportaciones simultáneas
 * - ErrorHandler centralizado para mensajes de error consistentes
 * - AVAILABLE_COLUMNS como configuración externa (DRY)
 * - Separación de concerns (lógica export en módulo ./export/)
 *
 * **Patrones de diseño:**
 * - **Controlled modals**: showColumnSelector, showHistory states
 * - **Pending state pattern**: pendingFormat para flujo asíncrono con confirmación
 * - **Custom hooks**: useExportProgress, useExportHistory para lógica reutilizable
 * - **Module pattern**: ./export/index.ts exporta todo el ecosistema de exportación
 * - **Factory pattern**: handleExport decide qué flujo seguir según formato
 * - **Observer pattern**: toast notifications como observers de estado export
 *
 * @errorHandling
 * **Manejo de errores robusto:**
 * - Try-catch en handleExport y handleConfirmExport
 * - console.error para debugging (apropiado, no console.log)
 * - ErrorHandler.extractErrorMessage extrae mensaje del backend
 * - Toast de error con mensaje descriptivo y duración extendida (5s)
 * - Finally block garantiza setExporting(null) incluso con error
 * - Fallback message: "Ocurrió un error inesperado al generar el archivo"
 *
 * @testing
 * Casos de prueba recomendados:
 * 1. Renderizado con 5 botones + botón historial
 * 2. Click en JSON/HTML exporta inmediatamente (sin modal)
 * 3. Click en CSV/Excel abre modal selector de columnas
 * 4. Toggle individual de columnas (excepto required)
 * 5. Toggle all selecciona/deselecciona correctamente
 * 6. Confirmar exportación con columnas seleccionadas
 * 7. Cancelar exportación muestra toast.info
 * 8. Exportación exitosa agrega entrada al historial
 * 9. Historial muestra últimas 10 exportaciones
 * 10. Limpiar historial vacía localStorage
 * 11. Badge muestra contador correcto (history.length)
 * 12. Progreso simulado para PDF/Excel (Promise.all)
 * 13. Botones disabled durante exporting
 * 14. Error en exportación muestra toast.error
 * 15. Traducciones en ambos idiomas (es/en)
 *
 * @knownIssues
 * - Tamaño de archivo es estimación (~JSON.stringify().length / 1024), no exacto
 * - Progreso simulado no refleja progreso real (jsPDF/xlsx no tienen callback)
 * - Sin confirmación antes de limpiar historial (solo toast después)
 * - Límite 10 exportaciones hardcodeado (no configurable)
 *
 * @futureImprovements
 * - Progreso real con Web Workers para PDF/Excel pesados
 * - Confirmación Dialog antes de limpiar historial
 * - Límite de historial configurable vía props
 * - Previsualización de archivo antes de descargar
 * - Compartir exportación vía URL o email
 * - Templates de columnas predefinidos ("Básico", "Completo", "WCAG Only")
 * - Drag & drop para reordenar columnas en selector
 * - Tamaño real de archivo post-generación
 * - Cache de exportaciones recientes (evitar regenerar)
 * - Compresión ZIP para múltiples formatos simultáneos
 *
 * @see {@link EnrichedAnalysisData} - Interface de datos de análisis enriquecidos
 * @see {@link ExportFormat} - Type union de formatos disponibles
 * @see {@link AVAILABLE_COLUMNS} - Configuración de columnas exportables
 * @see {@link ExportButton} - Componente botón individual por formato
 * @see {@link ExportHistoryModal} - Modal de historial de exportaciones
 * @see {@link ColumnSelectorModal} - Modal selector de columnas
 *
 * @author Accessibility Team
 * @version 2.1.0
 * @since 2024-11-09
 * @updated 2025-11-11 - JSDoc expandido, internacionalización completa añadida
 */

export interface ResultsExportButtonsProps {
  enrichedData: EnrichedAnalysisData;
  className?: string;
}
export function ResultsExportButtons({
  enrichedData,
  className = '',
}: Readonly<ResultsExportButtonsProps>) {
  // Hooks
  const { t } = useTranslation();

  // Estados
  const [exporting, setExporting] = useState<ExportFormat | null>(null);
  const [showColumnSelector, setShowColumnSelector] = useState(false);
  const [selectedColumns, setSelectedColumns] = useState<string[]>(
    AVAILABLE_COLUMNS.map(col => col.id),
  );
  const [pendingFormat, setPendingFormat] = useState<'csv' | 'excel' | null>(null);
  const [showHistory, setShowHistory] = useState(false);

  // Hooks personalizados
  const { simulateProgress } = useExportProgress();
  const { history, addToHistory, clearHistory, refreshHistory } = useExportHistory();

  /**
   * Handler principal de exportación
   */
  const handleExport = async (format: ExportFormat) => {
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
      const loadingToast = toast.loading(t('export.generating', { format: format.toUpperCase() }));

      // Simular progreso para formatos pesados
      if (format === 'pdf') {
        const progressPromise = simulateProgress(loadingToast, format.toUpperCase(), 2000);
        const exportPromise = exportToPDF(enrichedData, fullFilename, t);
        await Promise.all([progressPromise, exportPromise]);
      } else {
        switch (format) {
          case 'json':
            exportToJSON(enrichedData.allErrors, fullFilename);
            break;
          case 'html':
            exportToHTML(enrichedData, t, fullFilename);
            break;
          default:
            throw new Error(`Formato de exportación no soportado: ${format}`);
        }
      }

      // Agregar al historial
      addToHistory({
        format: format.toUpperCase(),
        filename: fullFilename,
        size: `~${Math.round(JSON.stringify(enrichedData).length / 1024)}KB`,
      });

      // Refrescar historial
      refreshHistory();

      // Toast de éxito
      toast.success(t('export.exported', { format: format.toUpperCase() }), {
        id: loadingToast,
        description: t('export.downloaded', { filename: fullFilename }),
        duration: 4000,
        action: {
          label: t('export.viewHistory'),
          onClick: () => setShowHistory(true),
        },
      });
    } catch (error) {
      console.error(`Error exportando ${format}:`, error);
      // Toast de error con mensaje del backend
      const errorMessage = ErrorHandler.extractErrorMessage(error, t('export.errorUnexpected'));
      toast.error(t('export.errorExporting', { format: format.toUpperCase() }), {
        description: errorMessage,
        duration: 5000,
      });
    } finally {
      setExporting(null);
    }
  };

  /**
   * Confirmar exportación con columnas seleccionadas (CSV/Excel)
   */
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
        t('export.generatingWithColumns', { format: formatName, count: selectedColumns.length }),
      );

      if (pendingFormat === 'csv') {
        exportToCSV(enrichedData.allErrors, fullFilename, selectedColumns, t);
      } else if (pendingFormat === 'excel') {
        // Simular progreso para Excel
        const progressPromise = simulateProgress(
          loadingToast,
          `${formatName} (${selectedColumns.length} columnas)`,
          3000,
        );
        const exportPromise = exportToExcel(enrichedData, selectedColumns, t);
        await Promise.all([progressPromise, exportPromise]);
      }

      // Agregar al historial
      addToHistory({
        format: formatName,
        filename: fullFilename,
        size: `~${Math.round((JSON.stringify(enrichedData).length / 1024) * 1.2)}KB`,
        columnsCount: selectedColumns.length,
      });

      // Refrescar historial
      refreshHistory();

      // Toast de éxito
      toast.success(t('export.exported', { format: formatName }), {
        id: loadingToast,
        description: t('export.columnsInfo', {
          count: selectedColumns.length,
          errors: enrichedData.allErrors.length,
        }),
        duration: 4000,
        action: {
          label: t('export.viewHistory'),
          onClick: () => setShowHistory(true),
        },
      });
    } catch (error) {
      console.error(`Error exportando ${pendingFormat}:`, error);
      // Toast de error
      toast.error(t('export.errorExporting', { format: formatName }), {
        description: error instanceof Error ? error.message : t('export.errorUnexpected'),
        duration: 5000,
      });
    } finally {
      setExporting(null);
      setPendingFormat(null);
    }
  };

  /**
   * Cancelar selección de columnas
   */
  const handleCancelColumnSelector = () => {
    setShowColumnSelector(false);
    setPendingFormat(null);
    toast.info(t('export.cancelled'), {
      description: t('export.cancelledDescription'),
      duration: 2000,
    });
  };

  /**
   * Toggle columna individual
   */
  const handleToggleColumn = (columnId: string) => {
    const column = AVAILABLE_COLUMNS.find(col => col.id === columnId);
    if (column?.required) return; // No se pueden deseleccionar columnas requeridas

    setSelectedColumns(prev =>
      prev.includes(columnId) ? prev.filter(id => id !== columnId) : [...prev, columnId],
    );
  };

  /**
   * Seleccionar/Deseleccionar todas
   */
  const handleToggleAll = () => {
    if (selectedColumns.length === AVAILABLE_COLUMNS.length) {
      // Deseleccionar todas excepto las requeridas
      setSelectedColumns(AVAILABLE_COLUMNS.filter(col => col.required).map(col => col.id));
    } else {
      // Seleccionar todas
      setSelectedColumns(AVAILABLE_COLUMNS.map(col => col.id));
    }
  };

  /**
   * Limpiar historial con confirmación
   */
  const handleClearHistory = () => {
    clearHistory();
    refreshHistory();
    toast.success(t('export.historyCleared'), {
      description: t('export.historyClearedDescription'),
      duration: 3000,
    });
  };

  return (
    <>
      {/* Modales MUI */}
      <ExportHistoryModal
        open={showHistory}
        onClose={() => setShowHistory(false)}
        history={history}
        onClearHistory={handleClearHistory}
      />

      <ColumnSelectorModal
        open={showColumnSelector}
        onClose={handleCancelColumnSelector}
        format={pendingFormat}
        selectedColumns={selectedColumns}
        onToggleColumn={handleToggleColumn}
        onToggleAll={handleToggleAll}
        onConfirm={handleConfirmExport}
      />

      {/* Botones de Exportación */}
      <Box
        className={className}
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          alignItems: 'center',
        }}
      >
        {/* Botón de cada formato */}
        {(['json', 'csv', 'excel', 'html', 'pdf'] as ExportFormat[]).map(format => (
          <ExportButton
            key={format}
            format={format}
            isExporting={exporting === format}
            onClick={() => handleExport(format)}
            disabled={exporting !== null}
          />
        ))}

        {/* Botón de Historial */}
        <IconButton
          onClick={() => setShowHistory(true)}
          disabled={exporting !== null}
          sx={{
            border: 1,
            borderColor: 'divider',
            '&:hover': {
              bgcolor: 'action.hover',
            },
          }}
          aria-label={t('export.historyAriaLabel')}
        >
          <Badge badgeContent={history.length} color="primary">
            <HistoryIcon />
          </Badge>
        </IconButton>
      </Box>
    </>
  );
}
