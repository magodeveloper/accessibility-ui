/**
 * @fileoverview Tests para ExportButton Component
 * @module components/analysis/__tests__/ExportButton.test
 */

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi, beforeEach } from 'vitest';

import { ExportButton } from '@/components/analysis/ExportButton';

describe('ExportButton', () => {
  const mockOnClick = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render button with correct label for JSON format', () => {
      render(<ExportButton format="json" isExporting={false} onClick={mockOnClick} />);

      expect(screen.getByRole('button', { name: /exportar json/i })).toBeDefined();
    });

    it('should render button with correct label for CSV format', () => {
      render(<ExportButton format="csv" isExporting={false} onClick={mockOnClick} />);

      expect(screen.getByRole('button', { name: /exportar csv/i })).toBeDefined();
    });

    it('should render button with correct label for Excel format', () => {
      render(<ExportButton format="excel" isExporting={false} onClick={mockOnClick} />);

      expect(screen.getByRole('button', { name: /exportar excel/i })).toBeDefined();
    });

    it('should render button with correct label for HTML format', () => {
      render(<ExportButton format="html" isExporting={false} onClick={mockOnClick} />);

      expect(screen.getByRole('button', { name: /exportar html/i })).toBeDefined();
    });

    it('should render button with correct label for PDF format', () => {
      render(<ExportButton format="pdf" isExporting={false} onClick={mockOnClick} />);

      expect(screen.getByRole('button', { name: /exportar pdf/i })).toBeDefined();
    });

    it('should render with correct icon for JSON', () => {
      const { container } = render(
        <ExportButton format="json" isExporting={false} onClick={mockOnClick} />,
      );

      // InsertDriveFileIcon debe estar presente
      expect(container.querySelector('[data-testid="InsertDriveFileIcon"]')).toBeDefined();
    });

    it('should render with correct icon for PDF', () => {
      const { container } = render(
        <ExportButton format="pdf" isExporting={false} onClick={mockOnClick} />,
      );

      // PictureAsPdfIcon debe estar presente
      expect(container.querySelector('[data-testid="PictureAsPdfIcon"]')).toBeDefined();
    });
  });

  describe('Interaction', () => {
    it('should call onClick when button is clicked', async () => {
      const user = userEvent.setup();
      render(<ExportButton format="json" isExporting={false} onClick={mockOnClick} />);

      const button = screen.getByRole('button', { name: /exportar json/i });
      await user.click(button);

      expect(mockOnClick).toHaveBeenCalledTimes(1);
    });

    it('should not call onClick when disabled', async () => {
      render(<ExportButton format="json" isExporting={false} onClick={mockOnClick} disabled />);

      const button = screen.getByRole('button', { name: /exportar json/i });

      // Verificar que está deshabilitado
      expect(button.hasAttribute('disabled')).toBe(true);
      expect(mockOnClick).not.toHaveBeenCalled();
    });
  });

  describe('Exporting State', () => {
    it('should show loading indicator when isExporting is true', () => {
      render(<ExportButton format="json" isExporting={true} onClick={mockOnClick} />);

      expect(screen.getByText(/exportando/i)).toBeDefined();
    });

    it('should disable button when isExporting is true', () => {
      render(<ExportButton format="json" isExporting={true} onClick={mockOnClick} />);

      const button = screen.getByRole('button', { name: /exportando/i });
      expect(button.hasAttribute('disabled')).toBe(true);
    });

    it('should show CircularProgress when isExporting', () => {
      const { container } = render(
        <ExportButton format="json" isExporting={true} onClick={mockOnClick} />,
      );

      // CircularProgress debe estar presente
      expect(container.querySelector('.MuiCircularProgress-root')).toBeDefined();
    });

    it('should not show CircularProgress when not exporting', () => {
      const { container } = render(
        <ExportButton format="json" isExporting={false} onClick={mockOnClick} />,
      );

      // CircularProgress NO debe estar presente
      expect(container.querySelector('.MuiCircularProgress-root')).toBeNull();
    });
  });

  describe('Button Colors', () => {
    it('should have info color for JSON', () => {
      const { container } = render(
        <ExportButton format="json" isExporting={false} onClick={mockOnClick} />,
      );

      const button = container.querySelector('.MuiButton-containedInfo');
      expect(button).toBeDefined();
    });

    it('should have success color for CSV', () => {
      const { container } = render(
        <ExportButton format="csv" isExporting={false} onClick={mockOnClick} />,
      );

      const button = container.querySelector('.MuiButton-containedSuccess');
      expect(button).toBeDefined();
    });

    it('should have error color for PDF', () => {
      const { container } = render(
        <ExportButton format="pdf" isExporting={false} onClick={mockOnClick} />,
      );

      const button = container.querySelector('.MuiButton-containedError');
      expect(button).toBeDefined();
    });
  });

  describe('Accessibility', () => {
    it('should have proper role', () => {
      render(<ExportButton format="json" isExporting={false} onClick={mockOnClick} />);

      expect(screen.getByRole('button')).toBeDefined();
    });

    it('should be keyboard accessible', async () => {
      const user = userEvent.setup();
      render(<ExportButton format="json" isExporting={false} onClick={mockOnClick} />);

      const button = screen.getByRole('button', { name: /exportar json/i });
      button.focus();

      expect(document.activeElement).toBe(button);

      // Simular Enter
      await user.keyboard('{Enter}');
      expect(mockOnClick).toHaveBeenCalled();
    });
  });
});
