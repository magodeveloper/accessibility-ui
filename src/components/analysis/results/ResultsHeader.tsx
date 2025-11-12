/**
 * @fileoverview Header elegante para visualización de resultados de análisis
 *
 * @module components/analysis/results/ResultsHeader
 * @description
 * Componente que muestra el header de la página de resultados con:
 * - Breadcrumbs con navegación
 * - Título principal con icono
 * - Metadata chips (fecha, herramienta, duración)
 * - Alert de estado (realtime/session/fetch)
 * - Botón de navegación "Volver"
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2025-11-11
 */

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AssessmentIcon from '@mui/icons-material/Assessment';
import HomeIcon from '@mui/icons-material/Home';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import { Alert, Box, Breadcrumbs, Button, Chip, Link, Stack, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';

interface ResultsHeaderProps {
  /** ID del análisis (null para flujo tiempo real) */
  analysisId: number | null;
  /** URL analizada */
  sourceUrl: string;
  /** Fecha del análisis (ISO string) */
  dateAnalysis: string;
  /** Herramienta utilizada */
  toolUsed: string;
  /** Duración en milisegundos */
  durationMs: number | null;
  /** Origen de los datos */
  dataSource: 'realtime' | 'session' | 'fetch' | null;
  /** Si el usuario es anónimo */
  isAnonymous?: boolean;
}

/**
 * Formatea la duración en formato legible
 */
function formatDuration(ms: number | null): string {
  if (!ms) return 'N/A';
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
}

/**
 * Formatea la fecha en formato español
 */
function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formatea el nombre de la herramienta
 */
function formatToolName(tool: string): string {
  const toolNames: Record<string, string> = {
    axecore: 'Axe-core',
    'equal-access': 'IBM Equal Access',
    both: 'Axe-core + IBM Equal Access',
  };
  return toolNames[tool] || tool;
}

/**
 * Header elegante para resultados de análisis con Material-UI.
 *
 * Características:
 * - Breadcrumbs con navegación intuitiva
 * - Título con icono y animación
 * - Metadata chips responsive
 * - Alert contextual según origen de datos
 * - Botón "Volver" con icono
 *
 * @example
 * ```tsx
 * <ResultsHeader
 *   analysisId={123}
 *   sourceUrl="https://example.com"
 *   dateAnalysis="2025-11-11T10:30:00Z"
 *   toolUsed="axecore"
 *   durationMs={2500}
 *   dataSource="fetch"
 * />
 * ```
 */
export function ResultsHeader({
  analysisId,
  sourceUrl,
  dateAnalysis,
  toolUsed,
  durationMs,
  dataSource,
  isAnonymous = false,
}: Readonly<ResultsHeaderProps>) {
  const navigate = useNavigate();
  const isRealTimeFlow = !analysisId;

  return (
    <Box>
      {/* Breadcrumbs */}
      <Breadcrumbs
        separator={<NavigateNextIcon fontSize="small" />}
        aria-label="breadcrumb"
        sx={{ mb: 2 }}
      >
        <Link
          underline="hover"
          color="inherit"
          href="/"
          onClick={e => {
            e.preventDefault();
            navigate('/');
          }}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            '&:hover': { color: 'primary.main' },
          }}
        >
          <HomeIcon fontSize="small" />
          Inicio
        </Link>
        <Link
          underline="hover"
          color="inherit"
          href={isRealTimeFlow ? '/analysis' : '/history'}
          onClick={e => {
            e.preventDefault();
            navigate(isRealTimeFlow ? '/analysis' : '/history');
          }}
          sx={{ '&:hover': { color: 'primary.main' } }}
        >
          {isRealTimeFlow ? 'Análisis' : 'Historial'}
        </Link>
        <Typography color="text.primary">
          {isRealTimeFlow ? 'Resultados' : `Análisis #${analysisId}`}
        </Typography>
      </Breadcrumbs>

      {/* Botón Volver */}
      <Button
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(isRealTimeFlow ? '/analysis' : '/history')}
        sx={{
          mb: 2,
          textTransform: 'none',
          fontWeight: 500,
        }}
        variant="outlined"
        size="medium"
      >
        {isRealTimeFlow ? 'Volver a Análisis' : 'Volver al Historial'}
      </Button>

      {/* Título Principal */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          mb: 2,
        }}
      >
        <AssessmentIcon
          sx={{
            fontSize: 48,
            color: 'primary.main',
            animation: 'pulse 2s infinite',
            '@keyframes pulse': {
              '0%, 100%': { opacity: 1 },
              '50%': { opacity: 0.7 },
            },
          }}
        />
        <Box>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontWeight: 700,
              background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {isRealTimeFlow ? 'Resultados del Análisis' : `Análisis #${analysisId}`}
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
            {sourceUrl}
          </Typography>
        </Box>
      </Box>

      {/* Metadata Chips */}
      <Stack
        direction="row"
        spacing={1}
        sx={{
          flexWrap: 'wrap',
          gap: 1,
          mb: 2,
        }}
      >
        <Chip label={formatDate(dateAnalysis)} size="medium" color="default" variant="outlined" />
        <Chip label={formatToolName(toolUsed)} size="medium" color="primary" variant="filled" />
        <Chip
          label={`Duración: ${formatDuration(durationMs)}`}
          size="medium"
          color="secondary"
          variant="outlined"
        />
      </Stack>

      {/* Alert de Estado */}
      {dataSource === 'realtime' && (
        <Alert severity="info" sx={{ mb: 3 }}>
          🚀 Resultados en tiempo real -{' '}
          {isAnonymous ? 'No guardados (usuario anónimo)' : 'Guardados en base de datos'}
        </Alert>
      )}
      {dataSource === 'session' && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          💾 Resultados recuperados de caché local (usuario anónimo)
        </Alert>
      )}
      {dataSource === 'fetch' && (
        <Alert severity="success" sx={{ mb: 3 }}>
          📊 Resultados cargados desde el historial
        </Alert>
      )}
    </Box>
  );
}
