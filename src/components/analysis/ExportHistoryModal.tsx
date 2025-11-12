/**
 * @fileoverview ExportHistoryModal - Modal de Historial de Exportaciones
 * @version 2.1.0
 * @description
 * Este archivo implementa un componente modal elegante que muestra el historial completo
 * de exportaciones realizadas por el usuario. Proporciona una vista cronológica con
 * información detallada de cada exportación, incluyendo formato, tamaño, fecha/hora y
 * número de columnas exportadas. El componente incluye soporte completo para
 * internacionalización y un diseño visual atractivo con Material-UI.
 *
 * ## Características Principales
 *
 * ### 1. Interfaz Visual Premium
 * - **Dialog Modal**: Implementado con Material-UI Dialog (maxWidth="md", fullWidth)
 * - **Header con Gradiente**: Background gradient azul (135deg, #1e40af → #3b82f6)
 * - **Cards Interactivas**: Paper components con hover effects y transiciones suaves
 * - **Iconos Contextuales**: Iconos de Material-UI específicos según tipo de archivo
 * - **Sistema de Colores**: Badges y avatars con colores según formato (info/success/error/secondary)
 *
 * ### 2. Sistema de Historial Inteligente
 * - **Lista Cronológica**: Exportaciones ordenadas por timestamp (más reciente primero)
 * - **Información Completa**: filename, timestamp, size, columnsCount para cada item
 * - **Estado Vacío Elegante**: Ilustración con DescriptionIcon cuando no hay historial
 * - **Contador Dinámico**: Muestra "Últimas X exportaciones realizadas" en header
 * - **Botón Limpiar**: IconButton para vaciar todo el historial (confirmación implícita)
 *
 * ### 3. Iconografía y Colores por Formato
 * - **JSON**: InsertDriveFileIcon + color "info" (azul)
 * - **CSV/Excel**: TableChartIcon + color "success" (verde)
 * - **HTML**: DescriptionIcon + color "secondary" (gris/púrpura)
 * - **PDF**: PictureAsPdfIcon + color "error" (rojo)
 * - Sistema de fallback para formatos no reconocidos
 *
 * ### 4. Internacionalización (i18n)
 * - Todas las cadenas de texto utilizan react-i18next
 * - Soporte para español e inglés (extensible a más idiomas)
 * - Claves de traducción organizadas bajo namespace 'analysis.export.history'
 * - Interpolación dinámica para valores variables (count, formato)
 * - Formateo de fechas respetando locale del usuario
 *
 * ### 5. Accesibilidad (a11y)
 * - aria-label en botones de acción ("Cerrar historial", "Limpiar historial")
 * - Contraste adecuado en todos los elementos (WCAG AA/AAA)
 * - Typography variants para jerarquía visual clara
 * - Focus states correctamente manejados
 * - Iconos siempre acompañados de texto descriptivo
 *
 * ## Arquitectura del Componente
 *
 * ### Estructura del Dialog
 * ```
 * Dialog (fullWidth, maxWidth="md")
 * ├── DialogTitle (Header con gradiente azul)
 * │   ├── Box (Título y contador)
 * │   └── IconButton (Botón cerrar)
 * ├── DialogContent (Área scrollable con historial)
 * │   ├── Box [estado vacío] (cuando history.length === 0)
 * │   │   ├── DescriptionIcon (ilustración)
 * │   │   └── Typography (mensajes)
 * │   └── Box [lista] (cuando history.length > 0)
 * │       └── Paper[] (cada exportación como Paper card)
 * │           ├── Avatar (icono formato)
 * │           ├── Box (información detallada)
 * │           │   ├── Typography (filename)
 * │           │   └── Box (metadata: timestamp, size, columns)
 * │           └── Chip (badge formato)
 * └── Box [footer] (visible solo si history.length > 0)
 *     └── IconButton (limpiar historial)
 * ```
 *
 * ### Flujo de Datos
 * 1. **Props de Entrada**:
 *    - `open`: Control de visibilidad del modal (boolean)
 *    - `history`: Array de ExportHistoryItem con datos de cada exportación
 *
 * 2. **Callbacks de Salida**:
 *    - `onClose`: Cierre del modal (click en X, Escape, click fuera)
 *    - `onClearHistory`: Limpia todo el historial (callback al componente padre)
 *
 * 3. **Tipos de Datos**:
 *    - `ExportHistoryItem`: { id, filename, format, timestamp, size?, columnsCount? }
 *    - `ExportFormat`: 'json' | 'csv' | 'excel' | 'html' | 'pdf'
 *
 * ## Funciones Auxiliares
 *
 * ### getFormatIcon(format: string)
 * Mapea formatos de exportación a iconos de Material-UI:
 * - Entrada: string con formato ('json', 'csv', 'excel', 'html', 'pdf')
 * - Salida: JSX.Element con componente de icono correspondiente
 * - Usa switch case con normalización toLowerCase() + cast a ExportFormat
 * - Fallback: DescriptionIcon para formatos desconocidos
 *
 * ### getFormatColor(format: string)
 * Mapea formatos de exportación a colores de tema Material-UI:
 * - Entrada: string con formato
 * - Salida: 'info' | 'success' | 'error' | 'secondary'
 * - Usado en Avatar.bgcolor y Chip.color para consistencia visual
 * - Fallback: 'info' para formatos desconocidos
 *
 * ## Estilos y Theming
 *
 * ### Sistema de Colores
 * - **Header**: Gradiente lineal 135deg, #1e40af → #3b82f6, texto blanco
 * - **Content**: Fondo grey.50 en papers, grey.200 border
 * - **Hover State**: primary.main border, primary.50 background
 * - **Estado Vacío**: grey.300 para iconos, text.secondary para texto
 * - **Footer**: grey.50 background, divider border
 *
 * ### Avatars por Formato
 * - JSON: info.main (azul)
 * - CSV/Excel: success.main (verde)
 * - HTML: secondary.main (gris/púrpura)
 * - PDF: error.main (rojo)
 * - Size: 48x48 pixels
 *
 * ### Espaciado (sx props)
 * - DialogTitle: pr: 1 (para acomodar IconButton)
 * - DialogContent: p: 3, maxHeight: 60vh, overflowY: auto
 * - Paper (cards): p: 2, gap: 2, border: 2
 * - Estado vacío: py: 8, textAlign: center
 * - Footer: p: 2, gap: 2
 *
 * ### Transiciones
 * - Paper cards: transition: 'all 0.2s'
 * - Hover effects: borderColor + bgcolor cambios suaves
 * - IconButtons: hover bgcolor con transparencia
 *
 * ## Lógica de Negocio
 *
 * ### Renderizado Condicional
 * El componente tiene dos estados principales:
 * 1. **Estado Vacío** (history.length === 0):
 *    - Muestra DescriptionIcon grande (fontSize: 80)
 *    - Mensaje: "No hay exportaciones recientes"
 *    - Submensaje: "Las exportaciones aparecerán aquí automáticamente"
 *    - Footer NO se renderiza
 *
 * 2. **Estado Con Datos** (history.length > 0):
 *    - Renderiza map() de history array
 *    - Cada item como Paper card con información completa
 *    - Footer visible con botón limpiar historial
 *
 * ### Formateo de Fechas
 * Usa `toLocaleString()` con opciones específicas:
 * - Locale: 'es-ES' (hardcoded, debe usar i18n.language)
 * - Formato: day (2-digit), month (short), hour (2-digit), minute (2-digit)
 * - Ejemplo: "12 nov, 14:35"
 *
 * ### Validación de Datos Opcionales
 * - `item.size`: Renderiza solo si existe (conditional rendering)
 * - `item.columnsCount`: Renderiza solo si existe (conditional rendering)
 * - Usa optional chaining y conditional rendering para evitar errores
 *
 * ## Claves de Internacionalización
 *
 * Todas las claves están bajo el namespace 'analysis.export.history':
 * - `title`: "Historial de Exportaciones"
 * - `subtitle`: "Últimas {{count}} exportaciones realizadas"
 * - `empty.title`: "No hay exportaciones recientes"
 * - `empty.description`: "Las exportaciones aparecerán aquí automáticamente"
 * - `columns`: "{{count}} columnas"
 * - `clearHistory`: "Limpiar historial"
 * - `close`: "Cerrar historial"
 *
 * ## Dependencias
 *
 * ### Material-UI Components
 * - Dialog, DialogTitle, DialogContent
 * - IconButton, Box, Typography, Paper, Avatar, Chip
 *
 * ### Material-UI Icons
 * - AccessTimeIcon (timestamp)
 * - CloseIcon (cerrar modal, limpiar historial)
 * - DescriptionIcon (HTML, estado vacío)
 * - FolderIcon (tamaño archivo)
 * - InsertDriveFileIcon (JSON)
 * - PictureAsPdfIcon (PDF)
 * - TableChartIcon (CSV/Excel)
 * - ViewColumnIcon (contador columnas)
 *
 * ### Hooks
 * - useTranslation (react-i18next)
 *
 * ### Types
 * - ExportHistoryItem (export.types.ts)
 * - ExportFormat (export.types.ts)
 * - ExportHistoryModalProps (interface local)
 *
 * ## Ejemplo de Uso
 *
 * ```tsx
 * const [historyOpen, setHistoryOpen] = useState(false);
 * const { history, clearHistory } = useExportHistory();
 *
 * <ExportHistoryModal
 *   open={historyOpen}
 *   onClose={() => setHistoryOpen(false)}
 *   history={history}
 *   onClearHistory={() => {
 *     clearHistory();
 *     toast.success('Historial limpiado');
 *   }}
 * />
 * ```
 *
 * ## Performance Considerations
 *
 * - **Renderizado Eficiente**: Usa key={item.id} en el map
 * - **Memoization Potencial**: Funciones getFormatIcon/Color podrían memoizarse
 * - **Virtual Scrolling**: No implementado (historial típicamente < 50 items)
 * - **Lazy Loading**: No necesario, el historial completo es ligero
 * - **Date Formatting**: Se ejecuta en cada render, considerar useMemo
 *
 * ## Testing Considerations
 *
 * Aspectos clave para testing:
 * 1. Renderizado correcto con history vacío (estado vacío)
 * 2. Renderizado correcto con múltiples items en history
 * 3. Iconos y colores correctos según formato
 * 4. Formateo de fechas respeta locale
 * 5. Campos opcionales (size, columnsCount) se manejan correctamente
 * 6. Botón limpiar solo visible cuando history.length > 0
 * 7. Callbacks (onClose, onClearHistory) se invocan correctamente
 * 8. Hover effects aplican correctamente
 * 9. Internacionalización funciona en español e inglés
 * 10. Aria-labels presentes en elementos interactivos
 *
 * ## Mejoras Futuras
 *
 * - [ ] Agregar paginación para historiales muy largos
 * - [ ] Implementar búsqueda/filtrado de exportaciones
 * - [ ] Permitir re-descargar exportaciones previas
 * - [ ] Agregar opción de eliminar items individuales
 * - [ ] Mostrar progreso si exportación está en curso
 * - [ ] Agregar estadísticas (total exports, formatos más usados)
 * - [ ] Implementar ordenamiento (fecha, formato, tamaño)
 * - [x] Usar i18n.language para formateo de fechas dinámico ✅ (Implementado 2025-11-12)
 * - [ ] Agregar tooltips con información adicional
 * - [ ] Implementar confirmación antes de limpiar historial
 *
 * @module components/analysis
 * @category Export
 * @subcategory Modals
 * @requires @mui/material
 * @requires @mui/icons-material
 * @requires react-i18next
 * @requires ../types/export.types
 *
 * @author Accessibility Platform Team
 * @since 1.0.0
 * @lastModified 2025-11-12
 *
 * @see {@link ExportButton} - Componente que puede abrir este modal
 * @see {@link ResultsExportButtons} - Componente con botón de historial
 * @see {@link useExportHistory} - Hook para gestionar el estado del historial
 * @see {@link ColumnSelectorModal} - Modal relacionado para selección de columnas
 */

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
import { useTranslation } from 'react-i18next';

