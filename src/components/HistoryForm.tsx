/**
 * @fileoverview Componente de presentación para el historial de análisis de accesibilidad
 * @module components/HistoryForm
 *
 * @description
 * Componente React que renderiza una tabla interactiva con el historial completo de análisis
 * de accesibilidad realizados. Proporciona funcionalidades de búsqueda en tiempo real,
 * visualización de detalles y navegación a resultados completos.
 *
 * @features
 * - 🔍 Búsqueda en tiempo real por ID, URL, fecha y herramienta
 * - 📊 Visualización de estadísticas clave (violaciones, duración, estado)
 * - 🎨 Estados visuales: loading, error, vacío, sin resultados
 * - 🌐 Internacionalización completa (i18next)
 * - 📱 Diseño responsivo con Material-UI
 * - ⚡ Optimización con useMemo para filtrado
 * - 🔗 Navegación a detalles con React Router
 *
 * @architecture
 * - **Props Interface**: HistoryFormProps (analyses, isLoading, error, onRetry)
 * - **State Management**: useState para búsqueda local
 * - **Performance**: useMemo para filtrado eficiente de datos
 * - **Navigation**: useNavigate de React Router para navegación
 * - **i18n**: useTranslation para textos multiidioma
 *
 * @dataFlow
 * 1. Parent (History.tsx) obtiene datos con useAnalysesByUser hook
 * 2. Props son pasadas a HistoryForm (analyses, isLoading, error)
 * 3. useMemo filtra analyses según searchTerm
 * 4. Renderiza tabla con filteredAnalyses
 * 5. Click en "Ver" navega a /analysis/results/:id
 *
 * @columns
 * - ID: Identificador único con badge circular elegante
 * - Fecha: Timestamp formateado (DD/MM/YYYY HH:mm:ss) con icono Schedule
 * - Contenido: Emoji + texto (🌐 URL o 📄 HTML) con colores distintivos
 * - Herramienta: Chip colorido con bordes redondeados
 * - WCAG: Chip outlined con versión y nivel (ej: 2.1 AA)
 * - Duración: Chip con icono Schedule y formato legible (ms/segundos)
 * - Violaciones: Chip con icono dinámico (TrendingUp si >0, CheckCircle si =0) y color
 * - Estado: Icono + Chip con color según estado (success, warning, error)
 * - Acciones: Botón elevado moderno con sombra y efecto hover
 *
 * @utilities
 * - formatDate: Convierte ISO string a formato español legible
 * - getToolLabel: Mapea código de herramienta a nombre legible
 * - getToolColor: Retorna color Material-UI según herramienta
 * - mapStatus: Normaliza estados del backend a estados visuales
 * - getStatusIcon: Retorna icono Material-UI según estado
 * - getStatusColor: Retorna color de Chip según estado
 * - getTotalViolations: Suma violaciones de Axe-core y Equal Access
 * - formatDuration: Convierte milisegundos a "150ms" o "5.2s"
 *
 * @components
 * - TableSkeleton: Placeholder animado durante carga (5 filas)
 * - HistoryForm: Componente principal exportado
 *
 * @states
 * - **Loading**: Muestra skeleton con animación
 * - **Error**: Muestra icono error + mensaje + botón reintentar
 * - **Empty**: Muestra imagen vacía + mensaje + botón "Realizar análisis"
 * - **No Results**: Muestra icono búsqueda + mensaje + botón "Limpiar búsqueda"
 * - **Success**: Muestra tabla con datos + barra búsqueda + info footer
 *
 * @i18n Translation Keys
 * - history.error.title
 * - history.error.message
 * - history.error.retry
 * - history.empty.title
 * - history.empty.message
 * - history.empty.action
 * - history.search.placeholder
 * - history.table.id
 * - history.table.date
 * - history.table.url
 * - history.table.tool
 * - history.table.wcag
 * - history.table.duration
 * - history.table.violations
 * - history.table.summary
 * - history.table.status
 * - history.table.actions
 * - history.status.success
 * - history.status.warning
 * - history.status.error
 * - history.actions.view
 * - history.noResults
 * - history.noResultsDesc
 * - history.clearSearch
 * - history.info.title
 * - history.info.description
 *
 * @example
 * ```tsx
 * import { HistoryForm } from '@/components/HistoryForm';
 * import { useAnalysesByUser } from '@/hooks/useAnalysis';
 *
 * const History = () => {
 *   const { data, isLoading, error, refetch } = useAnalysesByUser();
 *
 *   return (
 *     <HistoryForm
 *       analyses={data?.analyses || []}
 *       isLoading={isLoading}
 *       error={error}
 *       onRetry={refetch}
 *     />
 *   );
 * };
 * ```
 *
 * @see {@link https://mui.com/material-ui/react-table/ Material-UI Table}
 * @see {@link https://react.i18next.com/ react-i18next}
 * @see {@link https://reactrouter.com/en/main React Router}
 *
 * @author AccessibilityApp Team
 * @version 2.0.0
 * @since 1.0.0
 * @lastModified 2025-11-11
 *
 * @dependencies
 * - @mui/material: Componentes UI
 * - @mui/icons-material: Iconos
 * - react-i18next: Internacionalización
 * - react-router-dom: Navegación
 * - @/types/analysis.types: Tipos TypeScript
 */

