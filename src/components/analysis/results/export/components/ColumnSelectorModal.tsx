import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Box,
  Typography,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Paper,
} from '@mui/material';

import { AVAILABLE_COLUMNS } from '../types/export.types';

interface ColumnSelectorModalProps {
  open: boolean;
  onClose: () => void;
  format: 'csv' | 'excel' | null;
  selectedColumns: string[];
  onToggleColumn: (columnId: string) => void;
  onToggleAll: () => void;
  onConfirm: () => void;
}

/**
 * Modal de Material-UI para seleccionar columnas a exportar en CSV/Excel.
 *
 * Características:
 * - Dialog de MUI con maxWidth="sm"
 * - FormGroup con FormControlLabel para cada columna
 * - Checkbox de MUI (disabled si required=true)
 * - Contador de columnas seleccionadas
 * - Botón "Seleccionar todas" / "Deseleccionar opcionales"
 * - Descripción de cada columna visible
 * - DialogActions con botones: "Cancelar", "Exportar"
 */
export function ColumnSelectorModal({
  open,
  onClose,
  format,
  selectedColumns,
  onToggleColumn,
  onToggleAll,
  onConfirm,
}: ColumnSelectorModalProps) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      {/* Header */}
      <DialogTitle sx={{ bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" component="div" fontWeight="bold">
          Seleccionar Columnas para Exportar
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          Elige qué información deseas incluir en tu archivo {format?.toUpperCase()}
        </Typography>
      </DialogTitle>

      {/* Content */}
      <DialogContent sx={{ p: 3, maxHeight: '60vh', overflowY: 'auto' }}>
        {/* Contador y botón seleccionar/deseleccionar */}
        <Paper
          elevation={0}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            bgcolor: 'primary.50',
            p: 2,
            mb: 3,
            borderRadius: 2,
          }}
        >
          <Box>
            <Typography variant="body1" fontWeight="medium" color="primary.main">
              {selectedColumns.length} de {AVAILABLE_COLUMNS.length} columnas seleccionadas
            </Typography>
            <Typography variant="caption" color="primary.dark">
              Las columnas marcadas con * son obligatorias
            </Typography>
          </Box>
          <Button
            onClick={onToggleAll}
            variant="contained"
            size="small"
            sx={{ textTransform: 'none' }}
          >
            {selectedColumns.length === AVAILABLE_COLUMNS.length
              ? 'Deseleccionar Opcionales'
              : 'Seleccionar Todas'}
          </Button>
        </Paper>

        {/* Lista de columnas */}
        <FormGroup>
          {AVAILABLE_COLUMNS.map(column => (
            <Paper
              key={column.id}
              elevation={0}
              sx={{
                border: 2,
                borderColor: selectedColumns.includes(column.id) ? 'primary.main' : 'grey.200',
                bgcolor: selectedColumns.includes(column.id) ? 'primary.50' : 'white',
                p: 2,
                mb: 1.5,
                borderRadius: 2,
                transition: 'all 0.2s',
                opacity: column.required ? 0.75 : 1,
                '&:hover': {
                  borderColor: column.required ? 'grey.200' : 'grey.300',
                },
              }}
            >
              <FormControlLabel
                control={
                  <Checkbox
                    checked={selectedColumns.includes(column.id)}
                    onChange={() => onToggleColumn(column.id)}
                    disabled={column.required}
                    sx={{ alignSelf: 'flex-start', mt: -0.5 }}
                  />
                }
                label={
                  <Box>
                    <Typography
                      variant="body1"
                      fontWeight="medium"
                      component="span"
                      sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
                    >
                      {column.label}
                      {column.required && (
                        <Typography component="span" color="error.main">
                          *
                        </Typography>
                      )}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {column.description}
                    </Typography>
                  </Box>
                }
                sx={{
                  m: 0,
                  width: '100%',
                  alignItems: 'flex-start',
                }}
              />
            </Paper>
          ))}
        </FormGroup>
      </DialogContent>

      {/* Footer */}
      <DialogActions sx={{ p: 2, borderTop: 1, borderColor: 'divider', bgcolor: 'grey.50' }}>
        <Button onClick={onClose} variant="outlined" sx={{ textTransform: 'none' }}>
          Cancelar
        </Button>
        <Button
          onClick={onConfirm}
          disabled={selectedColumns.length === 0}
          variant="contained"
          sx={{ textTransform: 'none' }}
        >
          Exportar {format?.toUpperCase()} ({selectedColumns.length} columnas)
        </Button>
      </DialogActions>
    </Dialog>
  );
}
