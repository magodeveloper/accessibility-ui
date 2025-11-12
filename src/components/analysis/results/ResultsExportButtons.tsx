import HistoryIcon from '@mui/icons-material/History';
import { Box, Badge, IconButton } from '@mui/material';
import { useState } from 'react';
import { toast } from 'sonner';

import type { EnrichedAnalysisData } from '../../../types/analysis-results.types';
import { ErrorHandler } from '../../../utils/errorHandler';

// Imports de módulos exportados
import {
  ExportButton,
  ExportHistoryModal,
  ColumnSelectorModal,
  useExportProgress,
  useExportHistory,
  exportToJSON,
  exportToCSV,
  exportToHTML,
  exportToExcel,
  exportToPDF,
  AVAILABLE_COLUMNS,
  type ExportFormat,
} from './export';

export interface ResultsExportButtonsProps {
  enrichedData: EnrichedAnalysisData;
  className?: string;
}

/**
 * Componente refactorizado de botones de exportación con Material-UI.
 *
 * Características:
 * - 5 formatos de exportación: JSON, CSV, Excel, HTML, PDF
 * - Selección de columnas para CSV y Excel (modal MUI)
 * - Historial de exportaciones con localStorage (modal MUI)
 * - Feedback con toast notifications (sonner)
 * - Progreso simulado para exportaciones pesadas (PDF, Excel)
 * - Importaciones dinámicas para reducir bundle size
 * - 100% Material-UI (0% Tailwind)
 */
export function ResultsExportButtons({
  enrichedData,
  className = '',
}: Readonly<ResultsExportButtonsProps>) {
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
      addToHistory({
        format: format.toUpperCase(),
        filename: fullFilename,
        size: `~${Math.round(JSON.stringify(enrichedData).length / 1024)}KB`,
      });

      // Refrescar historial
      refreshHistory();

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
        `Generando archivo ${formatName} con ${selectedColumns.length} columnas...`,
      );

      if (pendingFormat === 'csv') {
        exportToCSV(enrichedData, fullFilename, selectedColumns);
      } else if (pendingFormat === 'excel') {
        // Simular progreso para Excel
        const progressPromise = simulateProgress(
          loadingToast,
          `${formatName} (${selectedColumns.length} columnas)`,
          3000,
        );
        const exportPromise = exportToExcel(enrichedData, selectedColumns);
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

  /**
   * Cancelar selección de columnas
   */
  const handleCancelColumnSelector = () => {
    setShowColumnSelector(false);
    setPendingFormat(null);
    toast.info('Exportación cancelada', {
      description: 'No se generó ningún archivo',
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
    toast.success('Historial limpiado', {
      description: 'Se eliminaron todas las exportaciones del historial',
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
          aria-label="Ver historial de exportaciones"
        >
          <Badge badgeContent={history.length} color="primary">
            <HistoryIcon />
          </Badge>
        </IconButton>
      </Box>
    </>
  );
}
