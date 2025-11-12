/**
 * @fileoverview Componente de botón individual de exportación con Material-UI
 *
 * @module export/components/ExportButton
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2025-11-11
 */

import DescriptionIcon from '@mui/icons-material/Description';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import TableChartIcon from '@mui/icons-material/TableChart';
import { Button, CircularProgress } from '@mui/material';
import type React from 'react';

import type { ExportFormat } from '../types/export.types';

export interface ExportButtonProps {
  /** Formato de exportación */
  format: ExportFormat;
  /** Indica si está exportando */
  isExporting: boolean;
  /** Handler del click */
  onClick: () => void;
  /** Deshabilitado */
  disabled?: boolean;
}

const FORMAT_CONFIG: Record<
  ExportFormat,
  {
    label: string;
    icon: React.ReactNode;
    color: 'primary' | 'success' | 'error' | 'secondary' | 'info';
  }
> = {
  json: {
    label: 'JSON',
    icon: <InsertDriveFileIcon />,
    color: 'info',
  },
  csv: {
    label: 'CSV',
    icon: <DescriptionIcon />,
    color: 'success',
  },
  excel: {
    label: 'Excel',
    icon: <TableChartIcon />,
    color: 'success',
  },
  html: {
    label: 'HTML',
    icon: <DescriptionIcon />,
    color: 'secondary',
  },
  pdf: {
    label: 'PDF',
    icon: <PictureAsPdfIcon />,
    color: 'error',
  },
};

/**
 * Botón individual de exportación
 */
export function ExportButton({
  format,
  isExporting,
  onClick,
  disabled,
}: Readonly<ExportButtonProps>) {
  const config = FORMAT_CONFIG[format];

  return (
    <Button
      variant="contained"
      color={config.color}
      startIcon={isExporting ? <CircularProgress size={20} color="inherit" /> : config.icon}
      onClick={onClick}
      disabled={disabled || isExporting}
      sx={{
        minWidth: 140,
        textTransform: 'none',
        fontWeight: 'medium',
      }}
    >
      {isExporting ? 'Exportando...' : `Exportar ${config.label}`}
    </Button>
  );
}
