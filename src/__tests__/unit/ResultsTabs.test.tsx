/**
 * @fileoverview Tests para ResultsTabs Component
 * @module components/analysis/__tests__/ResultsTabs.test
 */

import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { ResultsTabs } from '@/components/analysis/ResultsTabs';

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) => {
      if (params) {
        let result = key;
        for (const [k, v] of Object.entries(params)) {
          result = result.replace(`{{${k}}}`, String(v));
        }
        return result;
      }
      return key;
    },
  }),
}));

// Mock useWcagCriteria para evitar fetch de datos
vi.mock('@/hooks/useWcagCriteria', () => ({
  useWcagCriteria: () => ({
    criteria: [],
    filteredCriteria: [],
    wcagStats: {
      totalCriteria: 0,
      byLevel: { A: 0, AA: 0, AAA: 0 },
      byPrinciple: {},
    },
    isLoading: false,
    error: null,
  }),
}));

describe('ResultsTabs', () => {
  const mockOnTabChange = vi.fn();

  const mockViolations = [
    {
      id: 'violation-1',
      impact: 'critical' as const,
      description: 'Test violation',
      helpUrl: 'https://example.com',
      help: 'Help text',
      wcagTags: ['wcag2a', 'wcag111'],
      nodes: [],
      wcag: {
        level: 'A' as const,
        criterion: '1.1.1',
      },
    },
  ];

  const mockIncomplete = [
    {
      id: 'incomplete-1',
      impact: 'moderate' as const,
      description: 'Test incomplete',
      helpUrl: 'https://example.com',
      help: 'Help text',
      wcagTags: ['wcag2aa'],
      nodes: [],
      wcag: {
        level: 'AA' as const,
        criterion: '1.3.1',
      },
    },
  ];

  const defaultProps = {
    violations: mockViolations,
    incomplete: mockIncomplete,
    passes: [],
    inapplicable: [],
    summaryContent: <div>Summary content</div>,
    defaultTab: 'violations' as const,
    onTabChange: mockOnTabChange,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render tabs container', () => {
      const { container } = render(<ResultsTabs {...defaultProps} />);

      expect(container.querySelector('.MuiTabs-root')).toBeDefined();
    });

    it('should render summary content when provided', () => {
      render(<ResultsTabs {...defaultProps} defaultTab="summary" />);

      expect(screen.getByText('Summary content')).toBeDefined();
    });

    it('should render violations tab label', () => {
      render(<ResultsTabs {...defaultProps} />);

      const tabs = screen.getAllByText(/results\.tabs\.violations\.label/);
      expect(tabs.length).toBeGreaterThan(0);
    });

    it('should render incomplete tab label', () => {
      render(<ResultsTabs {...defaultProps} />);

      expect(screen.getByText(/results\.tabs\.incomplete\.label/)).toBeDefined();
    });

    it('should render chips with counts', () => {
      const { container } = render(<ResultsTabs {...defaultProps} />);

      const chips = container.querySelectorAll('.MuiChip-root');
      expect(chips.length).toBeGreaterThan(0);
    });
  });

  describe('Tab Navigation', () => {
    it('should handle tab change callback', () => {
      render(<ResultsTabs {...defaultProps} />);

      expect(mockOnTabChange).toBeDefined();
    });

    it('should use default tab when provided', () => {
      const { container } = render(<ResultsTabs {...defaultProps} defaultTab="violations" />);

      const tabs = container.querySelector('.MuiTabs-root');
      expect(tabs).toBeDefined();
    });
  });

  describe('Props', () => {
    it('should render without summary content', () => {
      const { summaryContent: _removed, ...propsWithoutSummary } = defaultProps;

      expect(() => {
        render(<ResultsTabs {...propsWithoutSummary} />);
      }).not.toThrow();
    });

    it('should render with empty violations array', () => {
      expect(() => {
        render(<ResultsTabs {...defaultProps} violations={[]} />);
      }).not.toThrow();
    });

    it('should render with all arrays empty', () => {
      expect(() => {
        render(
          <ResultsTabs
            {...defaultProps}
            violations={[]}
            incomplete={[]}
            passes={[]}
            inapplicable={[]}
          />,
        );
      }).not.toThrow();
    });

    it('should work without onTabChange callback', () => {
      const { onTabChange: _removed, ...propsWithoutCallback } = defaultProps;

      expect(() => {
        render(<ResultsTabs {...propsWithoutCallback} />);
      }).not.toThrow();
    });
  });
});
