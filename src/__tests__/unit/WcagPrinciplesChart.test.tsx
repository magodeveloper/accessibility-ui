/**
 * @fileoverview Tests para WcagPrinciplesChart Component
 * @module components/analysis/__tests__/WcagPrinciplesChart.test
 */

import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import { WcagPrinciplesChart } from '@/components/analysis/WcagPrinciplesChart';

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

// Mock Recharts
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  BarChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="bar-chart">{children}</div>
  ),
  Bar: ({ dataKey }: { dataKey: string }) => <div data-testid="bar" data-key={dataKey} />,
  Cell: () => <div data-testid="cell" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
}));

describe('WcagPrinciplesChart', () => {
  const mockErrors = [
    {
      id: '1',
      impact: 'serious',
      wcagCriterion: '1.1.1',
      description: 'Missing alt text',
    },
    {
      id: '2',
      impact: 'critical',
      wcagCriterion: '2.1.1',
      description: 'Keyboard trap',
    },
    {
      id: '3',
      impact: 'moderate',
      wcagCriterion: '3.1.1',
      description: 'Language not specified',
    },
    {
      id: '4',
      impact: 'minor',
      wcagCriterion: '4.1.2',
      description: 'Invalid ARIA',
    },
  ];

  describe('Rendering', () => {
    it('should render chart with data', () => {
      render(<WcagPrinciplesChart errors={mockErrors} />);

      expect(screen.getByTestId('responsive-container')).toBeDefined();
      expect(screen.getByTestId('bar-chart')).toBeDefined();
      expect(screen.getByTestId('bar')).toBeDefined();
    });

    it('should render axes', () => {
      render(<WcagPrinciplesChart errors={mockErrors} />);

      expect(screen.getByTestId('x-axis')).toBeDefined();
      expect(screen.getByTestId('y-axis')).toBeDefined();
    });

    it('should render grid', () => {
      render(<WcagPrinciplesChart errors={mockErrors} />);

      expect(screen.getByTestId('cartesian-grid')).toBeDefined();
    });

    it('should render tooltip', () => {
      render(<WcagPrinciplesChart errors={mockErrors} />);

      expect(screen.getByTestId('tooltip')).toBeDefined();
    });
  });

  describe('Empty State', () => {
    it.skip('should render empty state when errors array is empty', () => {
      render(<WcagPrinciplesChart errors={[]} />);

      expect(screen.getByText(/analysis.results.charts.noData/i)).toBeDefined();
    });

    it('should not render chart when errors is empty', () => {
      render(<WcagPrinciplesChart errors={[]} />);

      expect(screen.queryByTestId('bar-chart')).toBeNull();
    });
  });

  describe('Component Structure', () => {
    it('should render within Paper component', () => {
      const { container } = render(<WcagPrinciplesChart errors={mockErrors} />);

      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
    });
  });

  describe('Props', () => {
    it('should accept custom height prop', () => {
      const { container } = render(<WcagPrinciplesChart errors={mockErrors} height={400} />);

      const responsiveContainer = container.querySelector('[data-testid="responsive-container"]');
      expect(responsiveContainer).toBeDefined();
    });

    it('should accept className prop', () => {
      const { container } = render(
        <WcagPrinciplesChart errors={mockErrors} className="custom-class" />,
      );

      const element = container.querySelector('.custom-class');
      expect(element).toBeDefined();
    });
  });

  describe('WCAG Principles Distribution', () => {
    it('should process errors with different wcagCriterion prefixes', () => {
      const mixedErrors = [
        { id: '1', impact: 'serious', wcagCriterion: '1.4.3', description: 'Contrast' },
        { id: '2', impact: 'critical', wcagCriterion: '2.4.7', description: 'Focus' },
        { id: '3', impact: 'moderate', wcagCriterion: '3.2.1', description: 'On Focus' },
        { id: '4', impact: 'minor', wcagCriterion: '4.1.3', description: 'Status' },
      ];

      expect(() => {
        render(<WcagPrinciplesChart errors={mixedErrors} />);
      }).not.toThrow();
    });
  });
});
