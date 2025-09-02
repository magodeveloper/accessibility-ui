import { FileDownload } from '@mui/icons-material';
import {
  Button,
  Stack,
  Tooltip,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Snackbar,
  Alert,
} from '@mui/material';
import * as ExcelJS from 'exceljs';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import logoBase64 from '@/assets/react.svg';
import i18n from '@/i18n/config';
import type { EnrichedAccessibilityResult } from '@/types/analysis.types';

interface ExportButtonsProps {
  data: EnrichedAccessibilityResult[];
  filteredData?: EnrichedAccessibilityResult[];
}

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

type ColumnKey = (typeof DEFAULT_COLUMNS)[number];

export const ExportButtons: React.FC<ExportButtonsProps> = ({ data, filteredData }) => {
  const { t } = useTranslation();
  const [selectedColumns, setSelectedColumns] = useState<ColumnKey[]>([...DEFAULT_COLUMNS]);
  const [snackbar, setSnackbar] = useState<{
    open: boolean;
    message: string;
    severity: 'error' | 'success';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const filePrefix = `accessibility-report-${timestamp}`;
  const resultsToExport = filteredData?.length ? filteredData : data;

  const handleSnackbar = (message: string, severity: 'error' | 'success') => {
    setSnackbar({ open: true, message, severity });
  };

  const handleColumnChange = (column: ColumnKey) => {
    setSelectedColumns(prev =>
      prev.includes(column) ? prev.filter(col => col !== column) : [...prev, column],
    );
  };

  const filterData = () => {
    return resultsToExport.map(item => {
      const filtered: Record<ColumnKey, EnrichedAccessibilityResult[ColumnKey]> = {} as Record<
        ColumnKey,
        EnrichedAccessibilityResult[ColumnKey]
      >;
      selectedColumns.forEach(key => {
        filtered[key] = item[key];
      });
      return filtered;
    });
  };

  const getFooterText = () =>
    `${t('export.footer.author')}: Fredy Geovanny Camacho León\n${t('export.footer.license')}: ${t(
      'export.footer.licenseText',
    )}\n${t('export.footer.copy')}: © 2025`;

  const exportToJSON = () => {
    try {
      const content = {
        title: t('export.reportTitle'),
        generatedAt: new Date().toLocaleString(),
        results: filterData(),
        footer: getFooterText(),
      };
      const blob = new Blob([JSON.stringify(content, null, 2)], {
        type: 'application/json;charset=utf-8',
      });
      saveAs(blob, `${filePrefix}.json`);
      handleSnackbar(t('export.success.json'), 'success');
    } catch (err) {
      console.error(err);
      handleSnackbar(t('export.error.json'), 'error');
    }
  };

  const exportToExcel = async () => {
    try {
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Results');

      // Agregar encabezados del reporte
      worksheet.addRow([t('export.reportTitle')]);
      worksheet.addRow([t('export.generatedAt'), new Date().toLocaleString()]);
      worksheet.addRow([]); // Fila vacía

      // Obtener datos filtrados
      const data = filterData();

      if (data.length > 0) {
        // Agregar encabezados de columnas
        const headers = Object.keys(data[0]);
        worksheet.addRow(headers);

        // Agregar datos
        data.forEach(item => {
          const row = headers.map(header => item[header as keyof typeof item]);
          worksheet.addRow(row);
        });
      }

      // Agregar pie de página
      worksheet.addRow([]); // Fila vacía
      worksheet.addRow([t('export.footer.author'), 'Fredy Geovanny Camacho León']);
      worksheet.addRow([t('export.footer.license'), t('export.footer.licenseText')]);
      worksheet.addRow([t('export.footer.copy'), '© 2025']);

      // Generar buffer y guardar
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      saveAs(blob, `${filePrefix}.xlsx`);
      handleSnackbar(t('export.success.excel'), 'success');
    } catch (err) {
      console.error(err);
      handleSnackbar(t('export.error.excel'), 'error');
    }
  };

  const exportToHTML = () => {
    try {
      const currentLang = i18n.language;
      const htmlContent = `<!DOCTYPE html>
                            <html lang="${currentLang}">
                            <head><meta charset="UTF-8"><title>${t('export.reportTitle')}</title></head>
                            <body>
                              <h1>${t('export.reportTitle')}</h1>
                              <p>${t('export.generatedAt')}: ${new Date().toLocaleString()}</p>
                              <pre>${JSON.stringify(filterData(), null, 2)}</pre>
                              <hr/>
                              <footer>
                                <p>${getFooterText().replace(/\n/g, '<br/>')}</p>
                              </footer>
                            </body>
                            </html>`;
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      saveAs(blob, `${filePrefix}.html`);
      handleSnackbar(t('export.success.html'), 'success');
    } catch (err) {
      console.error(err);
      handleSnackbar(t('export.error.html'), 'error');
    }
  };

  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();

      if (logoBase64) {
        doc.addImage(logoBase64, 'PNG', pageWidth - 40, 10, 30, 10);
      }

      doc.setFontSize(14);
      doc.text(t('export.reportTitle'), 14, 20);
      doc.setFontSize(10);
      doc.text(`${t('export.generatedAt')}: ${new Date().toLocaleString()}`, 14, 28);

      doc.setFontSize(8);
      const lines = doc.splitTextToSize(JSON.stringify(filterData(), null, 2), pageWidth - 20);
      doc.text(lines, 10, 40);

      doc.setFontSize(9);
      doc.text(getFooterText().split('\n'), 10, doc.internal.pageSize.getHeight() - 30);

      doc.save(`${filePrefix}.pdf`);
      handleSnackbar(t('export.success.pdf'), 'success');
    } catch (err) {
      console.error(err);
      handleSnackbar(t('export.error.pdf'), 'error');
    }
  };

  return (
    <>
      <FormGroup row sx={{ mb: 2 }}>
        {DEFAULT_COLUMNS.map(column => (
          <FormControlLabel
            key={column}
            control={
              <Checkbox
                checked={selectedColumns.includes(column)}
                onChange={() => handleColumnChange(column)}
              />
            }
            label={column}
          />
        ))}
      </FormGroup>

      <Stack direction="row" spacing={2}>
        <Tooltip title={t('export.json')}>
          <Button aria-label={t('export.json')} onClick={exportToJSON} startIcon={<FileDownload />}>
            JSON
          </Button>
        </Tooltip>
        <Tooltip title={t('export.excel')}>
          <Button
            aria-label={t('export.excel')}
            onClick={exportToExcel}
            startIcon={<FileDownload />}
          >
            Excel
          </Button>
        </Tooltip>
        <Tooltip title={t('export.pdf')}>
          <Button aria-label={t('export.pdf')} onClick={exportToPDF} startIcon={<FileDownload />}>
            PDF
          </Button>
        </Tooltip>
        <Tooltip title={t('export.html')}>
          <Button aria-label={t('export.html')} onClick={exportToHTML} startIcon={<FileDownload />}>
            HTML
          </Button>
        </Tooltip>
      </Stack>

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
};

export default ExportButtons;
