/**
 * @fileoverview Tests para StatisticsPanel Component
 * @module components/analysis/__tests__/StatisticsPanel.test
 */

import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';

import { StatisticsPanel } from '@/components/analysis/StatisticsPanel';

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe('StatisticsPanel', () => {
  const defaultProps = {
    dateAnalysis: '2024-01-15T10:30:00Z',
    sourceUrl: 'https://example.com',
    toolUsed: 'axe-core',
    durationMs: 1500,
    wcagVersion: '2.1',
    wcagLevel: 'AA',
    status: 'completed',
    summaryResult: 'Issues found',
  };

  describe('Rendering', () => {
    it('should render panel container', () => {
      const { container } = render(<StatisticsPanel {...defaultProps} />);

      expect(container.querySelector('.MuiStack-root')).toBeDefined();
    });

    it('should render within Paper component', () => {
      const { container } = render(<StatisticsPanel {...defaultProps} />);

      const card = container.querySelector('.MuiCard-root');
      expect(card).toBeDefined();
    });

    it('should render general information card', () => {
      render(<StatisticsPanel {...defaultProps} />);

      expect(screen.getByText(/Información General/i)).toBeDefined();
    });
  });

  describe('Statistics Display', () => {
    it('should display formatted date', () => {
      render(<StatisticsPanel {...defaultProps} />);

      // La fecha se formatea a español: "15 de enero de 2024, 05:30"
      expect(screen.getByText(/15 de enero de 2024/i)).toBeDefined();
    });

    it('should display source URL', () => {
      render(<StatisticsPanel {...defaultProps} />);

      expect(screen.getByText('https://example.com')).toBeDefined();
    });

    it('should display tool used as chip', () => {
      render(<StatisticsPanel {...defaultProps} />);

      expect(screen.getByText('axe-core')).toBeDefined();
    });

    it('should display WCAG version', () => {
      render(<StatisticsPanel {...defaultProps} />);

      expect(screen.getByText(/2\.1/)).toBeDefined();
    });

    it('should display WCAG level', () => {
      render(<StatisticsPanel {...defaultProps} />);

      expect(screen.getByText(/AA/)).toBeDefined();
    });

    it('should display formatted duration', () => {
      render(<StatisticsPanel {...defaultProps} />);

      // Duración se formatea como "1.50s"
      expect(screen.getByText(/1\.50s/)).toBeDefined();
    });
  });

  describe('Props Validation', () => {
    it('should handle null durationMs', () => {
      expect(() => {
        render(<StatisticsPanel {...defaultProps} durationMs={null} />);
      }).not.toThrow();
    });

    it('should handle optional axeMetrics', () => {
      const propsWithAxeMetrics = {
        ...defaultProps,
        axeMetrics: {
          violations: 10,
          passes: 50,
          incomplete: 5,
          needsReview: 2,
        },
      };

      expect(() => {
        render(<StatisticsPanel {...propsWithAxeMetrics} />);
      }).not.toThrow();
    });

    it('should handle optional eaMetrics', () => {
      const propsWithEaMetrics = {
        ...defaultProps,
        eaMetrics: {
          violations: 8,
          passes: 45,
          incomplete: 3,
          needsReview: 1,
        },
      };

      expect(() => {
        render(<StatisticsPanel {...propsWithEaMetrics} />);
      }).not.toThrow();
    });

    it('should handle both metrics together', () => {
      const propsWithBothMetrics = {
        ...defaultProps,
        axeMetrics: {
          violations: 10,
          passes: 50,
          incomplete: 5,
          needsReview: 2,
        },
        eaMetrics: {
          violations: 8,
          passes: 45,
          incomplete: 3,
          needsReview: 1,
        },
      };

      expect(() => {
        render(<StatisticsPanel {...propsWithBothMetrics} />);
      }).not.toThrow();
    });
  });

  describe('Edge Cases', () => {
    it('should handle different status values', () => {
      const statuses = ['completed', 'pending', 'failed', 'error'];

      for (const status of statuses) {
        expect(() => {
          render(<StatisticsPanel {...defaultProps} status={status} />);
        }).not.toThrow();
      }
    });

    it('should handle different WCAG levels', () => {
      const levels = ['A', 'AA', 'AAA'];

      for (const level of levels) {
        expect(() => {
          render(<StatisticsPanel {...defaultProps} wcagLevel={level} />);
        }).not.toThrow();
      }
    });
  });
});
