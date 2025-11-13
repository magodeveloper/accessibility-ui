/**
 * @fileoverview ColumnSelectorModal - Modal de Selección de Columnas para Exportación
 * @version 2.1.0
 * @description
 * Este archivo implementa un componente modal sofisticado que permite a los usuarios
 * seleccionar qué columnas desean incluir en sus exportaciones de datos en formatos
 * CSV y Excel. El componente proporciona una interfaz intuitiva con soporte completo
 * para internacionalización y características avanzadas de Material-UI.
 *
 * ## Características Principales
 *
 * ### 1. Interfaz de Usuario Rica
 * - **Dialog Modal**: Implementado con Material-UI Dialog (maxWidth="sm", fullWidth)
 * - **Diseño Visual Atractivo**: Uso de Paper components con bordes dinámicos y colores
 * - **Feedback Visual**: Cambios de color según selección (primary.main/grey.200)
 * - **Transiciones Suaves**: Animaciones CSS para mejor experiencia de usuario
 *
 * ### 2. Sistema de Selección Inteligente
 * - **Columnas Obligatorias**: Marcadas con asterisco (*) y checkbox deshabilitado
 * - **Columnas Opcionales**: Libremente seleccionables por el usuario
 * - **Toggle Individual**: Click en cada checkbox para alternar selección
 * - **Toggle Masivo**: Botón para seleccionar todas o solo las obligatorias
 *
 * ### 3. Información Contextual
 * - **Contador en Tiempo Real**: Muestra "X de Y columnas seleccionadas"
 * - **Descripciones Detalladas**: Cada columna incluye label y description
 * - **Indicador de Formato**: Muestra el formato de exportación (CSV/Excel)
 * - **Validación Visual**: Paper con bordes destacados para columnas seleccionadas
 *
 * ### 4. Internacionalización (i18n)
 * - Todas las cadenas de texto utilizan react-i18next
 * - Soporte para español e inglés (extensible a más idiomas)
 * - Claves de traducción organizadas bajo namespace 'analysis'
 * - Interpolación dinámica para valores variables (formato, contador)
 *
 * ### 5. Accesibilidad
 * - Labels semánticos con FormControlLabel
 * - Estados disabled correctamente manejados
 * - Colores con contraste adecuado (WCAG AA/AAA)
 * - Typography variants para jerarquía visual clara
 *
 * ## Arquitectura del Componente
 *
 * ### Estructura del Dialog
 * ```
 * Dialog (fullWidth, maxWidth="sm")
 * ├── DialogTitle (Header con título y subtítulo)
 * ├── DialogContent (Área scrollable con columnas)
 * │   ├── Paper (Contador y botón toggle all)
 * │   └── FormGroup (Lista de columnas)
 * │       └── Paper[] (Cada columna como Paper individual)
 * │           └── FormControlLabel + Checkbox
 * └── DialogActions (Footer con botones de acción)
 * ```
 *
 * ### Flujo de Datos
 * 1. **Props de Entrada**:
 *    - `open`: Control de visibilidad del modal
 *    - `format`: Tipo de exportación ('csv' | 'excel')
 *    - `selectedColumns`: Array de IDs de columnas seleccionadas
 *
 * 2. **Callbacks de Salida**:
 *    - `onClose`: Cierre del modal (cancelar o click fuera)
 *    - `onToggleColumn`: Toggle individual de columna
 *    - `onToggleAll`: Toggle masivo (todas/solo obligatorias)
 *    - `onConfirm`: Confirmación de selección y proceder a exportar
 *
 * 3. **Fuente de Datos**:
 *    - `AVAILABLE_COLUMNS`: Constante importada desde export.types
 *    - Estructura: { id, label, description, required }
 *
 * ## Estilos y Theming
 *
 * ### Sistema de Colores
 * - **Header/Footer**: `grey.50` background, `divider` border
 * - **Contador**: `primary.50` background, `primary.main` text
 * - **Columna Seleccionada**: `primary.50` bg, `primary.main` border (2px)
 * - **Columna No Seleccionada**: `white` bg, `grey.200` border (2px)
 * - **Columna Requerida**: Opacity 0.75 para indicar no modificable
 *
 * ### Espaciado (sx props)
 * - DialogTitle/Actions: `p: 2`
 * - DialogContent: `p: 3`, `maxHeight: 60vh`, `overflowY: auto`
 * - Paper (contador): `p: 2`, `mb: 3`, `borderRadius: 2`
 * - Paper (columnas): `p: 2`, `mb: 1.5`, `borderRadius: 2`
 *
 * ### Transiciones
 * - Paper columns: `transition: 'all 0.2s'`
 * - Hover effects en columnas opcionales: `borderColor: grey.300`
 *
 * ## Lógica de Negocio
 *
 * ### Toggle All Logic
 * El botón "Seleccionar Todas / Deseleccionar Opcionales" implementa:
 * - Si todas están seleccionadas → Deselecciona solo las opcionales
 * - Si no todas están seleccionadas → Selecciona todas
 * - Las columnas requeridas siempre permanecen seleccionadas
 *
 * ### Validación de Exportación
 * - El botón "Exportar" está `disabled` si `selectedColumns.length === 0`
 * - Muestra el contador de columnas en el botón: "Exportar CSV (5 columnas)"
 *
 * ### Estado de Checkboxes
 * - `checked`: Basado en `selectedColumns.includes(column.id)`
 * - `disabled`: Basado en `column.required === true`
 * - `onChange`: Llama a `onToggleColumn(column.id)`
 *
 * ## Claves de Internacionalización
 *
 * Todas las claves están bajo el namespace 'export.columnSelector':
 * - `title`: "Seleccionar Columnas para Exportar"
 * - `subtitle`: "Elige qué información deseas incluir en tu archivo {{format}}"
 * - `selectedCount`: "{{count}} de {{total}} columnas seleccionadas"
 * - `requiredNote`: "Las columnas marcadas con * son obligatorias"
 * - `selectAll`: "Seleccionar Todas"
 * - `deselectOptional`: "Deseleccionar Opcionales"
 * - `cancel`: "Cancelar"
 * - `confirm`: "Exportar {{format}} ({{count}} columnas)"
 *
 * ## Dependencias
 *
 * ### Material-UI Components
 * - Dialog, DialogTitle, DialogContent, DialogActions
 * - Button, Box, Typography, Paper
 * - FormGroup, FormControlLabel, Checkbox
 *
 * ### Hooks
 * - useTranslation (react-i18next)
 *
 * ### Types
 * - AVAILABLE_COLUMNS (export.types.ts)
 * - ColumnSelectorModalProps (interface local)
 *
 * ## Ejemplo de Uso
 *
 * ```tsx
 * <ColumnSelectorModal
 *   open={isModalOpen}
 *   onClose={() => setIsModalOpen(false)}
 *   format="csv"
 *   selectedColumns={['id', 'url', 'errorCount']}
 *   onToggleColumn={(columnId) => {
 *     setSelectedColumns(prev =>
 *       prev.includes(columnId)
 *         ? prev.filter(id => id !== columnId)
 *         : [...prev, columnId]
 *     );
 *   }}
 *   onToggleAll={() => {
 *     if (selectedColumns.length === AVAILABLE_COLUMNS.length) {
 *       setSelectedColumns(AVAILABLE_COLUMNS.filter(c => c.required).map(c => c.id));
 *     } else {
 *       setSelectedColumns(AVAILABLE_COLUMNS.map(c => c.id));
 *     }
 *   }}
 *   onConfirm={() => {
 *     handleExport(selectedColumns);
 *     setIsModalOpen(false);
 *   }}
 * />
 * ```
 *
 * ## Performance Considerations
 *
 * - **Renderizado Eficiente**: Usa key={column.id} en el map
 * - **Memoization Potencial**: onToggleColumn podría envolverse en useCallback
 * - **Virtual Scrolling**: No implementado (AVAILABLE_COLUMNS típicamente < 20 items)
 *
 * ## Testing Considerations
 *
 * Aspectos clave para testing:
 * 1. Renderizado correcto con diferentes props (open, format)
 * 2. Columnas requeridas no pueden deseleccionarse
 * 3. Toggle individual funciona correctamente
 * 4. Toggle all funciona en ambos estados
 * 5. Botón exportar disabled cuando selectedColumns.length === 0
 * 6. Callbacks (onClose, onConfirm) se invocan correctamente
 * 7. Internacionalización funciona en español e inglés
 *
 * ## Mejoras Futuras
 *
 * - [ ] Agregar búsqueda/filtrado de columnas
 * - [ ] Permitir reordenar columnas con drag & drop
 * - [ ] Guardar presets de selección de columnas
 * - [ ] Agregar tooltips con información adicional
 * - [ ] Implementar teclado shortcuts (Ctrl+A, Escape)
 * - [ ] Agregar preview de cómo se verá la exportación
 *
 * @module components/analysis
 * @category Export
 * @subcategory Modals
 * @requires @mui/material
 * @requires react-i18next
 * @requires ../types/export.types
 *
 * @author Accessibility Platform Team
 * @since 1.0.0
 * @lastModified 2025-11-11
 *
 * @see {@link ExportButton} - Componente que abre este modal
 * @see {@link ResultsExportButtons} - Componente padre que coordina la exportación
 * @see {@link useExportHistory} - Hook para gestionar historial de exportaciones
 * @see {@link AVAILABLE_COLUMNS} - Constante con definición de columnas disponibles
 */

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
import { useTranslation } from 'react-i18next';

