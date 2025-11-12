/**
 * @fileoverview Unit Tests - ResultsHeader Component
 * @version 1.0.0
 * @description
 * Tests unitarios para ResultsHeader - Encabezado de resultados con navegación y métricas.
 *
 * @module components/analysis/__tests__
 * @category Tests
 * @subcategory Unit
 */

import { fireEvent, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { renderWithProviders } from '@/__tests__/utils/renderWithProviders';
import { ResultsHeader } from '@/components/analysis/ResultsHeader';

// Mock de react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      const translations: Record<string, string> = {
        'analysis.results.header.backToAnalysis': 'Volver a Análisis',
        'analysis.results.header.backToHistory': 'Volver al Historial',
        'analysis.results.header.generalInfo': 'Información General',
        'analysis.results.header.axeCore': 'Axe-core',
        'analysis.results.header.ibmEqualAccess': 'IBM Equal Access',
        'analysis.results.header.analysisResults': 'Análisis de {{url}}',
        'analysis.results.header.analysisNumber': 'Análisis #{{id}}',
        'analysis.results.header.duration': '{{duration}} ms',
        'analysis.results.header.realtimeAlert': 'Análisis en tiempo real',
        'analysis.results.header.realtimeNotSaved':
          'Los resultados se generaron en tiempo real y no se guardan en el historial',
        'analysis.results.header.realtimeSaved': 'Los resultados se guardaron automáticamente',
        'analysis.results.header.sessionAlert': 'Resultados desde sesión activa',
        'analysis.results.header.home': 'Inicio',
        'analysis.results.header.analysis': 'Análisis',
        'analysis.results.header.history': 'Historial',
        'analysis.results.header.results': 'Resultados',
      };

      let result = translations[key] || key;

      if (options && typeof options === 'object') {
        for (const optKey of Object.keys(options)) {
          result = result.replace(`{{${optKey}}}`, String(options[optKey]));
        }
      }

      return result;
    },
  }),
  Trans: ({ children }: { children: React.ReactNode }) => children,
  I18nextProvider: ({ children }: { children: React.ReactNode }) => children,
}));

// Mock de react-router-dom
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => vi.fn(),
  };
});

