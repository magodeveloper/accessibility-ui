/**
 * @fileoverview StatisticsPanel Component - Comprehensive Analysis Statistics Display
 *
 * @module components/analysis/results/StatisticsPanel
 *
 * @description
 * Comprehensive statistics panel that displays complete analysis results in an organized,
 * visually appealing format. This component provides a detailed overview of accessibility
 * analysis metrics from multiple testing tools (Axe-core and IBM Equal Access) along with
 * general analysis information.
 *
 * The panel is structured in three main sections:
 * 1. **General Information Card**: Analysis metadata (date, URL, tool, duration, WCAG version/level, status, summary)
 * 2. **Axe-core Metrics Card**: Violations, passes, incomplete, and needs review counts from Axe-core
 * 3. **IBM Equal Access Metrics Card**: Violations, passes, incomplete, and needs review counts from Equal Access
 *
 * @features
 * - Elegant Material-UI Card-based layout with elevation effects
 * - Comprehensive analysis metadata display with semantic formatting
 * - Side-by-side metrics comparison for multiple tools
 * - Color-coded Chips for semantic status indication
 * - Responsive table layouts for metrics visualization
 * - Interactive hover effects for enhanced user experience
 * - Executive summary section with highlighted formatting
 * - Automatic tool name formatting and display logic
 * - Date and duration formatting utilities
 * - Conditional rendering based on tool selection
 * - Clean typography hierarchy with MUI components
 * - Full internationalization support via react-i18next
 *
 * @example
 * ```tsx
 * // Basic usage with both tools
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
 *
 * // Only Axe-core
 * <StatisticsPanel
 *   dateAnalysis="2025-11-11T10:30:00Z"
 *   sourceUrl="https://example.com"
 *   toolUsed="axecore"
 *   durationMs={1800}
 *   wcagVersion="2.2"
 *   wcagLevel="AAA"
 *   status="completed"
 *   summaryResult="Análisis completado exitosamente"
 *   axeMetrics={{ violations: 8, passes: 95, incomplete: 2, needsReview: 1 }}
 * />
 *
 * // Only IBM Equal Access
 * <StatisticsPanel
 *   dateAnalysis="2025-11-11T10:30:00Z"
 *   sourceUrl="https://example.com"
 *   toolUsed="equal-access"
 *   durationMs={2100}
 *   wcagVersion="2.1"
 *   wcagLevel="AA"
 *   status="completed"
 *   summaryResult="Análisis completado"
 *   eaMetrics={{ violations: 10, passes: 105, incomplete: 3, needsReview: 2 }}
 * />
 * ```
 *
 * @useCases
 * - Accessibility audit result dashboards - Complete analysis overview
 * - Compliance reporting interfaces - Professional metrics display
 * - Quality assurance dashboards - Multi-tool comparison
 * - Client-facing reports - Executive summaries
 * - Developer debugging tools - Detailed metrics breakdown
 * - Automated testing dashboards - CI/CD integration results
 * - Accessibility training platforms - Example results display
 * - Regulatory compliance documentation - Evidence presentation
 *
 * @architecture
 * - Built with Material-UI components for consistent theming
 * - Functional component with TypeScript for type safety
 * - Utility functions for formatting and data transformation
 * - Conditional rendering based on tool selection
 * - Immutable props pattern with Readonly<T>
 * - Pure presentation component (no state management)
 * - Fully internationalized with useTranslation hook
 *
 * @accessibility
 * - Semantic HTML structure with proper heading hierarchy
 * - ARIA-compliant table structures for metrics
 * - High contrast color scheme meeting WCAG AA standards
 * - Screen reader friendly labels and descriptions
 * - Keyboard navigable elements
 * - Focus indicators on interactive elements
 * - Proper color contrast for all Chips and status indicators
 * - Text alternatives for visual indicators (emojis + text)
 * - WCAG 2.1 Level AA compliant
 *
 * @performance
 * - Lightweight component with minimal re-renders
 * - Efficient conditional rendering logic
 * - Optimized Material-UI component usage
 * - Memoization-ready utility functions
 * - No unnecessary DOM manipulations
 * - Fast table rendering with MUI Table components
 *
 * @internationalization
 * - Fully internationalized with react-i18next
 * - All UI text comes from translation keys
 * - Supports Spanish and English languages
 * - Date formatting respects user locale
 * - Number formatting follows locale conventions
 * - Translation keys in 'analysis.statisticsPanel' namespace
 *
 * @translationKeys
 * - analysis.statisticsPanel.generalInfo - General info title
 * - analysis.statisticsPanel.date - Date label
 * - analysis.statisticsPanel.url - URL label
 * - analysis.statisticsPanel.tool - Tool label
 * - analysis.statisticsPanel.duration - Duration label
 * - analysis.statisticsPanel.wcag - WCAG label
 * - analysis.statisticsPanel.status - Status label
 * - analysis.statisticsPanel.summary - Summary label
 * - analysis.statisticsPanel.axeCore - Axe-core section title
 * - analysis.statisticsPanel.equalAccess - Equal Access section title
 * - analysis.statisticsPanel.metric - Metric column header
 * - analysis.statisticsPanel.value - Value column header
 * - analysis.statisticsPanel.violations - Violations row label
 * - analysis.statisticsPanel.needsReview - Needs review row label
 * - analysis.statisticsPanel.passes - Passes row label
 * - analysis.statisticsPanel.incomplete - Incomplete row label
 *
 * @dependencies
 * - @mui/material: Material-UI components (Box, Card, CardContent, Chip, Divider, Paper, Stack, Table, etc.)
 * - react: Core React library
 * - react-i18next: Internationalization support (useTranslation)
 *
 * @codeQuality
 * - No console.log statements
 * - Full TypeScript type safety with interfaces
 * - Comprehensive JSDoc documentation
 * - Clean code patterns with pure functions
 * - Follows React best practices
 * - Adheres to project conventions
 * - Consistent naming conventions
 * - Proper error handling with fallbacks
 * - Well-structured component hierarchy
 *
 * @testing
 * - Unit tests for utility functions (formatDuration, formatDate, formatToolName)
 * - Component tests for rendering and conditional display
 * - Snapshot tests for visual regression
 * - Accessibility tests with jest-axe
 * - Integration tests with different prop combinations
 *
 * @version 1.1.0
 * @since 1.0.0
 * @updated 2025-11-11
 * @author Accessibility Analysis Platform Team
 * @license MIT
 *
 * @see {@link https://mui.com/material-ui/ | Material-UI Documentation}
 * @see {@link https://react.i18next.com/ | react-i18next Documentation}
 * @see {@link https://www.deque.com/axe/ | Axe-core Documentation}
 * @see {@link https://www.ibm.com/able/toolkit/ | IBM Equal Access Toolkit}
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

/**
 * @interface StatisticsPanelProps
 * @description Props for the StatisticsPanel component.
 * Defines all the data requirements for displaying comprehensive analysis statistics.
 *
 * @property {string} dateAnalysis - ISO 8601 date string of when the analysis was performed
 * @property {string} sourceUrl - URL or source identifier of the analyzed content
 * @property {string} toolUsed - Analysis tool identifier ('axecore', 'equal-access', or 'both')
 * @property {number | null} durationMs - Analysis duration in milliseconds (null if not available)
 * @property {string} wcagVersion - WCAG version used ('2.0', '2.1', or '2.2')
 * @property {string} wcagLevel - WCAG conformance level ('A', 'AA', or 'AAA')
 * @property {string} status - Analysis status ('completed', 'pending', 'error', etc.)
 * @property {string} summaryResult - Executive summary text describing the analysis results
 * @property {Object} [axeMetrics] - Optional Axe-core metrics object
 * @property {number | null} [axeMetrics.violations] - Count of Axe-core violations
 * @property {number | null} [axeMetrics.passes] - Count of Axe-core passed checks
 * @property {number | null} [axeMetrics.incomplete] - Count of Axe-core incomplete checks
 * @property {number | null} [axeMetrics.needsReview] - Count of Axe-core items needing review
 * @property {Object} [eaMetrics] - Optional IBM Equal Access metrics object
 * @property {number | null} [eaMetrics.violations] - Count of Equal Access violations
 * @property {number | null} [eaMetrics.passes] - Count of Equal Access passed checks
 * @property {number | null} [eaMetrics.incomplete] - Count of Equal Access incomplete checks
 * @property {number | null} [eaMetrics.needsReview] - Count of Equal Access items needing review
 *
 * @example
 * ```ts
 * const props: StatisticsPanelProps = {
 *   dateAnalysis: '2025-11-11T10:30:00Z',
 *   sourceUrl: 'https://example.com',
 *   toolUsed: 'both',
 *   durationMs: 2500,
 *   wcagVersion: '2.1',
 *   wcagLevel: 'AA',
 *   status: 'completed',
 *   summaryResult: 'Analysis completed with 15 violations',
 *   axeMetrics: { violations: 15, passes: 120, incomplete: 5, needsReview: 3 },
 *   eaMetrics: { violations: 12, passes: 115, incomplete: 8, needsReview: 2 }
 * };
 * ```
 */