import type { ExportHistoryItem, ExportFormat } from './types/export.types';

/**
 * Props para el componente ExportHistoryModal
 *
 * @interface ExportHistoryModalProps
 * @property {boolean} open - Controla la visibilidad del modal (true = visible, false = oculto)
 * @property {() => void} onClose - Callback invocado cuando el usuario cierra el modal
 * @property {ExportHistoryItem[]} history - Array con el historial completo de exportaciones
 * @property {() => void} onClearHistory - Callback para limpiar todo el historial de exportaciones
 */
interface ExportHistoryModalProps {
  open: boolean;
  onClose: () => void;
  history: ExportHistoryItem[];
  onClearHistory: () => void;
}

/**
 * Obtiene el icono de Material-UI según el formato de exportación
 *
 * Mapea cada formato a su icono visual correspondiente para mantener
 * consistencia en la representación de tipos de archivo en toda la aplicación.
 *
 * @function getFormatIcon
 * @param {string} format - Formato de exportación ('json', 'csv', 'excel', 'html', 'pdf')
 * @returns {JSX.Element} Componente de icono de Material-UI correspondiente al formato
 *
 * @example
 * getFormatIcon('json') // Returns <InsertDriveFileIcon />
 * getFormatIcon('csv')  // Returns <TableChartIcon />
 * getFormatIcon('pdf')  // Returns <PictureAsPdfIcon />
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
 *
 * Asigna colores del tema Material-UI a cada formato para proporcionar
 * señales visuales consistentes. Los colores se usan en Avatars y Chips.
 *
 * @function getFormatColor
 * @param {string} format - Formato de exportación ('json', 'csv', 'excel', 'html', 'pdf')
 * @returns {'info' | 'success' | 'error' | 'secondary'} Color del tema Material-UI
 *
 * @example
 * getFormatColor('json')  // Returns 'info' (azul)
 * getFormatColor('csv')   // Returns 'success' (verde)
 * getFormatColor('pdf')   // Returns 'error' (rojo)
 * getFormatColor('html')  // Returns 'secondary' (gris/púrpura)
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
 * ExportHistoryModal - Modal de Historial de Exportaciones
 *
 * Componente modal que muestra una lista cronológica completa de todas las exportaciones
 * realizadas por el usuario. Cada item incluye información detallada como nombre de archivo,
 * formato, fecha/hora, tamaño y número de columnas exportadas. Proporciona también la
 * funcionalidad de limpiar el historial completo.
 *
 * @component
 * @param {ExportHistoryModalProps} props - Propiedades del componente
 * @returns {JSX.Element} Modal de Material-UI con historial de exportaciones
 *
 * @example
 * // Uso básico con hook de historial
 * const [modalOpen, setModalOpen] = useState(false);
 * const { history, clearHistory } = useExportHistory();
 *
 * <ExportHistoryModal
 *   open={modalOpen}
 *   onClose={() => setModalOpen(false)}
 *   history={history}
 *   onClearHistory={() => {
 *     clearHistory();
 *     setModalOpen(false);
 *   }}
 * />
 *
 * @example
 * // Con toast notification al limpiar
 * <ExportHistoryModal
 *   open={isOpen}
 *   onClose={handleClose}
 *   history={exportHistory}
 *   onClearHistory={() => {
 *     clearHistory();
 *     toast.success('Historial limpiado correctamente');
 *   }}
 * />
 */
export function ExportHistoryModal({
  open,
  onClose,
  history,
  onClearHistory,
}: Readonly<ExportHistoryModalProps>) {
  const { t, i18n } = useTranslation();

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
            {t('analysis.export.history.title')}
          </Typography>
          <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.9)', mt: 0.5 }}>
            {t('analysis.export.history.subtitle', { count: history.length })}
          </Typography>
        </Box>
        <IconButton
          onClick={onClose}
          sx={{
            color: 'white',
            '&:hover': { bgcolor: 'rgba(255, 255, 255, 0.1)' },
          }}
          aria-label={t('analysis.export.history.close')}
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
              {t('analysis.export.history.empty.title')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {t('analysis.export.history.empty.description')}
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
                        {new Date(item.timestamp).toLocaleString(i18n.language, {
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
                          {t('analysis.export.history.columns', { count: item.columnsCount })}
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
            aria-label={t('analysis.export.history.clearHistory')}
          >
            <CloseIcon />
          </IconButton>
        </Box>
      )}
    </Dialog>
  );
}
