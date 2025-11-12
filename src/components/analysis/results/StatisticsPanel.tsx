/**
 * @fileoverview Panel de estadísticas para resultados de análisis de accesibilidad
 *
 * @module components/analysis/results/StatisticsPanel
 * @description
 * Componente que muestra las estadísticas completas del análisis:
 * - Información general (URL, fecha, herramienta, duración, WCAG)
 * - Métricas de Axe-core (violations, passes, incomplete, needs review)
 * - Métricas de IBM Equal Access (violations, passes, incomplete, needs review)
 * - Resumen ejecutivo del análisis
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2025-11-11
 */

import {
  Box,
  Card,
  CardContent,
  Chip,
  Divider,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';

interface StatisticsPanelProps {
  /** Fecha del análisis */
  dateAnalysis: string;
  /** URL analizada */
  sourceUrl: string;
  /** Herramienta utilizada */
  toolUsed: string;
  /** Duración en milisegundos */
  durationMs: number | null;
  /** Versión WCAG */
  wcagVersion: string;
  /** Nivel WCAG */
  wcagLevel: string;
  /** Estado del análisis */
  status: string;
  /** Resumen del resultado */
  summaryResult: string;
  /** Métricas de Axe-core */
  axeMetrics?: {
    violations: number | null;
    passes: number | null;
    incomplete: number | null;
    needsReview: number | null;
  };
  /** Métricas de Equal Access */
  eaMetrics?: {
    violations: number | null;
    passes: number | null;
    incomplete: number | null;
    needsReview: number | null;
  };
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
 * Panel de estadísticas elegante para resultados de análisis.
 *
 * Características:
 * - Card de información general con diseño limpio
 * - Tablas de métricas por herramienta
 * - Chips con colores semánticos
 * - Resumen ejecutivo destacado
 * - Layout responsive
 *
 * @example
 * ```tsx
 * <StatisticsPanel
 *   dateAnalysis="2025-11-11T10:30:00Z"
 *   sourceUrl="https://example.com"
 *   toolUsed="both"
 *   durationMs={2500}
 *   wcagVersion="2.1"
 *   wcagLevel="AA"
 *   status="completed"
 *   summaryResult="Se encontraron 15 violaciones críticas..."
 *   axeMetrics={{ violations: 15, passes: 120, incomplete: 5, needsReview: 3 }}
 *   eaMetrics={{ violations: 12, passes: 115, incomplete: 8, needsReview: 2 }}
 * />
 * ```
 */
export function StatisticsPanel({
  dateAnalysis,
  sourceUrl,
  toolUsed,
  durationMs,
  wcagVersion,
  wcagLevel,
  status,
  summaryResult,
  axeMetrics,
  eaMetrics,
}: Readonly<StatisticsPanelProps>) {
  const showAxe = axeMetrics && (toolUsed === 'axecore' || toolUsed === 'both');
  const showEA = eaMetrics && (toolUsed === 'equal-access' || toolUsed === 'both');

  return (
    <Stack spacing={3}>
      {/* Información General */}
      <Card
        elevation={2}
        sx={{
          transition: 'box-shadow 0.3s',
          '&:hover': {
            boxShadow: 4,
          },
        }}
      >
        <CardContent>
          <Typography
            variant="h5"
            gutterBottom
            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
          >
            📋 Información General
          </Typography>
          <Divider sx={{ my: 2 }} />
          <Stack spacing={2}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography component="span" fontWeight="bold" color="text.secondary">
                Fecha:
              </Typography>
              <Typography component="span">{formatDate(dateAnalysis)}</Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography component="span" fontWeight="bold" color="text.secondary">
                URL:
              </Typography>
              <Typography
                component="span"
                sx={{
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {sourceUrl || 'N/A'}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography component="span" fontWeight="bold" color="text.secondary">
                Herramienta:
              </Typography>
              <Chip label={formatToolName(toolUsed)} size="small" color="primary" />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography component="span" fontWeight="bold" color="text.secondary">
                Duración:
              </Typography>
              <Chip
                label={formatDuration(durationMs)}
                size="small"
                color="secondary"
                variant="outlined"
              />
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography component="span" fontWeight="bold" color="text.secondary">
                WCAG:
              </Typography>
              <Typography component="span">
                {wcagVersion} / {wcagLevel}
              </Typography>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography component="span" fontWeight="bold" color="text.secondary">
                Estado:
              </Typography>
              <Chip label={status} color="success" size="small" />
            </Box>
            <Box
              sx={{
                p: 2,
                bgcolor: 'grey.50',
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography fontWeight="bold" color="text.secondary" gutterBottom>
                Resumen:
              </Typography>
              <Typography variant="body2" sx={{ mt: 1, lineHeight: 1.6 }}>
                {summaryResult}
              </Typography>
            </Box>
          </Stack>
        </CardContent>
      </Card>

      {/* Estadísticas Axe-core */}
      {showAxe && (
        <Card
          elevation={2}
          sx={{
            transition: 'box-shadow 0.3s',
            '&:hover': {
              boxShadow: 4,
            },
          }}
        >
          <CardContent>
            <Typography
              variant="h5"
              gutterBottom
              color="primary"
              sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
            >
              🔍 Axe-core
            </Typography>
            <Divider sx={{ my: 2 }} />
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'primary.50' }}>
                    <TableCell>
                      <strong>Métrica</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Valor</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>Violaciones</TableCell>
                    <TableCell align="right">
                      <Chip
                        label={axeMetrics?.violations || 0}
                        color={axeMetrics?.violations ? 'error' : 'success'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Necesita Revisión</TableCell>
                    <TableCell align="right">
                      <Chip label={axeMetrics?.needsReview || 0} size="small" color="warning" />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Aprobadas</TableCell>
                    <TableCell align="right">
                      <Chip label={axeMetrics?.passes || 0} color="success" size="small" />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Incompletas</TableCell>
                    <TableCell align="right">
                      <Chip label={axeMetrics?.incomplete || 0} color="info" size="small" />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Estadísticas Equal Access */}
      {showEA && (
        <Card
          elevation={2}
          sx={{
            transition: 'box-shadow 0.3s',
            '&:hover': {
              boxShadow: 4,
            },
          }}
        >
          <CardContent>
            <Typography
              variant="h5"
              gutterBottom
              color="secondary"
              sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
            >
              🔍 IBM Equal Access
            </Typography>
            <Divider sx={{ my: 2 }} />
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'secondary.50' }}>
                    <TableCell>
                      <strong>Métrica</strong>
                    </TableCell>
                    <TableCell align="right">
                      <strong>Valor</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  <TableRow>
                    <TableCell>Violaciones</TableCell>
                    <TableCell align="right">
                      <Chip
                        label={eaMetrics?.violations || 0}
                        color={eaMetrics?.violations ? 'error' : 'success'}
                        size="small"
                      />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Necesita Revisión</TableCell>
                    <TableCell align="right">
                      <Chip label={eaMetrics?.needsReview || 0} size="small" color="warning" />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Aprobadas</TableCell>
                    <TableCell align="right">
                      <Chip label={eaMetrics?.passes || 0} color="success" size="small" />
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Incompletas</TableCell>
                    <TableCell align="right">
                      <Chip label={eaMetrics?.incomplete || 0} color="info" size="small" />
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}
    </Stack>
  );
}
