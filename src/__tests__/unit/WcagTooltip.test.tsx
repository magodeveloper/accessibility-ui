/**
 * @fileoverview Tests simplificados para WcagTooltip Component
 * @module components/analysis/__tests__/WcagTooltip.test
 */

import { screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { renderWithProviders } from '@/__tests__/utils/renderWithProviders';
import { WcagTooltip, WcagBadgeWithTooltip } from '@/components/analysis/WcagTooltip';
import type { AnalysisError } from '@/types/analysis-results.types';

// Mock de react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: {
      changeLanguage: vi.fn(),
      language: 'es',
    },
  }),
  Trans: ({ children }: { children: React.ReactNode }) => children,
  I18nextProvider: ({ children }: { children: React.ReactNode }) => children,
}));

// Mock del hook useWcagCriteria
vi.mock('@/hooks/useWcagCriteria', () => ({
  useWcagCriteria: vi.fn(() => ({
    criteria: [
      {
        code: '1.4.3',
        principle: 'Perceivable',
        guideline: 'Distinguishable',
        description: 'Contrast (Minimum)',
        level: 'AA',
        slug: 'contrast-minimum',
        version: '2.1',
      },
      {
        code: '2.4.4',
        principle: 'Operable',
        guideline: 'Navigable',
        description: 'Link Purpose (In Context)',
        level: 'A',
        slug: 'link-purpose-in-context',
        version: '2.1',
      },
    ],
    isLoading: false,
    isError: false,
  })),
}));

const createMockError = (wcagCode: string = '1.4.3'): AnalysisError => ({
  id: 'error-1',
  description: 'Insufficient color contrast',
  impact: 'serious',
  wcag: {
    criterion: wcagCode,
    level: 'AA',
    principle: 'Perceivable',
    guideline: 'Distinguishable',
  },
  help: 'Ensure sufficient color contrast',
  helpUrl: 'https://dequeuniversity.com/rules/axe/4.4/color-contrast',
  nodes: [],
  tags: ['wcag2aa', 'wcag143'],
});

describe('WcagTooltip', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render children correctly', () => {
      const mockError = createMockError();

      renderWithProviders(
        <WcagTooltip error={mockError}>
          <span>Test Badge</span>
        </WcagTooltip>,
      );

      expect(screen.getByText('Test Badge')).toBeDefined();
    });

    it('should render when error has no WCAG codes', () => {
      const mockError = { ...createMockError(), wcag: undefined };

      renderWithProviders(
        <WcagTooltip error={mockError}>
          <span>Badge</span>
        </WcagTooltip>,
      );

      expect(screen.getByText('Badge')).toBeDefined();
    });

    it('should render with WCAG info', () => {
      const mockError = createMockError();

      renderWithProviders(
        <WcagTooltip error={mockError}>
          <button>Trigger</button>
        </WcagTooltip>,
      );

      expect(screen.getByRole('button')).toBeDefined();
    });
  });
});

describe('WcagBadgeWithTooltip', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render badge with WCAG code', () => {
      const mockError = createMockError('1.4.3');

      renderWithProviders(<WcagBadgeWithTooltip error={mockError} />);

      // Buscar el código WCAG en el documento
      const codeElement = screen.getByText('1.4.3');
      expect(codeElement).toBeDefined();
    });

    it('should not render when error has no WCAG codes', () => {
      const mockError = { ...createMockError(), wcag: undefined };

      const { container } = renderWithProviders(<WcagBadgeWithTooltip error={mockError} />);

      // No debe renderizar nada si no hay códigos WCAG
      expect(container.firstChild).toBeNull();
    });

    it('should display WCAG code in badge', () => {
      const mockError = createMockError();
      mockError.wcag = {
        criterion: '2.4.4',
        level: 'A',
        principle: 'Operable',
        guideline: 'Navigable',
      };

      renderWithProviders(<WcagBadgeWithTooltip error={mockError} />);

      // Debe mostrar el código (aparece en badge y tooltip, por eso usamos getAllByText)
      const elements = screen.getAllByText(/2\.4\.4/);
      expect(elements.length).toBeGreaterThan(0);
    });

    it('should render with custom variant', () => {
      const mockError = createMockError();

      renderWithProviders(<WcagBadgeWithTooltip error={mockError} variant="destructive" />);

      // Debe renderizar el código (aparece en múltiples lugares)
      const elements = screen.getAllByText(/1\.4\.3/);
      expect(elements.length).toBeGreaterThan(0);
    });
  });
});

describe('Integration Tests', () => {
  it('should work with multiple tooltips on same page', () => {
    const error1 = createMockError('1.4.3');
    const error2 = createMockError('2.4.4');

    renderWithProviders(
      <>
        <WcagBadgeWithTooltip error={error1} />
        <WcagBadgeWithTooltip error={error2} />
      </>,
    );

    // Deben renderizarse ambos códigos
    const elements143 = screen.getAllByText(/1\.4\.3/);
    const elements244 = screen.getAllByText(/2\.4\.4/);
    expect(elements143.length).toBeGreaterThan(0);
    expect(elements244.length).toBeGreaterThan(0);
  });

  it('should handle mixed error types in list', () => {
    const errors = [
      createMockError('1.4.3'),
      { ...createMockError(), wcag: undefined }, // Sin código WCAG
      createMockError('2.4.4'),
    ];

    renderWithProviders(
      <>
        {errors.map(error => (
          <WcagBadgeWithTooltip
            key={error.wcag?.criterion || `no-wcag-${error.message}`}
            error={error}
          />
        ))}
      </>,
    );

    // Debe renderizar solo los que tienen códigos WCAG
    const elements143 = screen.getAllByText(/1\.4\.3/);
    const elements244 = screen.getAllByText(/2\.4\.4/);
    expect(elements143.length).toBeGreaterThan(0);
    expect(elements244.length).toBeGreaterThan(0);
  });
});
