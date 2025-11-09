/**
 * @fileoverview Componente ExportButtons para exportación multi-formato de reportes de accesibilidad
 * @module components/ExportButtons
 * @description
 * Componente avanzado y altamente configurable para exportar datos de análisis de
 * accesibilidad web en múltiples formatos (JSON, Excel, HTML, PDF). Incluye selector
 * de columnas personalizable, notificaciones integradas, manejo robusto de errores,
 * y soporte completo de internacionalización. Optimizado con React.memo y hooks
 * memoizados para máximo rendimiento en listas grandes de datos.
 *
 * @version 2.0.0
 * @since 1.0.0
 *
 * @author Fredy Geovanny Camacho León
 * @copyright © 2025 AccessibilityApp Team
 * @license MIT - Uso educativo y académico
 *
 * @features
 * **Múltiples Formatos de Exportación:**
 * - JSON: Estructura completa con metadatos
 * - Excel: Workbook con encabezados y pie de página
 * - HTML: Reporte estilizado con CSS embebido
 * - PDF: Documento profesional con jsPDF
 *
 * **Selector de Columnas Flexible:**
 * - Checkboxes para selección individual
 * - Ocultable mediante prop hideColumnSelector
 * - Columnas por defecto configurables
 * - Traducciones automáticas de nombres
 *
 * **Sistema de Notificaciones:**
 * - Snackbar integrado (MUI)
 * - Hook useNotify para notificaciones globales
 * - Mensajes de éxito/error traducidos
 * - Callbacks onExportSuccess/onExportError
 *
 * **Optimización de Rendimiento:**
 * - React.memo para prevenir re-renders
 * - useCallback en todos los handlers
 * - useMemo para datos computados pesados
 * - Lazy evaluation de exports
 *
 * **Accesibilidad WCAG AA:**
 * - aria-label en todos los botones
 * - Tooltips descriptivos
 * - Estados disabled claros
 * - Keyboard navigation completo
 *
 * **Internacionalización:**
 * - react-i18next integration
 * - Soporte ES/EN completo
 * - Traducciones en metadatos de exportación
 * - Fallbacks robustos
 *
 * @architecture
 * ```
 * ExportButtons (memo)
 * ├── Estado Local
 * │   ├── selectedColumns (useState)
 * │   └── snackbar (useState)
 * ├── Datos Computados (useMemo)
 * │   ├── exportMetadata (timestamp, filePrefix, resultsToExport, hasData)
 * │   ├── footerText (traducido)
 * │   └── computedFilteredData (filtrado por columnas)
 * ├── Handlers (useCallback)
 * │   ├── exportToJSON → Blob + saveAs
 * │   ├── exportToExcel → ExcelJS Workbook
 * │   ├── exportToHTML → Template string + CSS
 * │   ├── exportToPDF → jsPDF document
 * │   ├── handleSnackbar → Notificaciones
 * │   └── handleColumnChange → Toggle columnas
 * └── UI Memoizado (useMemo)
 *     ├── renderColumnSelector → FormGroup con Checkboxes
 *     └── renderExportButtons → Stack de Buttons
 * ```
 *
 * @usage
 * **Uso básico con datos:**
 * ```tsx
 * import { ExportButtons } from '@/components/ExportButtons';
 *
 * function ResultsPage() {
 *   const results = useAccessibilityResults();
 *
 *   return (
 *     <ExportButtons
 *       data={results}
 *       onExportSuccess={(format, filename) => {
 *         console.log(`Exported ${format}: ${filename}`);
 *       }}
 *     />
 *   );
 * }
 * ```
 *
 * **Con datos filtrados:**
 * ```tsx
 * <ExportButtons
 *   data={allResults}
 *   filteredData={filteredResults}
 *   defaultColumns={['ruleId', 'message', 'level']}
 * />
 * ```
 *
 * **Configuración avanzada:**
 * ```tsx
 * <ExportButtons
 *   data={results}
 *   filteredData={visibleResults}
 *   enabledFormats={['json', 'excel']}
 *   hideColumnSelector={false}
 *   orientation="column"
 *   size="large"
 *   variant="outlined"
 *   onExportSuccess={(format, filename) => {
 *     analytics.track('export_completed', { format, filename });
 *   }}
 *   onExportError={(format, error) => {
 *     errorReporting.log(error, { format });
 *   }}
 *   emptyStateComponent={
 *     <Typography>No hay datos para exportar</Typography>
 *   }
 * />
 * ```
 *
 * **Columnas personalizadas:**
 * ```tsx
 * <ExportButtons
 *   data={results}
 *   defaultColumns={['ruleId', 'message', 'wcagLevel']}
 *   hideColumnSelector={false} // Mostrar selector
 * />
 * ```
 *
 * @props ExportButtonsProps
 * **data** (required): Array de resultados completos de accesibilidad
 * **filteredData**: Array de resultados filtrados (tiene prioridad sobre data)
 * **defaultColumns**: Columnas seleccionadas por defecto (default: todas)
 * **hideColumnSelector**: Ocultar selector de columnas (default: false)
 * **enabledFormats**: Formatos habilitados para exportación (default: todos)
 * **onExportSuccess**: Callback ejecutado tras exportación exitosa
 * **onExportError**: Callback ejecutado en caso de error
 * **orientation**: Dirección del stack de botones (default: 'row')
 * **size**: Tamaño de los botones (default: 'medium')
 * **variant**: Variante de los botones (default: 'contained')
 * **emptyStateComponent**: Elemento a renderizar cuando no hay datos
 * **className**: Clase CSS personalizada para el stack
 *
 * @i18n Traducciones requeridas
 * **export.json** - Tooltip botón JSON
 * **export.excel** - Tooltip botón Excel
 * **export.pdf** - Tooltip botón PDF
 * **export.html** - Tooltip botón HTML
 * **export.success.{format}** - Mensajes de éxito por formato
 * **export.error.{format}** - Mensajes de error por formato
 * **export.success.title** - Título notificación éxito
 * **export.error.title** - Título notificación error
 * **export.reportTitle** - Título del reporte exportado
 * **export.generatedAt** - Etiqueta de fecha de generación
 * **export.footer.author** - Etiqueta de autor
 * **export.footer.license** - Etiqueta de licencia
 * **export.footer.licenseText** - Texto de licencia
 * **export.footer.copy** - Etiqueta de copyright
 * **export.columns.{columnKey}** - Nombres traducidos de columnas
 *
 * @dependencies
 * - @mui/material: UI components (Button, Alert, Snackbar, etc.)
 * - @mui/icons-material: FileDownloadIcon
 * - exceljs: Generación de archivos Excel (.xlsx)
 * - file-saver: Descarga de archivos en navegador
 * - jspdf: Generación de archivos PDF
 * - react-i18next: Internacionalización
 *
 * @styling Tokens de diseño
 * **Stack:**
 * - direction: orientation prop ('row' o 'column')
 * - spacing: 2 (16px entre botones)
 *
 * **Buttons:**
 * - variant: prop variant ('contained', 'outlined', 'text')
 * - size: prop size ('small', 'medium', 'large')
 * - startIcon: FileDownloadIcon
 * - disabled: cuando !hasData
 *
 * **FormGroup (selector):**
 * - row: true (horizontal)
 * - mb: 2 (margin-bottom: 16px)
 *
 * **Checkboxes:**
 * - size: small
 * - mr: 2 en FormControlLabel (margin-right: 16px)
 *
 * **Snackbar:**
 * - anchorOrigin: { vertical: 'bottom', horizontal: 'center' }
 * - autoHideDuration: 4000ms
 * - Alert variant: filled
 *
 * @performance
 * - React.memo: Componente memoizado, solo re-renderiza si props cambian
 * - useCallback: 7 handlers memoizados (exportTo*, handleSnackbar, handleColumnChange)
 * - useMemo: 5 valores computados cacheados (exportMetadata, footerText, computedFilteredData, render*)
 * - Lazy evaluation: Exports solo se ejecutan al hacer click
 * - Blob optimization: Uso eficiente de Blob para grandes datasets
 *
 * @accessibility
 * - Todos los botones tienen aria-label traducidos
 * - Tooltips descriptivos en cada botón
 * - Checkboxes asociados a labels (FormControlLabel)
 * - Estados disabled claros cuando no hay datos
 * - Focus visible en todos los elementos interactivos
 * - Keyboard navigation: Tab + Enter/Space
 * - Snackbar announce automático para lectores de pantalla
 *
 * @errorHandling
 * - Try-catch en cada handler de exportación
 * - Conversión de errores desconocidos a Error instances
 * - Notificaciones duales: Snackbar + useNotify hook
 * - Callbacks opcionales para manejo externo de errores
 * - Console.error condicionado a DEV environment
 *
 * @exports
 * - **ExportButtons**: Componente memoizado con React.memo
 * - **EXPORT_FORMATS**: Constante con configuración de formatos (type-safe)
 * - **DEFAULT_COLUMNS**: Columnas disponibles por defecto (readonly)
 *
 * @notes
 * - Los datos filtrados tienen prioridad sobre data completo
 * - Si no hay datos y existe emptyStateComponent, se renderiza en su lugar
 * - El selector de columnas es opcional y configurable
 * - Metadatos incluyen timestamp ISO y total de registros
 * - Footer con información de autor y licencia en todos los formatos
 * - Excel soporta múltiples hojas si se extiende en el futuro
 * - PDF usa jsPDF con configuración básica (extensible)
 * - HTML genera documento standalone con CSS embebido
 * - JSON incluye estructura completa con metadatos detallados
 *
 */