import CheckCircle from '@mui/icons-material/CheckCircle';
import Error from '@mui/icons-material/Error';
import Schedule from '@mui/icons-material/Schedule';
import SearchIcon from '@mui/icons-material/Search';
import TrendingUp from '@mui/icons-material/TrendingUp';
import Visibility from '@mui/icons-material/Visibility';
import Warning from '@mui/icons-material/Warning';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Skeleton from '@mui/material/Skeleton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import type { CompleteAnalysis } from '@/types/analysis.types';

// ===============================
// TIPOS
// ===============================

/**
 * Props para el componente HistoryForm
 * @interface HistoryFormProps
 * @property {CompleteAnalysis[]} analyses - Array de análisis completos obtenidos del backend
 * @property {boolean} isLoading - Indica si los datos están siendo cargados
 * @property {Error | null} error - Error de carga si existe, null en caso contrario
 * @property {(() => void) | undefined} onRetry - Callback opcional para reintentar la carga tras error
 */
interface HistoryFormProps {
  analyses: CompleteAnalysis[];
  isLoading: boolean;
  error: Error | null;
  onRetry?: () => void;
}

/**
 * Estados posibles de un análisis
 * @typedef {'success' | 'warning' | 'error'} AnalysisStatus
 */
type AnalysisStatus = 'success' | 'warning' | 'error';

/**
 * Colores válidos para componentes Chip de Material-UI
 * @typedef ChipColor
 */
type ChipColor = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';

// ===============================
// UTILIDADES
// ===============================

/**
 * Formatea una fecha ISO 8601 a formato español legible
 * @function formatDate
 * @param {string} isoDate - Fecha en formato ISO 8601 (ej: "2024-01-15T10:30:00Z")
 * @returns {string} Fecha formateada (ej: "15/01/2024, 10:30:00")
 * @example
 * formatDate("2024-01-15T10:30:00Z") // "15/01/2024, 10:30:00"
 */
