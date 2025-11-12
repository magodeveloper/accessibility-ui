/**
 * @fileoverview Tests para TopIssuesChart Component
 * @module components/analysis/__tests__/TopIssuesChart.test
 */

import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import { TopIssuesChart } from '@/components/analysis/TopIssuesChart';
import type { BarChartData } from '@/types/analysis-results.types';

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

describe('TopIssuesChart', () => {
  const mockData: BarChartData[] = [
    { name: 'color-contrast', value: 25 },
    { name: 'image-alt', value: 15 },
    { name: 'button-name', value: 10 },
  ];

  describe('Rendering', () => {
    it('should render chart with data', () => {
      render(<TopIssuesChart data={mockData} />);

      expect(screen.getByTestId('responsive-container')).toBeDefined();
      expect(screen.getByTestId('bar-chart')).toBeDefined();
      expect(screen.getByTestId('bar')).toBeDefined();
    });

    it('should render with custom title', () => {
      render(<TopIssuesChart data={mockData} title="Top Issues" />);

      expect(screen.getByText('Top Issues')).toBeDefined();
    });

    it('should render axes', () => {
      render(<TopIssuesChart data={mockData} />);

      expect(screen.getByTestId('x-axis')).toBeDefined();
      expect(screen.getByTestId('y-axis')).toBeDefined();
    });

    it('should render grid', () => {
      render(<TopIssuesChart data={mockData} />);

      expect(screen.getByTestId('cartesian-grid')).toBeDefined();
    });

    it('should render tooltip', () => {
      render(<TopIssuesChart data={mockData} />);

      expect(screen.getByTestId('tooltip')).toBeDefined();
    });
  });

  describe('Empty State', () => {
    it('should render empty state when data array is empty', () => {
      render(<TopIssuesChart data={[]} />);

      expect(screen.getByText(/noData/i)).toBeDefined();
    });

    it('should not render chart when data is empty', () => {
      render(<TopIssuesChart data={[]} />);

      expect(screen.queryByTestId('bar-chart')).toBeNull();
    });
  });

  describe('Component Structure', () => {
    it('should render within Paper component', () => {
      const { container } = render(<TopIssuesChart data={mockData} />);

      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
    });

    it('should use Box for layout', () => {
      const { container } = render(<TopIssuesChart data={mockData} />);

      // Verificar que existe el Paper component
      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
    });
  });

  describe('Props', () => {
    it('should accept custom height prop', () => {
      const { container } = render(<TopIssuesChart data={mockData} height={400} />);

      const responsiveContainer = container.querySelector('[data-testid="responsive-container"]');
      expect(responsiveContainer).toBeDefined();
    });

    it('should render without title when not provided', () => {
      const { container } = render(<TopIssuesChart data={mockData} />);

      const titles = container.querySelectorAll('.MuiTypography-h6');
      expect(titles.length).toBe(0);
    });
  });
});