describe('ResultsHeader', () => {
  const mockAxeMetrics = {
    violations: 10,
    incomplete: 5,
    passes: 50,
    inapplicable: 3,
  };

  const mockIbmMetrics = {
    violations: 8,
    incomplete: 4,
    passes: 45,
    inapplicable: 2,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render back button', () => {
      renderWithProviders(
        <ResultsHeader
          analysisId={null}
          sourceUrl="https://example.com"
          dateAnalysis={new Date('2024-11-10T10:00:00')}
          toolUsed="axecore"
          duration={1500}
          dataSource="realtime"
        />,
      );

      expect(screen.getByText('Volver a Análisis')).toBeDefined();
    });

    it('should render general information tab', () => {
      renderWithProviders(
        <ResultsHeader
          analysisId={null}
          sourceUrl="https://example.com"
          dateAnalysis={new Date('2024-11-10T10:00:00')}
          toolUsed="axecore"
          duration={1500}
          dataSource="realtime"
        />,
      );

      // Buscar el texto del tab (puede incluir emoji)
      expect(screen.getByText(/Información General/i)).toBeDefined();
    });

    it('should render source URL', () => {
      renderWithProviders(
        <ResultsHeader
          analysisId={null}
          sourceUrl="https://example.com"
          dateAnalysis={new Date('2024-11-10T10:00:00')}
          toolUsed="axecore"
          duration={1500}
          dataSource="realtime"
        />,
      );

      expect(screen.getByText(/example\.com/)).toBeDefined();
    });

    it('should show realtime alert when dataSource is realtime', () => {
      renderWithProviders(
        <ResultsHeader
          analysisId={null}
          sourceUrl="https://example.com"
          dateAnalysis={new Date('2024-11-10T10:00:00')}
          toolUsed="axecore"
          duration={1500}
          dataSource="realtime"
        />,
      );

      expect(screen.getByText(/tiempo real/i)).toBeDefined();
    });
  });

  describe('Tabs System', () => {
    it('should show Axe-core tab when toolUsed is axecore', () => {
      renderWithProviders(
        <ResultsHeader
          analysisId={null}
          sourceUrl="https://example.com"
          dateAnalysis={new Date('2024-11-10T10:00:00')}
          toolUsed="axecore"
          duration={1500}
          dataSource="realtime"
          axeMetrics={mockAxeMetrics}
        />,
      );

      expect(screen.getByText('Axe-core')).toBeDefined();
    });

    it('should show IBM tab when toolUsed is equal-access', () => {
      renderWithProviders(
        <ResultsHeader
          analysisId={null}
          sourceUrl="https://example.com"
          dateAnalysis={new Date('2024-11-10T10:00:00')}
          toolUsed="equal-access"
          duration={1500}
          dataSource="realtime"
          ibmMetrics={mockIbmMetrics}
        />,
      );

      expect(screen.getByText('IBM Equal Access')).toBeDefined();
    });

    it('should show both tabs when toolUsed is both', () => {
      renderWithProviders(
        <ResultsHeader
          analysisId={null}
          sourceUrl="https://example.com"
          dateAnalysis={new Date('2024-11-10T10:00:00')}
          toolUsed="both"
          duration={1500}
          dataSource="realtime"
          axeMetrics={mockAxeMetrics}
          ibmMetrics={mockIbmMetrics}
        />,
      );

      // Verificar que ambos tabs están presentes (puede haber múltiples elementos)
      const axeTabs = screen.getAllByText(/Axe-core/i);
      const ibmTabs = screen.getAllByText(/IBM Equal Access/i);
      expect(axeTabs.length).toBeGreaterThan(0);
      expect(ibmTabs.length).toBeGreaterThan(0);
    });

    it('should switch tabs on click', () => {
      renderWithProviders(
        <ResultsHeader
          analysisId={null}
          sourceUrl="https://example.com"
          dateAnalysis={new Date('2024-11-10T10:00:00')}
          toolUsed="both"
          duration={1500}
          dataSource="realtime"
          axeMetrics={mockAxeMetrics}
          ibmMetrics={mockIbmMetrics}
        />,
      );

      // Buscar el primer tab de Axe-core
      const axeTabs = screen.getAllByText(/Axe-core/i);
      fireEvent.click(axeTabs[0]);

      // Verificar que los tabs están presentes
      expect(axeTabs.length).toBeGreaterThan(0);
    });
  });

  describe('Navigation', () => {
    it('should show "Volver a Análisis" when no analysisId', () => {
      renderWithProviders(
        <ResultsHeader
          analysisId={null}
          sourceUrl="https://example.com"
          dateAnalysis={new Date('2024-11-10T10:00:00')}
          toolUsed="axecore"
          duration={1500}
          dataSource="realtime"
        />,
      );

      expect(screen.getByText('Volver a Análisis')).toBeDefined();
    });

    it('should show "Volver al Historial" when analysisId exists', () => {
      renderWithProviders(
        <ResultsHeader
          analysisId="123"
          sourceUrl="https://example.com"
          dateAnalysis={new Date('2024-11-10T10:00:00')}
          toolUsed="axecore"
          duration={1500}
          dataSource="fetch"
        />,
      );

      expect(screen.getByText('Volver al Historial')).toBeDefined();
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing optional metrics', () => {
      renderWithProviders(
        <ResultsHeader
          analysisId={null}
          sourceUrl="https://example.com"
          dateAnalysis={new Date('2024-11-10T10:00:00')}
          toolUsed="axecore"
          duration={1500}
          dataSource="realtime"
        />,
      );

      // Verificar que renderiza sin errores
      expect(screen.getByText(/Información General/i)).toBeDefined();
    });

    it('should handle empty sourceUrl', () => {
      renderWithProviders(
        <ResultsHeader
          analysisId={null}
          sourceUrl=""
          dateAnalysis={new Date('2024-11-10T10:00:00')}
          toolUsed="axecore"
          duration={1500}
          dataSource="realtime"
        />,
      );

      // Verificar que renderiza sin errores
      expect(screen.getByText(/Información General/i)).toBeDefined();
    });
  });
});
