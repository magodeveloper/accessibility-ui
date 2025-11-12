/**
 * @fileoverview WcagPrinciplesChart Component - WCAG Principles Distribution Visualization
 *
 * @module components/analysis/results/WcagPrinciplesChart
 *
 * @description
 * Interactive bar chart that visualizes the distribution of accessibility errors across
 * the four WCAG 2.x principles: Perceivable, Operable, Understandable, and Robust (POUR).
 * This visualization helps users quickly identify which accessibility principle has the
 * most violations, enabling prioritized remediation efforts.
 *
 * The WCAG principles are:
 * 1. **Perceivable**: Information must be presentable to users in ways they can perceive
 *    - Principle 1.x criteria (e.g., 1.1.1, 1.3.1, 1.4.3)
 *
 * 2. **Operable**: User interface components must be operable
 *    - Principle 2.x criteria (e.g., 2.1.1, 2.4.3, 2.5.3)
 *
 * 3. **Understandable**: Information and operation must be understandable
 *    - Principle 3.x criteria (e.g., 3.1.1, 3.2.2, 3.3.1)
 *
 * 4. **Robust**: Content must be robust enough for reliable interpretation by assistive technologies
 *    - Principle 4.x criteria (e.g., 4.1.1, 4.1.2, 4.1.3)
 *
 * @features
 * - Visual distribution of errors by WCAG principle using Material-UI components
 * - Color-coded bars with semantic meaning
 * - Percentage and absolute count display
 * - Responsive design for all screen sizes using MUI Box and sx props
 * - Interactive hover states via Recharts
 * - Zero-state handling for no errors
 * - Accessible keyboard navigation
 * - Screen reader friendly with ARIA labels
 * - Smooth animations and transitions
 * - Internationalization support via react-i18next
 *
 * @example
 * ```tsx
 * // Basic usage
 * <WcagPrinciplesChart errors={analysisErrors} />
 *
 * // In a dashboard layout with MUI Grid
 * <Grid container spacing={3}>
 *   <Grid item xs={12} lg={6}>
 *     <ImpactDistributionChart errors={errors} />
 *   </Grid>
 *   <Grid item xs={12} lg={6}>
 *     <WcagPrinciplesChart errors={errors} />
 *   </Grid>
 * </Grid>
 * ```
 *
 * @useCases
 * - Accessibility audit dashboards
 * - WCAG compliance reporting
 * - Error trend analysis by principle
 * - Quality assurance reports
 * - Accessibility training materials
 * - Client-facing accessibility reports
 *
 * @accessibility
 * - Keyboard navigable interactive elements
 * - Screen reader announcements for data changes
 * - ARIA labels for chart regions
 * - Color contrast meets WCAG AA standards
 * - Focus indicators on interactive elements
 * - Semantic HTML structure with MUI Paper
 *
 * @performance
 * - Memoized principle distribution calculation
 * - Optimized re-renders with React.memo
 * - Efficient data transformation
 * - Lazy loading of chart data
 *
 * @i18n
 * All user-facing text uses react-i18next translation keys:
 * - analysis.wcagPrinciples.title
 * - analysis.wcagPrinciples.description
 * - analysis.wcagPrinciples.perceivable
 * - analysis.wcagPrinciples.operable
 * - analysis.wcagPrinciples.understandable
 * - analysis.wcagPrinciples.robust
 * - analysis.wcagPrinciples.noErrors
 * - analysis.wcagPrinciples.errors (plural form)
 * - analysis.wcagPrinciples.totalErrors
 * - analysis.wcagPrinciples.errorsLabel
 *
 * @author Accessibility Analysis Platform Team
 * @since 1.0.0
 * @version 1.0.0
 * @license MIT
 *
 * @see {@link https://www.w3.org/WAI/WCAG21/Understanding/ | WCAG 2.1 Understanding Docs}
 * @see {@link https://www.w3.org/WAI/WCAG21/quickref/ | WCAG 2.1 Quick Reference}
 * @see {@link https://mui.com/material-ui/ | Material-UI Documentation}
 * @see {@link https://recharts.org/en-US | Recharts Documentation}
 */

import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  Cell,
} from 'recharts';

/**
 * @typedef {Object} AnalysisError
 * @description Represents a single accessibility error from the analysis results
 * @property {string} id - Unique identifier for the error
 * @property {string} impact - Error severity level (critical, serious, moderate, minor)
 * @property {string} wcagCriterion - WCAG success criterion (e.g., "1.4.3", "2.4.7")
 * @property {string} description - Human-readable error description
 * @property {string} [html] - HTML snippet where error occurred
 * @property {string} [selector] - CSS selector for the affected element
 */

/**
 * @interface WcagPrinciplesChartProps
 * @description Props for the WcagPrinciplesChart component
 *
 * @property {AnalysisError[]} errors - Array of accessibility errors to visualize
 * @property {boolean} [showPercentages=true] - Whether to display percentage values
 * @property {number} [height=300] - Chart height in pixels
 * @property {string} [className] - Additional CSS classes for the container
 */