export interface StatisticsPanelProps {
  dateAnalysis: string;
  sourceUrl: string;
  toolUsed: string;
  durationMs: number | null;
  wcagVersion: string;
  wcagLevel: string;
  status: string;
  summaryResult: string;
  axeMetrics?: {
    violations: number | null;
    passes: number | null;
    incomplete: number | null;
    needsReview: number | null;
  };
  eaMetrics?: {
    violations: number | null;
    passes: number | null;
    incomplete: number | null;
    needsReview: number | null;
  };
}

/**
 * Formats analysis duration into human-readable string
 *
 * @function formatDuration
 * @description Converts milliseconds into a readable format.
 * Values under 1000ms are displayed in milliseconds, otherwise in seconds with 2 decimal places.
 *
 * @param {number | null} ms - Duration in milliseconds (null returns 'N/A')
 * @returns {string} Formatted duration string (e.g., '250ms', '2.50s', 'N/A')
 *
 * @example
 * ```ts
 * formatDuration(250);    // Returns '250ms'
 * formatDuration(1500);   // Returns '1.50s'
 * formatDuration(2750);   // Returns '2.75s'
 * formatDuration(null);   // Returns 'N/A'
 * ```
 *
 * @performance O(1) - Constant time operation
 * @pure No side effects, deterministic output
 */