import { AVAILABLE_COLUMNS } from './types/export.types';

/**
 * Props para el componente ColumnSelectorModal
 *
 * @interface ColumnSelectorModalProps
 * @property {boolean} open - Controla la visibilidad del modal (true = visible, false = oculto)
 * @property {() => void} onClose - Callback invocado cuando el usuario cierra el modal (Cancelar, Escape, click fuera)
 * @property {'csv' | 'excel' | null} format - Formato de exportación seleccionado (se muestra en el UI)
 * @property {string[]} selectedColumns - Array de IDs de columnas actualmente seleccionadas
 * @property {(columnId: string) => void} onToggleColumn - Callback para alternar selección de una columna individual
 * @property {() => void} onToggleAll - Callback para seleccionar todas las columnas o solo las requeridas
 * @property {() => void} onConfirm - Callback invocado cuando el usuario confirma y procede con la exportación
 */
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
 * ColumnSelectorModal - Modal para Selección de Columnas en Exportaciones
 *
 * Componente modal que permite a los usuarios seleccionar qué columnas desean incluir
 * en sus exportaciones de datos. Proporciona una interfaz visual intuitiva con:
 * - Lista completa de columnas disponibles con descripciones
 * - Indicadores visuales para columnas requeridas vs opcionales
 * - Contador en tiempo real de columnas seleccionadas
 * - Botón de toggle masivo (seleccionar todas / solo requeridas)
 * - Validación visual con bordes y colores dinámicos
 *
 * @component
 * @param {ColumnSelectorModalProps} props - Propiedades del componente
 * @returns {JSX.Element} Modal de Material-UI con selector de columnas
 *
 * @example
 * // Uso básico con control de estado local
 * const [modalOpen, setModalOpen] = useState(false);
 * const [selected, setSelected] = useState(['id', 'url']);
 *
 * <ColumnSelectorModal
 *   open={modalOpen}
 *   onClose={() => setModalOpen(false)}
 *   format="csv"
 *   selectedColumns={selected}
 *   onToggleColumn={(id) => {
 *     setSelected(prev =>
 *       prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]
 *     );
 *   }}
 *   onToggleAll={() => {
 *     const allIds = AVAILABLE_COLUMNS.map(c => c.id);
 *     const requiredIds = AVAILABLE_COLUMNS.filter(c => c.required).map(c => c.id);
 *     setSelected(selected.length === allIds.length ? requiredIds : allIds);
 *   }}
 *   onConfirm={() => {
 *     exportData(selected);
 *     setModalOpen(false);
 *   }}
 * />
 */
