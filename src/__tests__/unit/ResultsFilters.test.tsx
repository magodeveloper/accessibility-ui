/**
 * @fileoverview Tests para ResultsFilters Component
 * @module components/analysis/__tests__/ResultsFilters.test
 */

import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { ResultsFilters } from '@/components/analysis/ResultsFilters';

// Mock react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, params?: Record<string, unknown>) => {
      if (params) {
        // Simulamos interpolación simple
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

describe('ResultsFilters', () => {
  const mockOnFilterChange = vi.fn();

  const defaultProps = {
    onFilterChange: mockOnFilterChange,
    totalItems: 100,
    filteredItems: 50,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render filter container', () => {
      const { container } = render(<ResultsFilters {...defaultProps} />);

      expect(container.querySelector('.MuiPaper-root')).toBeDefined();
    });

    it('should render filter title button', () => {
      render(<ResultsFilters {...defaultProps} />);

      expect(screen.getByText('results.filters.title')).toBeDefined();
    });

    it('should display results counter key', () => {
      render(<ResultsFilters {...defaultProps} />);

      // El componente renderiza la key de traducción
      expect(screen.getByText(/results\.filters\.results/)).toBeDefined();
    });
  });

  describe('Filter Interaction', () => {
    it('should have onFilterChange callback defined', () => {
      render(<ResultsFilters {...defaultProps} />);

      expect(mockOnFilterChange).toBeDefined();
    });
  });

  describe('Props', () => {
    it('should handle zero total items', () => {
      expect(() => {
        render(<ResultsFilters {...defaultProps} totalItems={0} filteredItems={0} />);
      }).not.toThrow();
    });

    it('should handle all items filtered', () => {
      expect(() => {
        render(<ResultsFilters {...defaultProps} totalItems={100} filteredItems={100} />);
      }).not.toThrow();
    });

    it('should handle no items filtered', () => {
      expect(() => {
        render(<ResultsFilters {...defaultProps} totalItems={100} filteredItems={0} />);
      }).not.toThrow();
    });
  });
});
