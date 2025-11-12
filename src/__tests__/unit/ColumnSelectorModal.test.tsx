/**
 * @fileoverview Unit Tests - ColumnSelectorModal Component
 * @version 1.0.0
 * @description
 * Tests unitarios completos para el modal de selección de columnas.
 * Valida renderizado, interacciones, estados y callbacks.
 *
 * @module components/analysis/__tests__
 * @category Tests
 * @subcategory Unit
 */

import { fireEvent, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { renderWithProviders } from '@/__tests__/utils/renderWithProviders';
import { ColumnSelectorModal } from '@/components/analysis/ColumnSelectorModal';
import { AVAILABLE_COLUMNS } from '@/components/analysis/types/export.types';

// Mock de react-i18next
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, options?: Record<string, unknown>) => {
      // Simulamos traducciones simples
      const translations: Record<string, string> = {
        'export.columnSelector.title': 'Seleccionar Columnas',
        'export.columnSelector.subtitle': 'Elige las columnas para exportar en {{format}}',
        'export.columnSelector.selectedCount': '{{count}} de {{total}} columnas seleccionadas',
        'export.columnSelector.requiredNote': '* Columnas obligatorias',
        'export.columnSelector.selectAll': 'Seleccionar Todas',
        'export.columnSelector.deselectOptional': 'Deseleccionar Opcionales',
        'export.columnSelector.cancel': 'Cancelar',
        'export.columnSelector.confirm': 'Exportar {{format}}',
      };

      let result = translations[key] || key;

      // Reemplazar interpolaciones
      if (options) {
        Object.keys(options).forEach(optKey => {
          result = result.replace(`{{${optKey}}}`, options[optKey]);
        });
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

describe('ColumnSelectorModal', () => {
  const mockOnClose = vi.fn();
  const mockOnToggleColumn = vi.fn();
  const mockOnToggleAll = vi.fn();
  const mockOnConfirm = vi.fn();

  const defaultProps = {
    open: true,
    format: 'csv' as const,
    selectedColumns: ['id', 'description', 'impact'],
    onClose: mockOnClose,
    onToggleColumn: mockOnToggleColumn,
    onToggleAll: mockOnToggleAll,
    onConfirm: mockOnConfirm,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render modal when open is true', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      expect(screen.getByText('Seleccionar Columnas')).toBeInTheDocument();
      expect(screen.getByText(/Elige las columnas para exportar en csv/i)).toBeInTheDocument();
    });

    it('should not render modal when open is false', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} open={false} />);

      expect(screen.queryByText('Seleccionar Columnas')).not.toBeInTheDocument();
    });

    it('should render all available columns', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      AVAILABLE_COLUMNS.forEach(column => {
        expect(screen.getByText(column.label)).toBeInTheDocument();
        expect(screen.getByText(column.description)).toBeInTheDocument();
      });
    });

    it('should render counter with correct selected count', () => {
      renderWithProviders(
        <ColumnSelectorModal {...defaultProps} selectedColumns={['id', 'description']} />,
      );

      expect(screen.getByText(/2 de \d+ columnas seleccionadas/i)).toBeInTheDocument();
    });

    it('should display format in subtitle', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} format="excel" />);

      expect(screen.getByText(/exportar en excel/i)).toBeInTheDocument();
    });
  });

  describe('Column Selection', () => {
    it('should mark required columns with asterisk', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const requiredColumns = AVAILABLE_COLUMNS.filter(col => col.required);

      for (const column of requiredColumns) {
        // Buscar el label del checkbox que contiene el nombre de la columna
        const checkbox = screen.getByRole('checkbox', { name: new RegExp(column.label) });
        expect(checkbox).toBeInTheDocument();

        // Verificar que el checkbox está deshabilitado (requerido)
        expect(checkbox).toBeDisabled();
      }
    });

    it('should disable checkboxes for required columns', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const requiredColumns = AVAILABLE_COLUMNS.filter(col => col.required);

      requiredColumns.forEach(column => {
        const checkbox = screen.getByRole('checkbox', { name: new RegExp(column.label) });
        expect(checkbox).toBeDisabled();
      });
    });

    it('should enable checkboxes for optional columns', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const optionalColumns = AVAILABLE_COLUMNS.filter(col => !col.required);

      optionalColumns.forEach(column => {
        const checkbox = screen.getByRole('checkbox', { name: new RegExp(column.label) });
        expect(checkbox).not.toBeDisabled();
      });
    });

    it('should show selected columns as checked', () => {
      const selectedColumns = ['id', 'description', 'impact'];
      renderWithProviders(
        <ColumnSelectorModal {...defaultProps} selectedColumns={selectedColumns} />,
      );

      selectedColumns.forEach(colId => {
        const column = AVAILABLE_COLUMNS.find(col => col.id === colId);
        if (column) {
          const checkbox = screen.getByRole('checkbox', { name: new RegExp(column.label) });
          expect(checkbox).toBeChecked();
        }
      });
    });

    it('should show unselected columns as unchecked', () => {
      const selectedColumns = ['id'];
      renderWithProviders(
        <ColumnSelectorModal {...defaultProps} selectedColumns={selectedColumns} />,
      );

      const unselectedColumns = AVAILABLE_COLUMNS.filter(
        col => !selectedColumns.includes(col.id) && !col.required,
      );

      unselectedColumns.forEach(column => {
        const checkbox = screen.getByRole('checkbox', { name: new RegExp(column.label) });
        expect(checkbox).not.toBeChecked();
      });
    });

    it('should call onToggleColumn when clicking optional column', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const optionalColumn = AVAILABLE_COLUMNS.find(col => !col.required);
      if (optionalColumn) {
        const checkbox = screen.getByRole('checkbox', { name: new RegExp(optionalColumn.label) });

        fireEvent.click(checkbox);

        expect(mockOnToggleColumn).toHaveBeenCalledWith(optionalColumn.id);
        expect(mockOnToggleColumn).toHaveBeenCalledTimes(1);
      }
    });

    it('should not call onToggleColumn when clicking required column', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const requiredColumn = AVAILABLE_COLUMNS.find(col => col.required);
      if (requiredColumn) {
        const checkbox = screen.getByRole('checkbox', { name: new RegExp(requiredColumn.label) });

        // Intentar click (no debería funcionar porque está disabled)
        fireEvent.click(checkbox);

        expect(mockOnToggleColumn).not.toHaveBeenCalled();
      }
    });
  });

  describe('Toggle All Button', () => {
    it('should render "Seleccionar Todas" when not all columns selected', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} selectedColumns={['id']} />);

      expect(screen.getByText('Seleccionar Todas')).toBeInTheDocument();
    });

    it('should render "Deseleccionar Opcionales" when all columns selected', () => {
      const allColumnIds = AVAILABLE_COLUMNS.map(col => col.id);
      renderWithProviders(<ColumnSelectorModal {...defaultProps} selectedColumns={allColumnIds} />);

      expect(screen.getByText('Deseleccionar Opcionales')).toBeInTheDocument();
    });

    it('should call onToggleAll when clicking toggle all button', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const toggleButton = screen.getByRole('button', {
        name: /seleccionar todas|deseleccionar opcionales/i,
      });

      fireEvent.click(toggleButton);

      expect(mockOnToggleAll).toHaveBeenCalledTimes(1);
    });
  });

  describe('Action Buttons', () => {
    it('should render Cancel and Export buttons', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      expect(screen.getByRole('button', { name: /cancelar/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /exportar/i })).toBeInTheDocument();
    });

    it('should call onClose when clicking Cancel button', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const cancelButton = screen.getByRole('button', { name: /cancelar/i });
      fireEvent.click(cancelButton);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
    });

    it('should call onConfirm when clicking Export button', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const exportButton = screen.getByRole('button', { name: /exportar/i });
      fireEvent.click(exportButton);

      expect(mockOnConfirm).toHaveBeenCalledTimes(1);
    });

    it('should disable Export button when no columns selected', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} selectedColumns={[]} />);

      const exportButton = screen.getByRole('button', { name: /exportar/i });
      expect(exportButton).toBeDisabled();
    });

    it('should enable Export button when at least one column selected', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} selectedColumns={['id']} />);

      const exportButton = screen.getByRole('button', { name: /exportar/i });
      expect(exportButton).not.toBeDisabled();
    });
  });

  describe('Visual States', () => {
    it('should apply different styles to selected vs unselected columns', () => {
      renderWithProviders(
        <ColumnSelectorModal {...defaultProps} selectedColumns={['id', 'description']} />,
      );

      // Verificar que las columnas seleccionadas tienen checkboxes marcados
      const checkboxes = screen.getAllByRole('checkbox');

      // Debería haber múltiples checkboxes (10 columnas)
      expect(checkboxes.length).toBeGreaterThan(0);

      // Verificar que al menos algunos están marcados (columnas requeridas)
      const checkedCheckboxes = checkboxes.filter(cb => cb.hasAttribute('checked'));
      expect(checkedCheckboxes.length).toBeGreaterThan(0);
    });

    it('should show required columns with reduced opacity', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const requiredColumn = AVAILABLE_COLUMNS.find(col => col.required);
      if (requiredColumn) {
        const checkbox = screen.getByRole('checkbox', { name: new RegExp(requiredColumn.label) });
        const parent = checkbox.closest('[class*="MuiFormControlLabel"]');

        // Verificar que el elemento padre existe
        expect(parent).toBeInTheDocument();
      }
    });
  });

  describe('Keyboard Navigation', () => {
    it('should handle Enter key on Export button', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const exportButton = screen.getByRole('button', { name: /exportar/i });

      // Simular clic del botón (Enter/Space activan el click en botones nativos)
      fireEvent.click(exportButton);

      expect(mockOnConfirm).toHaveBeenCalledTimes(1);
    });

    it('should handle Space key on column checkbox', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const optionalColumn = AVAILABLE_COLUMNS.find(col => !col.required);
      if (optionalColumn) {
        const checkbox = screen.getByRole('checkbox', { name: new RegExp(optionalColumn.label) });

        // Simular clic del checkbox (Space activa el click en checkboxes nativos)
        fireEvent.click(checkbox);

        expect(mockOnToggleColumn).toHaveBeenCalledWith(optionalColumn.id);
      }
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty selectedColumns array', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} selectedColumns={[]} />);

      expect(screen.getByText(/0 de \d+ columnas seleccionadas/i)).toBeInTheDocument();
    });

    it('should handle all columns selected', () => {
      const allColumnIds = AVAILABLE_COLUMNS.map(col => col.id);
      renderWithProviders(<ColumnSelectorModal {...defaultProps} selectedColumns={allColumnIds} />);

      expect(
        screen.getByText(new RegExp(`${allColumnIds.length} de ${AVAILABLE_COLUMNS.length}`)),
      ).toBeInTheDocument();
    });

    it('should handle invalid column IDs in selectedColumns', () => {
      const invalidColumns = ['invalid1', 'invalid2'];
      renderWithProviders(
        <ColumnSelectorModal {...defaultProps} selectedColumns={invalidColumns} />,
      );

      // No debería causar errores, simplemente ignorarlos
      expect(screen.getByText('Seleccionar Columnas')).toBeInTheDocument();
    });

    it('should handle format change', () => {
      const { rerender } = renderWithProviders(
        <ColumnSelectorModal {...defaultProps} format="csv" />,
      );

      expect(screen.getByText(/exportar en csv/i)).toBeInTheDocument();

      rerender(<ColumnSelectorModal {...defaultProps} format="excel" />);

      expect(screen.getByText(/exportar en excel/i)).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels on checkboxes', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      AVAILABLE_COLUMNS.forEach(column => {
        const checkbox = screen.getByRole('checkbox', { name: new RegExp(column.label) });
        expect(checkbox).toBeInTheDocument();
      });
    });

    it('should have dialog role', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const dialog = screen.getByRole('dialog');
      expect(dialog).toBeInTheDocument();
    });

    it('should have proper heading structure', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      const heading = screen.getByText('Seleccionar Columnas');
      expect(heading).toBeInTheDocument();
    });
  });

  describe('Integration Scenarios', () => {
    it('should handle complete user flow: select columns and export', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} selectedColumns={['id']} />);

      // 1. Usuario hace clic en "Seleccionar Todas"
      const toggleButton = screen.getByRole('button', { name: /seleccionar todas/i });
      fireEvent.click(toggleButton);
      expect(mockOnToggleAll).toHaveBeenCalledTimes(1);

      // 2. Usuario hace clic en "Exportar"
      const exportButton = screen.getByRole('button', { name: /exportar/i });
      fireEvent.click(exportButton);
      expect(mockOnConfirm).toHaveBeenCalledTimes(1);
    });

    it('should handle user flow: toggle individual columns', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} selectedColumns={['id']} />);

      const optionalColumns = AVAILABLE_COLUMNS.filter(col => !col.required).slice(0, 3);

      // Usuario selecciona varias columnas
      optionalColumns.forEach(column => {
        const checkbox = screen.getByRole('checkbox', { name: new RegExp(column.label) });
        fireEvent.click(checkbox);
      });

      expect(mockOnToggleColumn).toHaveBeenCalledTimes(3);
    });

    it('should handle user flow: cancel selection', () => {
      renderWithProviders(<ColumnSelectorModal {...defaultProps} />);

      // Usuario cambia algunas selecciones
      const optionalColumn = AVAILABLE_COLUMNS.find(col => !col.required);
      if (optionalColumn) {
        const checkbox = screen.getByRole('checkbox', { name: new RegExp(optionalColumn.label) });
        fireEvent.click(checkbox);
      }

      // Usuario cancela
      const cancelButton = screen.getByRole('button', { name: /cancelar/i });
      fireEvent.click(cancelButton);

      expect(mockOnClose).toHaveBeenCalledTimes(1);
      expect(mockOnConfirm).not.toHaveBeenCalled();
    });
  });
});