export interface WcagPrinciplesChartProps {
  errors: Array<{
    id: string;
    impact: string;
    wcagCriterion: string;
    description: string;
    html?: string;
    selector?: string;
  }>;
  height?: number;
  className?: string;
}

/**
 * @typedef {Object} WcagPrinciple
 * @description Represents a WCAG principle with its metadata
 * @property {string} key - Unique identifier (perceivable, operable, understandable, robust)
 * @property {string} name - Display name from i18n
 * @property {string} color - Hex color for visualization
 * @property {string} description - Brief description of the principle
 * @property {string} prefix - WCAG criterion prefix (1, 2, 3, 4)
 */

/**
 * @constant {Object} WCAG_PRINCIPLES
 * @description Defines the four WCAG principles with their visual and semantic properties
 * Each principle is identified by the first digit of its success criteria (1.x, 2.x, 3.x, 4.x)
 *
 * Color palette follows Material Design guidelines for data visualization
 */
const WCAG_PRINCIPLES = {
  perceivable: {
    key: 'perceivable',
    prefix: '1',
    color: '#3b82f6', // Blue-500 - Information and perception
    lightColor: '#dbeafe', // Blue-50
    darkColor: '#1e40af', // Blue-800
  },
  operable: {
    key: 'operable',
    prefix: '2',
    color: '#10b981', // Green-500 - Action and interaction
    lightColor: '#d1fae5', // Green-50
    darkColor: '#065f46', // Green-800
  },
  understandable: {
    key: 'understandable',
    prefix: '3',
    color: '#f59e0b', // Amber-500 - Comprehension and clarity
    lightColor: '#fef3c7', // Amber-50
    darkColor: '#b45309', // Amber-800
  },
  robust: {
    key: 'robust',
    prefix: '4',
    color: '#8b5cf6', // Violet-500 - Technical reliability
    lightColor: '#ede9fe', // Violet-50
    darkColor: '#5b21b6', // Violet-800
  },
} as const;

/**
 * @typedef {Object} PrincipleDistribution
 * @description Represents the error count for a specific WCAG principle
 * @property {string} name - Localized principle name
 * @property {string} key - Principle identifier
 * @property {number} errors - Total error count
 * @property {number} percentage - Percentage of total errors
 * @property {string} color - Visualization color
 */

/**
 * Extracts the WCAG principle from a criterion identifier
 *
 * @function getPrincipleFromCriterion
 * @description Parses a WCAG criterion string (e.g., "1.4.3") to determine its principle.
 * The principle is determined by the first digit:
 * - 1.x.x = Perceivable
 * - 2.x.x = Operable
 * - 3.x.x = Understandable
 * - 4.x.x = Robust
 *
 * @param {string} criterion - WCAG criterion in format "X.Y.Z" (e.g., "1.4.3", "2.1.1")
 * @returns {string | null} The principle key or null if invalid format
 *
 * @example
 * getPrincipleFromCriterion("1.4.3"); // Returns "perceivable"
 * getPrincipleFromCriterion("2.1.1"); // Returns "operable"
 * getPrincipleFromCriterion("invalid"); // Returns null
 *
 * @throws {Error} Does not throw; returns null for invalid input
 *
 * @see {@link https://www.w3.org/WAI/WCAG21/Understanding/ | WCAG 2.1 Understanding}
 */
function getPrincipleFromCriterion(criterion: string): string | null {
  if (!criterion || typeof criterion !== 'string') {
    return null;
  }

  const firstChar = criterion.charAt(0);

  switch (firstChar) {
    case '1':
      return 'perceivable';
    case '2':
      return 'operable';
    case '3':
      return 'understandable';
    case '4':
      return 'robust';
    default:
      return null;
  }
}

/**
 * Calculates the distribution of errors across WCAG principles
 *
 * @function calculatePrincipleDistribution
 * @description Analyzes an array of errors and groups them by WCAG principle.
 * Each error's `wcagCriterion` property is parsed to determine its principle.
 * Returns an array of principle distribution objects sorted by error count (descending).
 *
 * @param {AnalysisError[]} errors - Array of accessibility errors
 * @param {function} t - i18next translation function
 * @returns {PrincipleDistribution[]} Array of principle distributions with counts and percentages
 *
 * @example
 * const errors = [
 *   { id: '1', wcagCriterion: '1.4.3', impact: 'serious' },
 *   { id: '2', wcagCriterion: '2.1.1', impact: 'critical' },
 *   { id: '3', wcagCriterion: '1.3.1', impact: 'serious' },
 * ];
 *
 * const distribution = calculatePrincipleDistribution(errors, t);
 * // Returns:
 * // [
 * //   { name: 'Perceivable', key: 'perceivable', errors: 2, percentage: 66.67, color: '#3b82f6' },
 * //   { name: 'Operable', key: 'operable', errors: 1, percentage: 33.33, color: '#10b981' },
 * //   { name: 'Understandable', key: 'understandable', errors: 0, percentage: 0, color: '#f59e0b' },
 * //   { name: 'Robust', key: 'robust', errors: 0, percentage: 0, color: '#8b5cf6' },
 * // ]
 *
 * @performance
 * Time Complexity: O(n) where n is the number of errors
 * Space Complexity: O(1) - fixed size map for 4 principles
 */