import FileDownloadIcon from '@mui/icons-material/FileDownload';
import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Tooltip from '@mui/material/Tooltip';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import { memo, useCallback, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import logoBase64 from '@/assets/react.svg';
import { useNotify } from '@/hooks/useNotify';
import i18n from '@/i18n/config';
import type { EnrichedAccessibilityResult } from '@/types/analysis.types';

// Constants memoizados
const DEFAULT_COLUMNS = [
  'ruleId',
  'message',
  'level',
  'snippet',
  'path',
  'wcagLevel',
  'wcagCriteria',
  'wcagVersions',
  'tool',
] as const;

const EXPORT_FORMATS = [
  { key: 'json', label: 'JSON', handler: 'exportToJSON' },
  { key: 'excel', label: 'Excel', handler: 'exportToExcel' },
  { key: 'pdf', label: 'PDF', handler: 'exportToPDF' },
  { key: 'html', label: 'HTML', handler: 'exportToHTML' },
] as const;

const AUTHOR_INFO = {
  author: 'Fredy Geovanny Camacho León',
  license: 'MIT',
  copyright: '© 2025',
} as const;

type ColumnKey = (typeof DEFAULT_COLUMNS)[number];
type ExportFormat = (typeof EXPORT_FORMATS)[number]['key'];

interface ExportButtonsProps {
  /**
   * Datos completos para exportación
   */
  data: EnrichedAccessibilityResult[];
  /**
   * Datos filtrados (opcional, tiene prioridad sobre data)
   */
  filteredData?: EnrichedAccessibilityResult[];
  /**
   * Columnas por defecto seleccionadas
   * @default DEFAULT_COLUMNS
   */
  defaultColumns?: ColumnKey[];
  /**
   * Ocultar selector de columnas
   * @default false
   */
  hideColumnSelector?: boolean;
  /**
   * Formatos de exportación a mostrar
   * @default ['json', 'excel', 'pdf', 'html']
   */
  enabledFormats?: ExportFormat[];
  /**
   * Callback ejecutado después de exportación exitosa
   */
  onExportSuccess?: (format: ExportFormat, filename: string) => void;
  /**
   * Callback ejecutado en caso de error
   */
  onExportError?: (format: ExportFormat, error: Error) => void;
  /**
   * Orientación del stack de botones
   * @default 'row'
   */
  orientation?: 'row' | 'column';
  /**
   * Tamaño de los botones
   * @default 'medium'
   */
  size?: 'small' | 'medium' | 'large';
  /**
   * Variante de los botones
   * @default 'contained'
   */
  variant?: 'contained' | 'outlined' | 'text';
  /**
   * Elemento a renderizar cuando no hay datos
   */
  emptyStateComponent?: ReactNode;
  /**
   * Clase CSS personalizada
   */
  className?: string;
}

/**
 * ExportButtons optimizado para exportación de datos de accesibilidad
 * Soporta múltiples formatos: JSON, Excel, HTML, PDF
 * Incluye selector de columnas configurable y notificaciones
 */
const ExportButtons = memo<ExportButtonsProps>(
  ({
    data,
    filteredData,
    defaultColumns = [...DEFAULT_COLUMNS],
    hideColumnSelector = false,
    enabledFormats = ['json', 'excel', 'pdf', 'html'],
    onExportSuccess,
    onExportError,
    orientation = 'row',
    size = 'medium',
    variant = 'contained',
    emptyStateComponent,
    className,
  }) => {
    const { t } = useTranslation();
    const notify = useNotify();

    // Estados memoizados
    const [selectedColumns, setSelectedColumns] = useState<ColumnKey[]>(defaultColumns);
    const [snackbar, setSnackbar] = useState<{
      open: boolean;
      message: string;
      severity: 'error' | 'success';
    }>({
      open: false,
      message: '',
      severity: 'success',
    });

    // Datos y metadatos computados memoizados
    const exportMetadata = useMemo(() => {
      const timestamp = new Date().toISOString().replaceAll(/[:.]/g, '-');
      const filePrefix = `accessibility-report-${timestamp}`;
      const resultsToExport = filteredData?.length ? filteredData : data;

      return {
        timestamp,
        filePrefix,
        resultsToExport,
        hasData: resultsToExport.length > 0,
      };
    }, [data, filteredData]);

    // Footer text memoizado
    const footerText = useMemo(
      () =>
        `${t('export.footer.author')}: ${AUTHOR_INFO.author}\n${t(
          'export.footer.license',
        )}: ${t('export.footer.licenseText')}\n${t('export.footer.copy')}: ${
          AUTHOR_INFO.copyright
        }`,
      [t],
    );

    // Callback memoizado para manejo de notificaciones
    const handleSnackbar = useCallback(
      (message: string, severity: 'error' | 'success') => {
        setSnackbar({ open: true, message, severity });

        if (severity === 'success') {
          notify.showSuccess(t('export.success.title'), message);
        } else {
          notify.showError(t('export.error.title'), message);
        }
      },
      [notify, t],
    );

    // Callback memoizado para cambio de columnas
    const handleColumnChange = useCallback((column: ColumnKey) => {
      setSelectedColumns(prev =>
        prev.includes(column) ? prev.filter(col => col !== column) : [...prev, column],
      );
    }, []);

    // Datos filtrados computados memoizados
    const computedFilteredData = useMemo(() => {
      return exportMetadata.resultsToExport.map(item => {
        const filtered: Record<ColumnKey, EnrichedAccessibilityResult[ColumnKey]> = {} as Record<
          ColumnKey,
          EnrichedAccessibilityResult[ColumnKey]
        >;
        for (const key of selectedColumns) {
          filtered[key] = item[key];
        }
        return filtered;
      });
    }, [exportMetadata.resultsToExport, selectedColumns]);

    // Handlers de exportación memoizados
    const exportToJSON = useCallback(() => {
      try {
        const content = {
          title: t('export.reportTitle'),
          generatedAt: new Date().toLocaleString(),
          results: computedFilteredData,
          footer: footerText,
          metadata: {
            totalRecords: exportMetadata.resultsToExport.length,
            selectedColumns: selectedColumns.length,
            exportedAt: new Date().toISOString(),
          },
        };

        const blob = new Blob([JSON.stringify(content, null, 2)], {
          type: 'application/json;charset=utf-8',
        });

        const filename = `${exportMetadata.filePrefix}.json`;
        saveAs(blob, filename);

        handleSnackbar(t('export.success.json'), 'success');
        onExportSuccess?.('json', filename);
      } catch (err) {
        if (import.meta.env.DEV) {
          console.error('❌ JSON Export Error:', err);
        }
        const error = err instanceof Error ? err : new Error('Unknown error');
        handleSnackbar(t('export.error.json'), 'error');
        onExportError?.('json', error);
      }
    }, [
      t,
      computedFilteredData,
      footerText,
      exportMetadata,
      selectedColumns.length,
      handleSnackbar,
      onExportSuccess,
      onExportError,
    ]);

    // Handler para Excel memoizado
    const exportToExcel = useCallback(async () => {
      try {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet('Results');

        // Agregar encabezados del reporte
        worksheet.addRow([t('export.reportTitle')]);
        worksheet.addRow([t('export.generatedAt'), new Date().toLocaleString()]);
        worksheet.addRow([]); // Fila vacía

        if (computedFilteredData.length > 0) {
          // Agregar encabezados de columnas
          const headers = Object.keys(computedFilteredData[0]);
          worksheet.addRow(headers);

          // Agregar datos
          for (const item of computedFilteredData) {
            const row = headers.map(header => item[header as keyof typeof item]);
            worksheet.addRow(row);
          }
        }

        // Agregar pie de página
        worksheet.addRow([]); // Fila vacía
        worksheet.addRow([t('export.footer.author'), AUTHOR_INFO.author]);
        worksheet.addRow([t('export.footer.license'), t('export.footer.licenseText')]);
        worksheet.addRow([t('export.footer.copy'), AUTHOR_INFO.copyright]);

        // Generar buffer y guardar
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });

        const filename = `${exportMetadata.filePrefix}.xlsx`;
        saveAs(blob, filename);

        handleSnackbar(t('export.success.excel'), 'success');
        onExportSuccess?.('excel', filename);
      } catch (err) {
        if (import.meta.env.DEV) {
          console.error('❌ Excel Export Error:', err);
        }
        const error = err instanceof Error ? err : new Error('Unknown error');
        handleSnackbar(t('export.error.excel'), 'error');
        onExportError?.('excel', error);
      }
    }, [
      t,
      computedFilteredData,
      exportMetadata.filePrefix,
      handleSnackbar,
      onExportSuccess,
      onExportError,
    ]);

    // Handler para HTML memoizado
    const exportToHTML = useCallback(() => {
      try {
        const currentLang = i18n.language;
        const htmlContent = `<!DOCTYPE html>
                              <html lang="${currentLang}">
                              <head>
                                <meta charset="UTF-8">
                                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                                <title>${t('export.reportTitle')}</title>
                                <style>
                                  body { font-family: Arial, sans-serif; margin: 40px; }
                                  h1 { color: #333; }
                                  pre { background: #f5f5f5; padding: 20px; border-radius: 4px; }
                                  footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ccc; }
                                </style>
                              </head>
                              <body>
                                <h1>${t('export.reportTitle')}</h1>
                                <p><strong>${t('export.generatedAt')}:</strong> ${new Date().toLocaleString()}</p>
                                <p><strong>Total Records:</strong> ${computedFilteredData.length}</p>
                                <pre>${JSON.stringify(computedFilteredData, null, 2)}</pre>
                                <footer>
                                  <p>${footerText.replaceAll('\n', '<br/>')}</p>
                                </footer>
                              </body>
                              </html>`;

        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        const filename = `${exportMetadata.filePrefix}.html`;
        saveAs(blob, filename);

        handleSnackbar(t('export.success.html'), 'success');
        onExportSuccess?.('html', filename);
      } catch (err) {
        if (import.meta.env.DEV) {
          console.error('❌ HTML Export Error:', err);
        }
        const error = err instanceof Error ? err : new Error('Unknown error');
        handleSnackbar(t('export.error.html'), 'error');
        onExportError?.('html', error);
      }
    }, [
      t,
      computedFilteredData,
      footerText,
      exportMetadata.filePrefix,
      handleSnackbar,
      onExportSuccess,
      onExportError,
    ]);

    // Handler para PDF memoizado
    const exportToPDF = useCallback(() => {
      try {
        const doc = new jsPDF();
        const pageWidth = doc.internal.pageSize.getWidth();

        // Logo si está disponible
        if (logoBase64) {
          doc.addImage(logoBase64, 'PNG', pageWidth - 40, 10, 30, 10);
        }

        // Título y metadatos
        doc.setFontSize(14);
        doc.text(t('export.reportTitle'), 14, 20);
        doc.setFontSize(10);
        doc.text(`${t('export.generatedAt')}: ${new Date().toLocaleString()}`, 14, 28);
        doc.text(`Total Records: ${computedFilteredData.length}`, 14, 35);

        // Contenido
        doc.setFontSize(8);
        const content = JSON.stringify(computedFilteredData, null, 2);
        const lines = doc.splitTextToSize(content, pageWidth - 20);
        doc.text(lines, 10, 45);

        // Footer
        doc.setFontSize(9);
        const footerLines = footerText.split('\n');
        doc.text(footerLines, 10, doc.internal.pageSize.getHeight() - 30);

        const filename = `${exportMetadata.filePrefix}.pdf`;
        doc.save(filename);

        handleSnackbar(t('export.success.pdf'), 'success');
        onExportSuccess?.('pdf', filename);
      } catch (err) {
        if (import.meta.env.DEV) {
          console.error('❌ PDF Export Error:', err);
        }
        const error = err instanceof Error ? err : new Error('Unknown error');
        handleSnackbar(t('export.error.pdf'), 'error');
        onExportError?.('pdf', error);
      }
    }, [
      t,
      computedFilteredData,
      footerText,
      exportMetadata.filePrefix,
      handleSnackbar,
      onExportSuccess,
      onExportError,
    ]);

    // Renderizado del selector de columnas memoizado
    const renderColumnSelector = useMemo(() => {
      if (hideColumnSelector) return null;

      return (
        <FormGroup row sx={{ mb: 2 }}>
          {DEFAULT_COLUMNS.map(column => (
            <FormControlLabel
              key={column}
              control={
                <Checkbox
                  checked={selectedColumns.includes(column)}
                  onChange={() => handleColumnChange(column)}
                  size="small"
                />
              }
              label={t(`export.columns.${column}`, column)}
              sx={{ mr: 2 }}
            />
          ))}
        </FormGroup>
      );
    }, [hideColumnSelector, selectedColumns, handleColumnChange, t]);

    // Renderizado de botones de exportación memoizado
    const renderExportButtons = useMemo(() => {
      const handlers = {
        json: exportToJSON,
        excel: exportToExcel,
        pdf: exportToPDF,
        html: exportToHTML,
      };

      return (
        <Stack direction={orientation} spacing={2} className={className}>
          {EXPORT_FORMATS.filter(format => enabledFormats.includes(format.key)).map(format => (
            <Tooltip key={format.key} title={t(`export.${format.key}`)}>
              <Button
                aria-label={t(`export.${format.key}`)}
                onClick={handlers[format.key]}
                startIcon={<FileDownloadIcon />}
                variant={variant}
                size={size}
                disabled={!exportMetadata.hasData}
              >
                {format.label}
              </Button>
            </Tooltip>
          ))}
        </Stack>
      );
    }, [
      orientation,
      className,
      enabledFormats,
      t,
      exportToJSON,
      exportToExcel,
      exportToPDF,
      exportToHTML,
      variant,
      size,
      exportMetadata.hasData,
    ]);

    // Renderizado condicional para estado vacío
    if (!exportMetadata.hasData && emptyStateComponent) {
      return <>{emptyStateComponent}</>;
    }

    return (
      <>
        {renderColumnSelector}
        {renderExportButtons}

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert severity={snackbar.severity} variant="filled">
            {snackbar.message}
          </Alert>
        </Snackbar>
      </>
    );
  },
);

ExportButtons.displayName = 'ExportButtons';

export { ExportButtons };
export default ExportButtons;