const formatDate = (isoDate: string): string => {
  const date = new Date(isoDate);
  return date.toLocaleString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

/**
 * Obtiene el nombre legible de la herramienta de análisis
 * @function getToolLabel
 * @param {string} tool - Código de herramienta del backend ('axecore', 'equalaccess', 'both')
 * @returns {string} Nombre formateado de la herramienta
 * @example
 * getToolLabel('axecore') // "Axe-core"
 * getToolLabel('both') // "Ambas"
 */
const getToolLabel = (tool: string): string => {
  const toolMap: Record<string, string> = {
    axecore: 'Axe-core',
    equalaccess: 'Equal Access',
    both: 'Ambas',
  };
  return toolMap[tool] || tool;
};

/**
 * Obtiene el color de Chip apropiado según la herramienta
 * @function getToolColor
 * @param {string} tool - Código de herramienta ('axecore', 'equalaccess', 'both')
 * @returns {ChipColor} Color de Material-UI para el Chip
 * @example
 * getToolColor('axecore') // 'primary'
 * getToolColor('both') // 'info'
 */
const getToolColor = (tool: string): ChipColor => {
  const colorMap: Record<string, ChipColor> = {
    axecore: 'primary',
    equalaccess: 'secondary',
    both: 'info',
  };
  return colorMap[tool] || 'default';
};

/**
 * Mapea el status del backend a estados visuales normalizados
 * @function mapStatus
 * @param {string} status - Estado del backend (case-insensitive)
 * @returns {AnalysisStatus} Estado normalizado para UI
 * @description
 * Normaliza diferentes variantes de estados del backend a 3 estados visuales:
 * - success: 'success', 'completed'
 * - warning: 'warning'
 * - error: 'error', 'failed'
 * @example
 * mapStatus('COMPLETED') // 'success'
 * mapStatus('Failed') // 'error'
 */
const mapStatus = (status: string): AnalysisStatus => {
  const statusMap: Record<string, AnalysisStatus> = {
    success: 'success',
    completed: 'success',
    warning: 'warning',
    error: 'error',
    failed: 'error',
  };
  return statusMap[status.toLowerCase()] || 'success';
};

/**
 * Obtiene el icono Material-UI apropiado según el estado
 * @function getStatusIcon
 * @param {AnalysisStatus} status - Estado del análisis
 * @returns {JSX.Element} Componente de icono con estilo y color
 * @example
 * getStatusIcon('success') // <CheckCircle color="success" />
 * getStatusIcon('error') // <Error color="error" />
 */
const getStatusIcon = (status: AnalysisStatus) => {
  switch (status) {
    case 'success':
      return <CheckCircle sx={{ color: 'success.main', fontSize: 20 }} />;
    case 'warning':
      return <Warning sx={{ color: 'warning.main', fontSize: 20 }} />;
    case 'error':
      return <Error sx={{ color: 'error.main', fontSize: 20 }} />;
  }
};

/**
 * Obtiene el color de Chip apropiado según el estado
 * @function getStatusColor
 * @param {AnalysisStatus} status - Estado del análisis
 * @returns {ChipColor} Color de Material-UI para el Chip
 * @example
 * getStatusColor('success') // 'success'
 * getStatusColor('warning') // 'warning'
 */
const getStatusColor = (status: AnalysisStatus): ChipColor => {
  switch (status) {
    case 'success':
      return 'success';
    case 'warning':
      return 'warning';
    case 'error':
      return 'error';
  }
};

/**
 * Calcula el total de violaciones sumando ambas herramientas
 * @function getTotalViolations
 * @param {CompleteAnalysis} analysis - Objeto de análisis completo
 * @returns {number} Suma de violaciones de Axe-core y Equal Access
 * @description
 * Suma las violaciones detectadas por ambas herramientas.
 * Maneja valores null/undefined tratándolos como 0.
 * @example
 * getTotalViolations({ axeViolations: 5, eaViolations: 3 }) // 8
 * getTotalViolations({ axeViolations: null, eaViolations: 2 }) // 2
 */
const getTotalViolations = (analysis: CompleteAnalysis): number => {
  return (analysis.axeViolations || 0) + (analysis.eaViolations || 0);
};

/**
 * Formatea la duración en milisegundos a formato legible
 * @function formatDuration
 * @param {number | null} durationMs - Duración en milisegundos
 * @returns {string} Duración formateada con unidad apropiada
 * @description
 * Convierte milisegundos a formato legible:
 * - < 1000ms: Muestra en milisegundos (ej: "150ms")
 * - >= 1000ms: Muestra en segundos con 1 decimal (ej: "5.2s")
 * - null/undefined: Retorna "N/A"
 * @example
 * formatDuration(150) // "150ms"
 * formatDuration(5234) // "5.2s"
 * formatDuration(null) // "N/A"
 */
const formatDuration = (durationMs: number | null): string => {
  if (!durationMs) return 'N/A';

  if (durationMs < 1000) {
    return `${durationMs}ms`;
  }

  const seconds = (durationMs / 1000).toFixed(1);
  return `${seconds}s`;
};

// ===============================
// COMPONENTE SKELETON
// ===============================

// ===============================
// COMPONENTE SKELETON
// ===============================

/**
 * Componente de carga (skeleton) para la tabla
 * @component TableSkeleton
 * @returns {JSX.Element} 5 filas de skeleton con 9 celdas cada una
 * @description
 * Muestra un placeholder animado mientras se cargan los datos.
 * Mantiene la estructura de 9 columnas de la tabla real.
 * @example
 * <TableBody>
 *   {isLoading ? <TableSkeleton /> : <ActualTableRows />}
 * </TableBody>
 */
const TableSkeleton = () => (
  <TableBody>
    {[1, 2, 3, 4, 5].map(index => (
      <TableRow key={index}>
        <TableCell>
          <Skeleton width={60} />
        </TableCell>
        <TableCell>
          <Skeleton width={150} />
        </TableCell>
        <TableCell>
          <Skeleton width={200} />
        </TableCell>
        <TableCell>
          <Skeleton width={100} />
        </TableCell>
        <TableCell>
          <Skeleton width={80} />
        </TableCell>
        <TableCell>
          <Skeleton width={80} />
        </TableCell>
        <TableCell>
          <Skeleton width={60} />
        </TableCell>
        <TableCell>
          <Skeleton width={100} />
        </TableCell>
        <TableCell>
          <Skeleton width={80} />
        </TableCell>
      </TableRow>
    ))}
  </TableBody>
);

// ===============================
// COMPONENTE PRINCIPAL
// ===============================

/**
 * Componente principal de historial de análisis
 * @component HistoryForm
 * @param {HistoryFormProps} props - Props del componente
 * @returns {JSX.Element} Tabla de historial con búsqueda y estados
 *
 * @description
 * Componente de presentación que renderiza el historial completo de análisis.
 * Maneja 4 estados principales: loading, error, empty, y success con datos.
 *
 * @features
 * - Búsqueda en tiempo real con filtrado por ID, URL, fecha y herramienta
 * - Skeleton loader durante carga inicial
 * - Estado de error con botón de reintentar
 * - Estado vacío con navegación a crear análisis
 * - Tabla completa con 10 columnas de información
 * - Navegación a detalles del análisis
 * - Footer con información de resultados filtrados
 *
 * @dependencies
 * - useTranslation: Para internacionalización
 * - useNavigate: Para navegación entre rutas
 * - useState: Para estado local de búsqueda
 * - useMemo: Para optimizar filtrado de datos
 *
 * @example
 * ```tsx
 * <HistoryForm
 *   analyses={analysisData}
 *   isLoading={false}
 *   error={null}
 *   onRetry={() => refetch()}
 * />
 * ```
 */
export const HistoryForm = ({ analyses, isLoading, error, onRetry }: HistoryFormProps) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');

  // Filtrado de análisis
  const filteredAnalyses = useMemo(() => {
    if (!searchTerm.trim()) return analyses;

    const term = searchTerm.toLowerCase();
    return analyses.filter(
      analysis =>
        analysis.id.toString().includes(term) ||
        analysis.contentType?.toLowerCase().includes(term) ||
        (analysis.contentType === 'url' ? 'url' : 'html').includes(term) ||
        analysis.sourceUrl?.toLowerCase().includes(term) ||
        formatDate(analysis.dateAnalysis).toLowerCase().includes(term) ||
        getToolLabel(analysis.toolUsed).toLowerCase().includes(term),
    );
  }, [analyses, searchTerm]);

  // Navegación a detalles del análisis
  const handleViewDetails = (id: number) => {
    navigate(`/analysis/results/${id}`);
  };

  // Renderizado de estado de error
  if (error) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 8,
          gap: 2,
        }}
      >
        <Error sx={{ fontSize: 64, color: 'error.main' }} />
        <Typography variant="h5" color="error" gutterBottom>
          {t('history.error.title', 'Error al cargar el historial')}
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          textAlign="center"
          sx={{ maxWidth: 500 }}
        >
          {error.message ||
            t(
              'history.error.message',
              'No se pudo obtener el historial de análisis. Por favor, intenta nuevamente.',
            )}
        </Typography>
        {onRetry && (
          <Button variant="contained" onClick={onRetry} sx={{ mt: 2 }}>
            {t('history.error.retry', 'Reintentar')}
          </Button>
        )}
      </Box>
    );
  }

  // Renderizado de estado vacío (sin análisis)
  if (!isLoading && analyses.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          py: 8,
          gap: 2,
        }}
      >
        <Box
          component="img"
          src="/empty-state.svg"
          alt="No analyses"
          sx={{ width: 200, height: 200, opacity: 0.5, mb: 2 }}
          onError={e => {
            // Fallback si no existe la imagen
            e.currentTarget.style.display = 'none';
          }}
        />
        <Typography variant="h5" color="text.secondary" gutterBottom>
          {t('history.empty.title', 'No tienes análisis guardados')}
        </Typography>
        <Typography
          variant="body1"
          color="text.secondary"
          textAlign="center"
          sx={{ maxWidth: 500 }}
        >
          {t(
            'history.empty.message',
            'Realiza tu primer análisis de accesibilidad para comenzar a construir tu historial.',
          )}
        </Typography>
        <Button variant="contained" onClick={() => navigate('/analysis')} sx={{ mt: 2 }}>
          {t('history.empty.action', 'Realizar análisis')}
        </Button>
      </Box>
    );
  }

  return (
    <>
      {/* Barra de búsqueda mejorada */}
      <Box sx={{ mb: 4 }}>
        <TextField
          fullWidth
          placeholder={t(
            'history.search.placeholder',
            'Buscar por ID, URL, fecha o herramienta...',
          )}
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          disabled={isLoading}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: 'primary.main' }} />
                </InputAdornment>
              ),
            },
          }}
          sx={{
            maxWidth: 600,
            '& .MuiOutlinedInput-root': {
              borderRadius: 3,
              backgroundColor: 'background.paper',
              transition: 'all 0.3s ease',
              '&:hover': {
                backgroundColor: 'action.hover',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
              },
              '&.Mui-focused': {
                backgroundColor: 'background.paper',
                boxShadow: '0 4px 12px rgba(0,0,0,0.12)',
              },
            },
          }}
        />
      </Box>

      {/* Tabla de resultados con diseño elegante y responsive */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider',
          overflowX: 'auto',
          overflowY: 'hidden',
          boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
          width: '100%',
          maxWidth: '100%',
          // Ocultar scrollbar hasta que sea necesaria
          '&::-webkit-scrollbar': {
            height: 8,
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: 'transparent',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: 'rgba(0,0,0,0.2)',
            borderRadius: 4,
            '&:hover': {
              backgroundColor: 'rgba(0,0,0,0.3)',
            },
          },
        }}
      >
        <Table sx={{ minWidth: 950, tableLayout: 'auto' }}>
          <TableHead>
            <TableRow
              sx={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                '& .MuiTableCell-root': {
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase',
                  borderBottom: 'none',
                  py: 2,
                  whiteSpace: 'nowrap',
                },
              }}
            >
              <TableCell sx={{ minWidth: 60 }}>{t('history.table.id', 'ID')}</TableCell>
              <TableCell sx={{ minWidth: 160 }}>{t('history.table.date', 'Fecha')}</TableCell>
              <TableCell sx={{ minWidth: 100 }} align="center">
                {t('history.table.content', 'Contenido')}
              </TableCell>
              <TableCell sx={{ minWidth: 140 }}>{t('history.table.tool', 'Herramienta')}</TableCell>
              <TableCell sx={{ minWidth: 100 }}>{t('history.table.wcag', 'WCAG')}</TableCell>
              <TableCell align="center" sx={{ minWidth: 120 }}>
                {t('history.table.duration', 'Duración')}
              </TableCell>
              <TableCell align="center" sx={{ minWidth: 120 }}>
                {t('history.table.violations', 'Violaciones')}
              </TableCell>
              <TableCell>{t('history.table.status', 'Estado')}</TableCell>
              <TableCell align="center">{t('history.table.actions', 'Acciones')}</TableCell>
            </TableRow>
          </TableHead>

          {isLoading ? (
            <TableSkeleton />
          ) : (
            <TableBody>
              {filteredAnalyses.map((analysis, index) => {
                const status = mapStatus(analysis.status);
                const totalViolations = getTotalViolations(analysis);

                return (
                  <TableRow
                    key={analysis.id}
                    sx={{
                      '&:hover': {
                        backgroundColor: 'action.hover',
                        transform: 'scale(1.002)',
                        transition: 'all 0.2s ease-in-out',
                      },
                      '& td': {
                        borderBottom: '1px solid',
                        borderColor: 'divider',
                      },
                      animation: `fadeIn 0.3s ease-in-out ${index * 0.05}s both`,
                      '@keyframes fadeIn': {
                        '0%': { opacity: 0, transform: 'translateY(10px)' },
                        '100%': { opacity: 1, transform: 'translateY(0)' },
                      },
                    }}
                  >
                    {/* ID con badge circular */}
                    <TableCell>
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 36,
                          height: 36,
                          borderRadius: '50%',
                          backgroundColor: 'primary.main',
                          color: 'white',
                          fontWeight: 'bold',
                          fontSize: '0.875rem',
                        }}
                      >
                        {analysis.id}
                      </Box>
                    </TableCell>

                    {/* Fecha con icono */}
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Schedule sx={{ fontSize: 16, color: 'text.secondary' }} />
                        <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>
                          {formatDate(analysis.dateAnalysis)}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Contenido con emojis elegantes */}
                    <TableCell align="center">
                      <Box
                        sx={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 1,
                          px: 1.5,
                          py: 0.5,
                          borderRadius: 1.5,
                          bgcolor:
                            analysis.contentType === 'url'
                              ? 'rgba(33, 150, 243, 0.12)'
                              : 'rgba(156, 39, 176, 0.12)',
                          border: '1px solid',
                          borderColor:
                            analysis.contentType === 'url'
                              ? 'rgba(33, 150, 243, 0.3)'
                              : 'rgba(156, 39, 176, 0.3)',
                          transition: 'all 0.2s ease',
                          '&:hover': {
                            transform: 'scale(1.05)',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                          },
                        }}
                        title={
                          analysis.contentType === 'url'
                            ? analysis.sourceUrl || 'URL'
                            : 'Código HTML'
                        }
                      >
                        <Box
                          component="span"
                          sx={{
                            fontSize: '1.25rem',
                            lineHeight: 1,
                          }}
                        >
                          {analysis.contentType === 'url' ? '🌐' : '📄'}
                        </Box>
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            fontSize: '0.813rem',
                            color:
                              analysis.contentType === 'url'
                                ? 'rgba(25, 118, 210, 1)'
                                : 'rgba(123, 31, 162, 1)',
                          }}
                        >
                          {analysis.contentType === 'url' ? 'URL' : 'HTML'}
                        </Typography>
                      </Box>
                    </TableCell>

                    {/* Herramienta con chip moderno */}
                    <TableCell>
                      <Chip
                        label={getToolLabel(analysis.toolUsed)}
                        color={getToolColor(analysis.toolUsed)}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          borderRadius: 2,
                          textTransform: 'capitalize',
                        }}
                      />
                    </TableCell>

                    {/* WCAG con badge */}
                    <TableCell>
                      <Chip
                        label={`${analysis.wcagVersion} ${analysis.wcagLevel}`}
                        size="small"
                        variant="outlined"
                        sx={{
                          borderRadius: 1.5,
                          fontWeight: 500,
                          borderWidth: 2,
                        }}
                      />
                    </TableCell>

                    {/* Duración con icono */}
                    <TableCell align="center">
                      <Chip
                        icon={<Schedule sx={{ fontSize: 16 }} />}
                        label={formatDuration(analysis.durationMs)}
                        size="small"
                        variant="outlined"
                        sx={{
                          fontFamily: 'monospace',
                          fontWeight: 500,
                        }}
                      />
                    </TableCell>

                    {/* Violaciones con icono dinámico */}
                    <TableCell align="center">
                      <Chip
                        icon={
                          totalViolations > 0 ? (
                            <TrendingUp sx={{ fontSize: 16 }} />
                          ) : (
                            <CheckCircle sx={{ fontSize: 16 }} />
                          )
                        }
                        label={totalViolations}
                        color={totalViolations > 0 ? 'error' : 'success'}
                        size="small"
                        sx={{
                          fontWeight: 'bold',
                          minWidth: 60,
                          boxShadow: totalViolations > 0 ? '0 2px 8px rgba(244,67,54,0.3)' : 'none',
                        }}
                      />
                    </TableCell>

                    {/* Estado con diseño elegante */}
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getStatusIcon(status)}
                        <Chip
                          label={t(`history.status.${status}`, status)}
                          color={getStatusColor(status)}
                          size="small"
                          sx={{
                            fontWeight: 500,
                            textTransform: 'capitalize',
                          }}
                        />
                      </Box>
                    </TableCell>

                    {/* Acciones con botón moderno */}
                    <TableCell align="center">
                      <Button
                        variant="contained"
                        color="primary"
                        startIcon={<Visibility />}
                        onClick={() => handleViewDetails(analysis.id)}
                        size="small"
                        sx={{
                          borderRadius: 2,
                          textTransform: 'none',
                          fontWeight: 600,
                          px: 2,
                          boxShadow: '0 2px 8px rgba(102,126,234,0.3)',
                          '&:hover': {
                            boxShadow: '0 4px 12px rgba(102,126,234,0.5)',
                            transform: 'translateY(-2px)',
                          },
                          transition: 'all 0.2s ease',
                        }}
                      >
                        {t('history.actions.view', 'Ver')}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          )}
        </Table>
      </TableContainer>

      {/* Mensaje cuando no hay resultados de búsqueda */}
      {!isLoading && filteredAnalyses.length === 0 && analyses.length > 0 && (
        <Box sx={{ textAlign: 'center', py: 6 }}>
          <SearchIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            {t('history.noResults', 'No se encontraron resultados')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {t(
              'history.noResultsDesc',
              'Prueba con diferentes términos de búsqueda o limpia el filtro.',
            )}
          </Typography>
          <Button variant="outlined" onClick={() => setSearchTerm('')} sx={{ mt: 2 }}>
            {t('history.clearSearch', 'Limpiar búsqueda')}
          </Button>
        </Box>
      )}

      {/* Información adicional con mejor contraste */}
      {!isLoading && filteredAnalyses.length > 0 && (
        <Box
          sx={{
            mt: 3,
            p: 2.5,
            bgcolor: theme =>
              theme.palette.mode === 'dark' ? 'rgba(102, 126, 234, 0.15)' : 'primary.50',
            borderRadius: 2,
            border: '1px solid',
            borderColor: theme =>
              theme.palette.mode === 'dark' ? 'rgba(102, 126, 234, 0.3)' : 'primary.200',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          }}
        >
          <Typography
            variant="body2"
            sx={{
              color: theme =>
                theme.palette.mode === 'dark' ? 'rgba(255, 255, 255, 0.9)' : 'text.primary',
              fontWeight: 500,
            }}
          >
            <Box component="span" sx={{ fontWeight: 700, mr: 0.5 }}>
              {t('history.info.title', 'Información:')}
            </Box>
            {t(
              'history.info.description',
              'Mostrando {{count}} análisis. Haz clic en "Ver" para consultar los detalles completos.',
              { count: filteredAnalyses.length },
            )}
          </Typography>
        </Box>
      )}
    </>
  );
};