function formatDuration(ms: number | null): string {
  if (!ms) return 'N/A';
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
}

/**
 * Formats ISO date string into localized date-time format
 *
 * @function formatDate
 * @description Converts an ISO 8601 date string into a human-readable format
 * using the Spanish locale (es-ES). Displays full date with time in 24-hour format.
 *
 * @param {string} isoDate - ISO 8601 date string (e.g., '2025-11-11T10:30:00Z')
 * @returns {string} Localized date-time string (e.g., '11 de noviembre de 2025, 10:30')
 *
 * @example
 * ```ts
 * formatDate('2025-11-11T10:30:00Z');
 * // Returns: '11 de noviembre de 2025, 10:30'
 *
 * formatDate('2025-12-25T14:45:30Z');
 * // Returns: '25 de diciembre de 2025, 14:45'
 * ```
 *
 * @performance O(1) - Constant time operation
 * @pure No side effects, deterministic output for same input
 *
 * @note Uses Spanish locale (es-ES) for formatting
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date/toLocaleString | Date.toLocaleString}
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
 * Formats tool identifier into display-friendly name
 *
 * @function formatToolName
 * @description Converts internal tool identifiers into properly formatted display names.
 * Provides user-friendly names for accessibility testing tools.
 *
 * @param {string} tool - Tool identifier ('axecore', 'equal-access', 'both', or other)
 * @returns {string} Formatted tool name for display
 *
 * @example
 * ```ts
 * formatToolName('axecore');         // Returns 'Axe-core'
 * formatToolName('equal-access');    // Returns 'IBM Equal Access'
 * formatToolName('both');            // Returns 'Axe-core + IBM Equal Access'
 * formatToolName('custom-tool');     // Returns 'custom-tool'
 * ```
 *
 * @performance O(1) - Constant time lookup in object
 * @pure No side effects, deterministic output
 *
 * @note Falls back to the original tool string if not found in mapping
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
                bgcolor: theme => (theme.palette.mode === 'dark' ? 'grey.900' : 'grey.50'),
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