export function ColumnSelectorModal({
  open,
  onClose,
  format,
  selectedColumns,
  onToggleColumn,
  onToggleAll,
  onConfirm,
}: Readonly<ColumnSelectorModalProps>) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      {/* Header */}
      <DialogTitle sx={{ bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider' }}>
        <Typography variant="h6" component="div" fontWeight="bold">
          {t('export.columnSelector.title')}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
          {t('export.columnSelector.subtitle', { format: format?.toUpperCase() })}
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
              {t('export.columnSelector.selectedCount', {
                count: selectedColumns.length,
                total: AVAILABLE_COLUMNS.length,
              })}
            </Typography>
            <Typography variant="caption" color="primary.dark">
              {t('export.columnSelector.requiredNote')}
            </Typography>
          </Box>
          <Button
            onClick={onToggleAll}
            variant="contained"
            size="small"
            sx={{ textTransform: 'none' }}
          >
            {selectedColumns.length === AVAILABLE_COLUMNS.length
              ? t('export.columnSelector.deselectOptional')
              : t('export.columnSelector.selectAll')}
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
                      {t(column.label)}
                      {column.required && (
                        <Typography component="span" color="error.main">
                          *
                        </Typography>
                      )}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      {t(column.description)}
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
          {t('export.columnSelector.cancel')}
        </Button>
        <Button
          onClick={onConfirm}
          disabled={selectedColumns.length === 0}
          variant="contained"
          sx={{ textTransform: 'none' }}
        >
          {t('export.columnSelector.confirm', {
            format: format?.toUpperCase(),
            count: selectedColumns.length,
          })}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
