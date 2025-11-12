/**
 * @fileoverview Unit Tests - ExportHistoryModal Component
 * @version 1.0.0
 * @description
 * Tests unitarios completos para el modal de historial de exportaciones.
 * Valida renderizado, estados, iconos, callbacks y formateo.
 *
 * @module components/analysis/__tests__
 * @category Tests
 * @subcategory Unit
 */

import { fireEvent, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { renderWithProviders } from '@/__tests__/utils/renderWithProviders';
import { ExportHistoryModal } from '@/components/analysis/ExportHistoryModal';
import type { ExportHistoryItem } from '@/components/analysis/types/export.types';

// Mock de react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: { count?: number }) => {
      const translations: Record<string, string> = {
        'analysis.export.history.title': 'Historial de Exportaciones',
        'analysis.export.history.subtitle': 'Últimas {{count}} exportaciones realizadas',
        'analysis.export.history.empty.title': 'No hay exportaciones recientes',
        'analysis.export.history.empty.description':
          'Las exportaciones aparecerán aquí automáticamente',
        'analysis.export.history.close': 'Cerrar historial',
        'analysis.export.history.clearHistory': 'Limpiar historial',
        'analysis.export.history.columns': '{{count}} columnas',
      };

      let result = translations[key] || key;

      // Reemplazar interpolaciones
      if (options?.count !== undefined) {
        result = result.replace('{{count}}', String(options.count));
      }

      return result;
    },
    i18n: {
      changeLanguage: vi.fn(),
      language: 'es',
    },
  }),
  Trans: ({ children }: { children: React.ReactNode }) => children,
  I18nextProvider: ({ children }: { children: React.ReactNode }) => children,
}));

describe('ExportHistoryModal', () => {
  const mockOnClose = vi.fn();
  const mockOnClearHistory = vi.fn();

  const sampleHistory: ExportHistoryItem[] = [
    {
      id: '1',
      filename: 'reporte-accesibilidad.csv',
      format: 'csv',
      timestamp: new Date('2024-01-15T10:30:00'),
      size: '125 KB',
      columnsCount: 8,
    },
    {
      id: '2',
      filename: 'analisis-wcag.json',
      format: 'json',
      timestamp: new Date('2024-01-15T09:15:00'),
      size: '89 KB',
      columnsCount: 10,
    },
    {
      id: '3',
      filename: 'export-completo.xlsx',
      format: 'excel',
      timestamp: new Date('2024-01-14T16:45:00'),
      columnsCount: 12,
    },
  ];

  beforeEach(() => {
    mockOnClose.mockClear();
    mockOnClearHistory.mockClear();
  });

  describe('Component Rendering', () => {
    it('should render modal when open is true', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={[]}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.getByText('Historial de Exportaciones')).toBeDefined();
    });

    it('should not render modal when open is false', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={false}
          history={[]}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.queryByText('Historial de Exportaciones')).toBeNull();
    });
  });

  describe('Empty State', () => {
    it('should show empty state when history is empty', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={[]}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.getByText('No hay exportaciones recientes')).toBeDefined();
      expect(screen.getByText('Las exportaciones aparecerán aquí automáticamente')).toBeDefined();
    });

    it('should not show clear history button when history is empty', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={[]}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      const clearButton = screen.queryByRole('button', { name: /limpiar historial/i });
      expect(clearButton).toBeNull();
    });
  });

  describe('History List', () => {
    it('should render all history items', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      for (const item of sampleHistory) {
        expect(screen.getByText(item.filename)).toBeDefined();
      }
    });

    it('should display counter with correct number', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.getByText(/Últimas 3 exportaciones realizadas/i)).toBeDefined();
    });

    it('should render file size when available', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.getByText('125 KB')).toBeDefined();
      expect(screen.getByText('89 KB')).toBeDefined();
    });

    it('should render columns count when available', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.getByText('8 columnas')).toBeDefined();
      expect(screen.getByText('10 columnas')).toBeDefined();
      expect(screen.getByText('12 columnas')).toBeDefined();
    });
  });

  describe('Format Icons and Badges', () => {
    it('should render CSV format chip', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      const csvChip = screen.getByText('CSV');
      expect(csvChip).toBeDefined();
    });

    it('should render JSON format chip', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      const jsonChip = screen.getByText('JSON');
      expect(jsonChip).toBeDefined();
    });

    it('should render Excel format chip', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      const excelChip = screen.getByText('EXCEL');
      expect(excelChip).toBeDefined();
    });

    it('should handle PDF format', () => {
      const pdfHistory: ExportHistoryItem[] = [
        {
          id: '1',
          filename: 'reporte.pdf',
          format: 'pdf',
          timestamp: new Date(),
        },
      ];

      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={pdfHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.getByText('PDF')).toBeDefined();
    });

    it('should handle HTML format', () => {
      const htmlHistory: ExportHistoryItem[] = [
        {
          id: '1',
          filename: 'reporte.html',
          format: 'html',
          timestamp: new Date(),
        },
      ];

      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={htmlHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.getByText('HTML')).toBeDefined();
    });
  });

  describe('User Interactions', () => {
    it('should call onClose when close button is clicked', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      const closeButton = screen.getByRole('button', { name: /cerrar historial/i });
      fireEvent.click(closeButton);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should call onClearHistory when clear button is clicked', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      const clearButton = screen.getByRole('button', { name: /limpiar historial/i });
      fireEvent.click(clearButton);

      expect(mockOnClearHistory).toHaveBeenCalledTimes(1);
    });

    it('should show clear button only when history has items', () => {
      const { rerender } = renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={[]}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.queryByRole('button', { name: /limpiar historial/i })).toBeNull();

      rerender(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.getByRole('button', { name: /limpiar historial/i })).toBeDefined();
    });
  });

  describe('Edge Cases', () => {
    it('should handle single item in history', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={[sampleHistory[0]]}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.getByText('reporte-accesibilidad.csv')).toBeDefined();
      expect(screen.getByText(/Últimas 1 exportaciones realizadas/i)).toBeDefined();
    });

    it('should handle item without optional fields', () => {
      const minimalHistory: ExportHistoryItem[] = [
        {
          id: '1',
          filename: 'minimal.csv',
          format: 'csv',
          timestamp: new Date(),
        },
      ];

      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={minimalHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.getByText('minimal.csv')).toBeDefined();
      // No debería mostrar tamaño ni columnas
      expect(screen.queryByText(/KB/i)).toBeNull();
    });

    it('should handle large history list', () => {
      const largeHistory: ExportHistoryItem[] = Array.from({ length: 20 }, (_, i) => ({
        id: String(i + 1),
        filename: `export-${i + 1}.csv`,
        format: 'csv' as const,
        timestamp: new Date(),
      }));

      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={largeHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      expect(screen.getByText(/Últimas 20 exportaciones realizadas/i)).toBeDefined();
    });
  });

  describe('Accessibility', () => {
    it('should have dialog role', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeDefined();
    });

    it('should have close button with accessible label', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      const closeButton = screen.getByRole('button', { name: /cerrar historial/i });
      expect(closeButton).toBeDefined();
    });

    it('should have clear button with accessible label', () => {
      renderWithProviders(
        <ExportHistoryModal
          open={true}
          history={sampleHistory}
          onClose={mockOnClose}
          onClearHistory={mockOnClearHistory}
        />,
      );

      const clearButton = screen.getByRole('button', { name: /limpiar historial/i });
      expect(clearButton).toBeDefined();
    });
  });
});
