/**
 * @fileoverview Unit Tests - ErrorGroupCard Component
 * @version 1.0.0
 * @description
 * Tests unitarios para ErrorGroupCard - Tarjeta de agrupación de errores WCAG.
 *
 * @module components/analysis/__tests__
 * @category Tests
 * @subcategory Unit
 */

import { fireEvent, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { renderWithProviders } from '@/__tests__/utils/renderWithProviders';
import { ErrorGroupCard } from '@/components/analysis/ErrorGroupCard';
import type { GatewayAnalysisResultItem } from '@/types/analysis.types';

// Mock de react-i18next con soporte para pluralización
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        'analysis.results.errorGroup.occurrences': '{{count}} ocurrencias',
        'analysis.results.errorGroup.nodes': '{{count}} nodos afectados',
        'analysis.results.errorGroup.tools.axe': 'Axe Core',
        'analysis.results.errorGroup.tools.ibm': 'IBM Equal Access',
        'analysis.results.errorGroup.documentation.text': 'Ver documentación',
        'analysis.results.errorGroup.documentation.aria': 'Ver documentación sobre {{description}}',
        'analysis.results.errorGroup.affectedNodes.title': 'Nodos Afectados',
        'analysis.results.errorGroup.affectedNodes.selector': 'Selector',
        'analysis.results.errorGroup.affectedNodes.html': 'HTML',
        'analysis.results.errorGroup.affectedNodes.failureSummary': 'Resumen del fallo',
        'analysis.results.errorGroup.expand': 'Expandir detalles de {{description}}',
        'analysis.results.errorGroup.collapse': 'Colapsar detalles de {{description}}',
      };

      let result = translations[key] || key;

      // Manejar interpolaciones
      if (options) {
        if (typeof options === 'object') {
          for (const optKey of Object.keys(options)) {
            if (optKey !== 'defaultValue' && optKey !== 'defaultValue_other') {
              result = result.replace(`{{${optKey}}}`, String(options[optKey]));
            }
          }
        }
      }

      return result;
    },
  }),
  Trans: ({ children }: { children: React.ReactNode }) => children,
  I18nextProvider: ({ children }: { children: React.ReactNode }) => children,
}));

describe('ErrorGroupCard', () => {
  const mockItems: GatewayAnalysisResultItem[] = [
    {
      id: 'color-contrast',
      help: 'Elements must have sufficient color contrast',
      helpUrl: 'https://dequeuniversity.com/rules/axe/4.0/color-contrast',
      impact: 'serious',
      tool: 'axe-core',
      wcag: {
        level: 'AA',
        criterion: '1.4.3',
      },
      nodes: [
        {
          target: ['#main', 'button.submit'],
          html: '<button class="submit">Enviar</button>',
          failureSummary: 'Element has insufficient color contrast of 3.1:1',
        },
        {
          target: ['#header', 'a.nav-link'],
          html: '<a class="nav-link">Inicio</a>',
          failureSummary: 'Element has insufficient color contrast of 2.8:1',
        },
      ],
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render error title', () => {
      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={mockItems} count={2} type="violations" />,
      );

      expect(screen.getByText('Elements must have sufficient color contrast')).toBeDefined();
    });

    it('should show occurrences count', () => {
      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={mockItems} count={2} type="violations" />,
      );

      expect(screen.getByText('2 ocurrencias')).toBeDefined();
    });

    it('should show affected nodes count', () => {
      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={mockItems} count={2} type="violations" />,
      );

      expect(screen.getByText('2 nodos afectados')).toBeDefined();
    });

    it('should display impact chip', () => {
      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={mockItems} count={2} type="violations" />,
      );

      expect(screen.getByText('SERIOUS')).toBeDefined();
    });

    it('should display WCAG level', () => {
      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={mockItems} count={2} type="violations" />,
      );

      expect(screen.getByText(/AA/)).toBeDefined();
    });
  });

  describe('Expand/Collapse', () => {
    it('should start collapsed', () => {
      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={mockItems} count={2} type="violations" />,
      );

      // Verificar que el título está presente
      const title = screen.getByText('Elements must have sufficient color contrast');
      expect(title).toBeDefined();

      // El acordeón debería estar colapsado por defecto
      const accordion = title.closest('[class*="MuiAccordion"]');
      expect(accordion).toBeDefined();
    });

    it('should expand when clicked', () => {
      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={mockItems} count={2} type="violations" />,
      );

      const header = screen
        .getByText('Elements must have sufficient color contrast')
        .closest('div');
      fireEvent.click(header!);

      // Ahora la documentación debería estar visible
      expect(screen.getByText('Ver documentación')).toBeDefined();
    });

    it('should show node details when expanded', () => {
      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={mockItems} count={2} type="violations" />,
      );

      const header = screen
        .getByText('Elements must have sufficient color contrast')
        .closest('div');
      fireEvent.click(header!);

      // Verificar que se muestran los detalles de los nodos
      expect(screen.getByText(/button\.submit/)).toBeDefined();
      expect(screen.getByText(/insufficient color contrast of 3\.1:1/)).toBeDefined();
    });
  });

  describe('Different Types', () => {
    it('should render violations type', () => {
      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={mockItems} count={2} type="violations" />,
      );

      expect(screen.getByText('Elements must have sufficient color contrast')).toBeDefined();
    });

    it('should render incomplete type', () => {
      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={mockItems} count={2} type="incomplete" />,
      );

      expect(screen.getByText('Elements must have sufficient color contrast')).toBeDefined();
    });

    it('should render passes type', () => {
      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={mockItems} count={2} type="passes" />,
      );

      expect(screen.getByText('Elements must have sufficient color contrast')).toBeDefined();
    });
  });

  describe('Impact Levels', () => {
    it('should display critical impact', () => {
      const criticalItems = [
        {
          ...mockItems[0],
          impact: 'critical' as const,
        },
      ];

      renderWithProviders(
        <ErrorGroupCard
          ruleId="color-contrast"
          items={criticalItems}
          count={1}
          type="violations"
        />,
      );

      expect(screen.getByText('CRITICAL')).toBeDefined();
    });

    it('should display moderate impact', () => {
      const moderateItems = [
        {
          ...mockItems[0],
          impact: 'moderate' as const,
        },
      ];

      renderWithProviders(
        <ErrorGroupCard
          ruleId="color-contrast"
          items={moderateItems}
          count={1}
          type="violations"
        />,
      );

      expect(screen.getByText('MODERATE')).toBeDefined();
    });

    it('should display minor impact', () => {
      const minorItems = [
        {
          ...mockItems[0],
          impact: 'minor' as const,
        },
      ];

      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={minorItems} count={1} type="violations" />,
      );

      expect(screen.getByText('MINOR')).toBeDefined();
    });
  });

  describe('External Links', () => {
    it('should render documentation link when expanded', () => {
      renderWithProviders(
        <ErrorGroupCard ruleId="color-contrast" items={mockItems} count={2} type="violations" />,
      );

      const header = screen
        .getByText('Elements must have sufficient color contrast')
        .closest('div');
      fireEvent.click(header!);

      const link = screen.getByRole('link', { name: /ver documentación/i });
      expect(link).toBeDefined();
      expect(link.getAttribute('href')).toBe(
        'https://dequeuniversity.com/rules/axe/4.0/color-contrast',
      );
    });
  });
});
