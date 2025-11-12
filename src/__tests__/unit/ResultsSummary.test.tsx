/**
 * @fileoverview Tests para ResultsSummary Component
 * @module components/analysis/__tests__/ResultsSummary.test
 */

import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import { ResultsSummary } from '@/components/analysis/ResultsSummary';
import type {
  EnrichedAnalysisData,
  PieChartData,
  BarChartData,
} from '@/types/analysis-results.types';
import type {
  GatewayAnalysisMetadata,
  CombinedAnalysisStats,
  ErrorsByImpact,
} from '@/types/analysis.types';

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

// Mock MetricCard
vi.mock('@/components/analysis/MetricCard', () => ({
  MetricCard: ({ label, value }: { label: string; value: string | number }) => (
    <div data-testid="metric-card">
      <span>{label}</span>
      <span>{value}</span>
    </div>
  ),
}));

// Mock Charts
vi.mock('@/components/analysis/ImpactDistributionChart', () => ({
  ImpactDistributionChart: () => <div data-testid="impact-chart" />,
}));

vi.mock('@/components/analysis/TopIssuesChart', () => ({
  TopIssuesChart: () => <div data-testid="top-issues-chart" />,
}));

describe('ResultsSummary', () => {
  const mockEnrichedData: EnrichedAnalysisData = {
    // Propiedades de ProcessedAnalysisData
    metadata: {
      url: 'https://example.com',
      timestamp: '2024-01-15T05:30:00Z',
      tools: ['axe-core'],
    } as Partial<GatewayAnalysisMetadata> as GatewayAnalysisMetadata,
    combinedStats: {
      totalViolations: 25,
      totalPasses: 50,
      totalIncomplete: 5,
      totalInapplicable: 10,
    } as CombinedAnalysisStats,
    errorsByType: {},
    errorsByImpact: {
      critical: 10,
      serious: 15,
      moderate: 20,
      minor: 5,
    } as ErrorsByImpact,
    errorsByWCAG: {},
    allErrors: [],
    analysisId: null,
    isAnonymous: false,
    persistence: null,
    requestId: 'test-request-id',
    timestamp: '2024-01-15T05:30:00Z',

    // Propiedades de EnrichedAnalysisData
    metrics: {
      totalIssues: 50,
      criticalIssues: 10,
      seriousIssues: 15,
      moderateIssues: 20,
      minorIssues: 5,
      accessibilityScore: 75,
      wcagCompliance: {
        levelA: { total: 10, passed: 8, failed: 2, percentage: 80 },
        levelAA: { total: 15, passed: 10, failed: 5, percentage: 66.7 },
        levelAAA: { total: 5, passed: 2, failed: 3, percentage: 40 },
      },
      severityDistribution: {
        critical: 10,
        serious: 15,
        moderate: 20,
        minor: 5,
      },
      totalTests: 100,
      testsPassed: 75,
      successRate: 75,
    },
    issues: [],
    groupedByPriority: {
      mustFix: [],
      shouldFix: [],
      couldFix: [],
    },
    summaryByImpact: {
      critical: 10,
      serious: 15,
      moderate: 20,
      minor: 5,
    },
    topIssues: [],
    toolsComparison: null,
  };

  const mockImpactChartData: PieChartData[] = [
    { name: 'Critical', value: 10, color: '#d32f2f', percentage: 20 },
    { name: 'Serious', value: 15, color: '#f57c00', percentage: 30 },
  ];

  const mockTopIssuesChartData: BarChartData[] = [
    { name: 'color-contrast', value: 25 },
    { name: 'image-alt', value: 15 },
  ];

  describe('Rendering', () => {
    it('should render summary container', () => {
      const { container } = render(
        <ResultsSummary
          enrichedData={mockEnrichedData}
          impactChartData={mockImpactChartData}
          topIssuesChartData={mockTopIssuesChartData}
          hasMultipleTools={false}
        />,
      );

      expect(container.querySelector('.MuiBox-root')).toBeDefined();
    });

    it('should render metric cards', () => {
      render(
        <ResultsSummary
          enrichedData={mockEnrichedData}
          impactChartData={mockImpactChartData}
          topIssuesChartData={mockTopIssuesChartData}
          hasMultipleTools={false}
        />,
      );

      const metricCards = screen.getAllByTestId('metric-card');
      expect(metricCards.length).toBeGreaterThan(0);
    });

    it('should render impact distribution chart', () => {
      render(
        <ResultsSummary
          enrichedData={mockEnrichedData}
          impactChartData={mockImpactChartData}
          topIssuesChartData={mockTopIssuesChartData}
          hasMultipleTools={false}
        />,
      );

      expect(screen.getByTestId('impact-chart')).toBeDefined();
    });

    it('should render top issues chart', () => {
      render(
        <ResultsSummary
          enrichedData={mockEnrichedData}
          impactChartData={mockImpactChartData}
          topIssuesChartData={mockTopIssuesChartData}
          hasMultipleTools={false}
        />,
      );

      expect(screen.getByTestId('top-issues-chart')).toBeDefined();
    });
  });

  describe('Props Handling', () => {
    it('should handle hasMultipleTools flag', () => {
      expect(() => {
        render(
          <ResultsSummary
            enrichedData={mockEnrichedData}
            impactChartData={mockImpactChartData}
            topIssuesChartData={mockTopIssuesChartData}
            hasMultipleTools={true}
          />,
        );
      }).not.toThrow();
    });

    it('should handle empty issues', () => {
      const emptyData = {
        ...mockEnrichedData,
        metrics: {
          ...mockEnrichedData.metrics,
          totalIssues: 0,
          criticalIssues: 0,
          seriousIssues: 0,
          moderateIssues: 0,
          minorIssues: 0,
        },
      };

      expect(() => {
        render(
          <ResultsSummary
            enrichedData={emptyData}
            impactChartData={[]}
            topIssuesChartData={[]}
            hasMultipleTools={false}
          />,
        );
      }).not.toThrow();
    });
  });

  describe('Metrics Display', () => {
    it('should display total issues count', () => {
      render(
        <ResultsSummary
          enrichedData={mockEnrichedData}
          impactChartData={mockImpactChartData}
          topIssuesChartData={mockTopIssuesChartData}
          hasMultipleTools={false}
        />,
      );

      expect(screen.getByText('50')).toBeDefined();
    });

    it('should display accessibility score', () => {
      render(
        <ResultsSummary
          enrichedData={mockEnrichedData}
          impactChartData={mockImpactChartData}
          topIssuesChartData={mockTopIssuesChartData}
          hasMultipleTools={false}
        />,
      );

      expect(screen.getByText('75/100')).toBeDefined();
    });
  });
});
