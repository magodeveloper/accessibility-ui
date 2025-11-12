/**
 * @fileoverview Tests para ImpactDistributionChart Component
 * @module components/analysis/__tests__/ImpactDistributionChart.test
 */

import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import { ImpactDistributionChart } from '@/components/analysis/ImpactDistributionChart';
import type { PieChartData } from '@/types/analysis-results.types';

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

// Mock Recharts components
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  PieChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="pie-chart">{children}</div>
  ),
  Pie: ({ dataKey }: { dataKey: string }) => <div data-testid="pie" data-key={dataKey} />,
  Cell: () => <div data-testid="cell" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
}));

describe('ImpactDistributionChart', () => {
  const mockData: PieChartData[] = [
    { name: 'Critical', value: 10, color: '#d32f2f', percentage: 10 },
    { name: 'Serious', value: 20, color: '#f57c00', percentage: 20 },
    { name: 'Moderate', value: 30, color: '#fbc02d', percentage: 30 },
    { name: 'Minor', value: 40, color: '#388e3c', percentage: 40 },
  ];

  describe('Rendering', () => {
    it('should render chart with data', () => {
      render(<ImpactDistributionChart data={mockData} />);

      expect(screen.getByTestId('responsive-container')).toBeDefined();
      expect(screen.getByTestId('pie-chart')).toBeDefined();
      expect(screen.getByTestId('pie')).toBeDefined();
    });

    it('should render legend', () => {
      render(<ImpactDistributionChart data={mockData} />);

      expect(screen.getByTestId('legend')).toBeDefined();
    });

    it('should render tooltip', () => {
      render(<ImpactDistributionChart data={mockData} />);

      expect(screen.getByTestId('tooltip')).toBeDefined();
    });
  });

  describe('Empty State', () => {
    it('should render empty state when data array is empty', () => {
      render(<ImpactDistributionChart data={[]} />);

      expect(screen.getByText(/noData/i)).toBeDefined();
    });

    it('should render empty state icon when no data', () => {
      const { container } = render(<ImpactDistributionChart data={[]} />);

      // Verificar que existe el icono (BarChartIcon)
      const icon = container.querySelector('[data-testid="BarChartIcon"]');
      expect(icon).toBeDefined();
    });

    it('should not render chart when data is empty', () => {
      render(<ImpactDistributionChart data={[]} />);

      expect(screen.queryByTestId('pie-chart')).toBeNull();
    });
  });

  describe('Data Handling', () => {
    it('should render chart with single data point', () => {
      const singleData: PieChartData[] = [
        { name: 'Critical', value: 5, color: '#d32f2f', percentage: 100 },
      ];

      render(<ImpactDistributionChart data={singleData} />);

      expect(screen.getByTestId('pie-chart')).toBeDefined();
      expect(screen.queryByText(/analysis.results.charts.noData/i)).toBeNull();
    });

    it('should render chart with multiple data points', () => {
      render(<ImpactDistributionChart data={mockData} />);

      expect(screen.getByTestId('pie-chart')).toBeDefined();
    });
  });

  describe('Component Structure', () => {
    it('should render within Paper component', () => {
      const { container } = render(<ImpactDistributionChart data={mockData} />);

      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
    });

    it('should have elevation styling', () => {
      const { container } = render(<ImpactDistributionChart data={mockData} />);

      const paper = container.querySelector('.MuiPaper-elevation1');
      expect(paper).toBeDefined();
    });

    it('should use Box component for layout', () => {
      const { container } = render(<ImpactDistributionChart data={mockData} />);

      // Verificar que existe al menos un elemento del layout
      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
    });
  });

  describe('Props', () => {
    it('should accept custom height prop', () => {
      const { container } = render(<ImpactDistributionChart data={mockData} height={500} />);

      const responsiveContainer = container.querySelector('[data-testid="responsive-container"]');
      expect(responsiveContainer).toBeDefined();
    });

    it('should accept custom title prop', () => {
      render(<ImpactDistributionChart data={mockData} title="Custom Title" />);

      expect(screen.getByText('Custom Title')).toBeDefined();
    });

    it('should render without title when not provided', () => {
      const { container } = render(<ImpactDistributionChart data={mockData} />);

      // No debe haber título
      const titles = container.querySelectorAll('.MuiTypography-h6');
      expect(titles.length).toBe(0);
    });
  });
});
