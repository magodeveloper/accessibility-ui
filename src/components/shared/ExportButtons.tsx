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
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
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
        selectedColumns.forEach(key => {
          filtered[key] = item[key];
        });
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
        console.error('JSON Export Error:', err);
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
          computedFilteredData.forEach(item => {
            const row = headers.map(header => item[header as keyof typeof item]);
            worksheet.addRow(row);
          });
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
        console.error('Excel Export Error:', err);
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
                                  <p>${footerText.replace(/\n/g, '<br/>')}</p>
                                </footer>
                              </body>
                              </html>`;

        const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
        const filename = `${exportMetadata.filePrefix}.html`;
        saveAs(blob, filename);

        handleSnackbar(t('export.success.html'), 'success');
        onExportSuccess?.('html', filename);
      } catch (err) {
        console.error('HTML Export Error:', err);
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
        console.error('PDF Export Error:', err);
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