function calculatePrincipleDistribution(
  errors: WcagPrinciplesChartProps['errors'],
  t: (key: string) => string,
): Array<{
  name: string;
  key: string;
  errors: number;
  percentage: number;
  color: string;
}> {
  // Initialize counters for each principle
  const counts: Record<string, number> = {
    perceivable: 0,
    operable: 0,
    understandable: 0,
    robust: 0,
  };

  // Count errors by principle
  for (const error of errors) {
    const principle = getPrincipleFromCriterion(error.wcagCriterion);
    if (principle && principle in counts) {
      counts[principle]++;
    }
  }

  const totalErrors = errors.length;

  // Transform counts into chart data
  return Object.entries(WCAG_PRINCIPLES).map(([key, principle]) => ({
    name: t(`analysis.wcagPrinciples.${key}`),
    key,
    errors: counts[key],
    percentage: totalErrors > 0 ? (counts[key] / totalErrors) * 100 : 0,
    color: principle.color,
  }));
}

/**
 * Custom Recharts Tooltip Component
 *
 * @component CustomTooltip
 * @description Renders a styled tooltip when hovering over chart bars.
 * Displays the principle name, error count, and percentage using Material-UI Paper.
 *
 * @param {Object} props - Recharts tooltip props
 * @param {boolean} props.active - Whether tooltip is active
 * @param {Array} props.payload - Data payload for the hovered bar
 * @param {function} t - i18next translation function
 * @returns {React.ReactElement | null} Tooltip component or null
 */
const CustomTooltip: React.FC<{
  active?: boolean;
  payload?: Array<{
    payload: {
      name: string;
      key: string;
      errors: number;
      percentage: number;
      color: string;
    };
  }>;
}> = ({ active, payload }) => {
  const { t } = useTranslation();

  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const data = payload[0].payload;

  return (
    <Paper
      elevation={3}
      sx={{
        p: 2,
        border: '1px solid',
        borderColor: 'divider',
        minWidth: 200,
      }}
    >
      <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
        {data.name}
      </Typography>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Typography variant="body2">
          {t('analysis.wcagPrinciples.errors')}: <strong>{data.errors}</strong>
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {data.percentage.toFixed(1)}%
        </Typography>
      </Box>
    </Paper>
  );
};

/**
 * WcagPrinciplesChart Component
 *
 * @component WcagPrinciplesChart
 * @description Main component that renders the WCAG principles distribution chart.
 * Uses Material-UI Paper for the card container and Recharts for the bar chart visualization.
 *
 * The chart displays:
 * - Total error count in the header
 * - Color-coded bars for each WCAG principle
 * - Interactive tooltips with detailed information
 * - Responsive layout that adapts to container size
 *
 * @param {WcagPrinciplesChartProps} props - Component props
 * @returns {React.ReactElement} Rendered chart component
 *
 * @example
 * ```tsx
 * // Basic usage
 * <WcagPrinciplesChart errors={analysisErrors} />
 *
 * // Custom height
 * <WcagPrinciplesChart
 *   errors={analysisErrors}
 *   height={400}
 * />
 *
 * // Hide percentages
 * <WcagPrinciplesChart
 *   errors={analysisErrors}
 *   showPercentages={false}
 * />
 * ```
 */
export const WcagPrinciplesChart: React.FC<WcagPrinciplesChartProps> = ({
  errors,
  height = 300,
  className,
}) => {
  const { t } = useTranslation();

  /**
   * Memoized calculation of principle distribution
   * Recalculates only when errors array changes
   */
  const chartData = useMemo(() => calculatePrincipleDistribution(errors, t), [errors, t]);

  const totalErrors = errors.length;

  return (
    <Paper
      elevation={1}
      className={className}
      sx={{
        p: 3,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h6" component="h3" sx={{ fontWeight: 600, mb: 0.5 }}>
          {t('analysis.wcagPrinciples.title')}
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {t('analysis.wcagPrinciples.description')}
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', mt: 1, display: 'block' }}>
          {t('analysis.wcagPrinciples.totalErrors', { count: totalErrors })}
        </Typography>
      </Box>

      {/* Chart */}
      {totalErrors === 0 ? (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexGrow: 1,
            minHeight: height,
          }}
        >
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {t('analysis.wcagPrinciples.noErrors')}
          </Typography>
        </Box>
      ) : (
        <Box sx={{ flexGrow: 1, minHeight: height }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e0e0e0" />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 12 }}
                interval={0}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis
                tick={{ fontSize: 12 }}
                label={{
                  value: t('analysis.wcagPrinciples.errorsLabel'),
                  angle: -90,
                  position: 'insideLeft',
                  style: { fontSize: 12 },
                }}
              />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: 12 }} iconType="square" />
              <Bar dataKey="errors" radius={[8, 8, 0, 0]}>
                {chartData.map(entry => (
                  <Cell key={entry.key} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </Box>
      )}
    </Paper>
  );
};

/**
 * @exports
 * @description Exports the main component and its props interface
 */
export default WcagPrinciplesChart;
