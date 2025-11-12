import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CloseIcon from '@mui/icons-material/Close';
import DescriptionIcon from '@mui/icons-material/Description';
import FolderIcon from '@mui/icons-material/Folder';
import InsertDriveFileIcon from '@mui/icons-material/InsertDriveFile';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import TableChartIcon from '@mui/icons-material/TableChart';
import ViewColumnIcon from '@mui/icons-material/ViewColumn';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Box,
  Typography,
  Paper,
  Avatar,
  Chip,
} from '@mui/material';

import type { ExportHistoryItem, ExportFormat } from '../types/export.types';

interface ExportHistoryModalProps {
  open: boolean;
  onClose: () => void;
  history: ExportHistoryItem[];
  onClearHistory: () => void;
}

/**
 * Obtiene el icono de Material-UI según el formato de exportación
 */
function getFormatIcon(format: string) {
  const fmt = format.toLowerCase() as ExportFormat;
  switch (fmt) {
    case 'json':
      return <InsertDriveFileIcon />;
    case 'csv':
    case 'excel':
      return <TableChartIcon />;
    case 'html':
      return <DescriptionIcon />;
    case 'pdf':
      return <PictureAsPdfIcon />;
    default:
      return <DescriptionIcon />;
  }
}

/**
 * Obtiene el color de Material-UI según el formato de exportación
 */
function getFormatColor(format: string): 'info' | 'success' | 'error' | 'secondary' {
  const fmt = format.toLowerCase() as ExportFormat;
  switch (fmt) {
    case 'json':
      return 'info';
    case 'csv':
    case 'excel':
      return 'success';
    case 'html':
      return 'secondary';
    case 'pdf':
      return 'error';
    default:
      return 'info';
  }
}

/**
 * Modal de Material-UI que muestra el historial de exportaciones.
 *
 * Características:
 * - Dialog de MUI con maxWidth="md"
 * - Lista de exportaciones con Card para cada item
 * - Iconos y colores según formato
 * - Información: filename, timestamp, size, columnsCount
 * - Botón para limpiar historial
 * - Estado vacío con ilustración
 */
export function ExportHistoryModal({
  open,
  onClose,
  history,
  onClearHistory,
}: Readonly<ExportHistoryModalProps>) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      {/* Header con gradiente azul */}
      <DialogTitle
        sx={{
          background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
          color: 'white',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pr: 1,
        }}
      >
        <Box>
          <Typography variant="h6" component="div" fontWeight="bold">
            Historial de Exportaciones
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.9)', mt: 0.5 }}>
            Últimas {history.length} exportaciones realizadas
          </Typography>
        </Box>
        <IconButton
          onClick={onClose}
          sx={{
            color: 'white',
            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' },
          }}
          aria-label="Cerrar historial"
        >
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      {/* Content */}
      <DialogContent sx={{ p: 3, maxHeight: '60vh', overflowY: 'auto' }}>
        {history.length === 0 ? (
          // Estado vacío
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              py: 8,
              textAlign: 'center',
            }}
          >
            <DescriptionIcon sx={{ fontSize: 80, color: 'grey.300', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" fontWeight="medium">
              No hay exportaciones recientes
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Las exportaciones aparecerán aquí automáticamente
            </Typography>
          </Box>
        ) : (
          // Lista de exportaciones
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {history.map(item => (
              <Paper
                key={item.id}
                elevation={0}
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 2,
                  p: 2,
                  border: 2,
                  borderColor: 'grey.200',
                  bgcolor: 'grey.50',
                  transition: 'all 0.2s',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: 'primary.50',
                  },
                }}
              >
                {/* Icono según formato */}
                <Avatar
                  sx={{
                    bgcolor: `${getFormatColor(item.format)}.main`,
                    width: 48,
                    height: 48,
                  }}
                >
                  {getFormatIcon(item.format)}
                </Avatar>

                {/* Información */}
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body1" fontWeight="medium" noWrap>
                    {item.filename}
                  </Typography>
                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 2,
                      mt: 1,
                    }}
                  >
                    {/* Timestamp */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                      <AccessTimeIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(item.timestamp).toLocaleString('es-ES', {
                          day: '2-digit',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </Typography>
                    </Box>

                    {/* Size */}
                    {item.size && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <FolderIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary">
                          {item.size}
                        </Typography>
                      </Box>
                    )}

                    {/* Columns Count */}
                    {item.columnsCount && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <ViewColumnIcon sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="caption" color="text.secondary">
                          {item.columnsCount} columnas
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>

                {/* Badge de formato */}
                <Chip
                  label={item.format.toUpperCase()}
                  color={getFormatColor(item.format)}
                  size="small"
                  sx={{ fontWeight: 'bold' }}
                />
              </Paper>
            ))}
          </Box>
        )}
      </DialogContent>

      {/* Footer con botón limpiar historial */}
      {history.length > 0 && (
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: 2,
            p: 2,
            borderTop: 1,
            borderColor: 'divider',
            bgcolor: 'grey.50',
          }}
        >
          <IconButton
            onClick={onClearHistory}
            color="error"
            sx={{
              '&:hover': { bgcolor: 'error.50' },
            }}
            aria-label="Limpiar historial"
          >
            <CloseIcon />
          </IconButton>
        </Box>
      )}
    </Dialog>
  );
}
