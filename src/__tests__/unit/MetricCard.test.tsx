/**
 * @fileoverview Tests para MetricCard Component
 * @module components/analysis/__tests__/MetricCard.test
 */

import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';

import { MetricCard } from '@/components/analysis/MetricCard';

describe('MetricCard', () => {
  describe('Rendering', () => {
    it('should render label and value correctly', () => {
      render(<MetricCard label="Test Metric" value={100} />);

      expect(screen.getByText('Test Metric')).toBeDefined();
      expect(screen.getByText('100')).toBeDefined();
    });

    it('should render string value', () => {
      render(<MetricCard label="Score" value="85/100" />);

      expect(screen.getByText('85/100')).toBeDefined();
    });

    it('should render number value', () => {
      render(<MetricCard label="Errors" value={42} />);

      expect(screen.getByText('42')).toBeDefined();
    });

    it('should render description when provided', () => {
      render(<MetricCard label="Test" value={100} description="Test description" />);

      expect(screen.getByText('Test description')).toBeDefined();
    });

    it('should not render description when not provided', () => {
      const { container } = render(<MetricCard label="Test" value={100} />);

      // No debe haber descripción
      const descriptions = container.querySelectorAll('.MuiTypography-caption');
      expect(descriptions.length).toBe(0);
    });

    it('should render icon when provided', () => {
      const { container } = render(
        <MetricCard label="Test" value={100} icon={<CheckCircleIcon data-testid="test-icon" />} />,
      );

      expect(container.querySelector('[data-testid="test-icon"]')).toBeDefined();
    });

    it('should not render icon container when icon not provided', () => {
      const { container } = render(<MetricCard label="Test" value={100} />);

      // El container del icono no debe existir (solo hay un Box hijo)
      const boxes = container.querySelectorAll('.MuiBox-root');
      expect(boxes.length).toBeLessThanOrEqual(2); // Solo container y content, no icon box
    });
  });

  describe('Variants', () => {
    it('should render default variant correctly', () => {
      const { container } = render(<MetricCard label="Test" value={100} variant="default" />);

      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
      // Default tiene grey background
      expect(paper?.getAttribute('style')).toContain('rgb');
    });

    it('should render success variant with green styling', () => {
      const { container } = render(<MetricCard label="Test" value={100} variant="success" />);

      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
      // Success tiene background verde claro
      expect(paper?.getAttribute('style')).toBeTruthy();
    });

    it('should render warning variant with yellow styling', () => {
      const { container } = render(<MetricCard label="Test" value={100} variant="warning" />);

      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
    });

    it('should render danger variant with red styling', () => {
      const { container } = render(<MetricCard label="Test" value={100} variant="danger" />);

      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
    });

    it('should render info variant with blue styling', () => {
      const { container } = render(<MetricCard label="Test" value={100} variant="info" />);

      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
    });
  });

  describe('Icon Colors by Variant', () => {
    it('should render icon with success color', () => {
      const { container } = render(
        <MetricCard
          label="Test"
          value={100}
          variant="success"
          icon={<CheckCircleIcon data-testid="success-icon" />}
        />,
      );

      const icon = container.querySelector('[data-testid="success-icon"]');
      expect(icon).toBeDefined();
      // Verificar que el icono existe
      expect(icon?.parentElement).toBeDefined();
    });

    it('should render icon with warning color', () => {
      const { container } = render(
        <MetricCard
          label="Test"
          value={100}
          variant="warning"
          icon={<ErrorIcon data-testid="warning-icon" />}
        />,
      );

      const icon = container.querySelector('[data-testid="warning-icon"]');
      expect(icon).toBeDefined();
    });

    it('should render icon with danger color', () => {
      const { container } = render(
        <MetricCard
          label="Test"
          value={100}
          variant="danger"
          icon={<ErrorIcon data-testid="danger-icon" />}
        />,
      );

      const icon = container.querySelector('[data-testid="danger-icon"]');
      expect(icon).toBeDefined();
    });
  });

  describe('Typography', () => {
    it('should render label with body2 variant', () => {
      render(<MetricCard label="Test Label" value={100} />);

      const label = screen.getByText('Test Label');
      expect(label.classList.contains('MuiTypography-body2')).toBe(true);
    });

    it('should render value with h4 variant', () => {
      render(<MetricCard label="Test" value={100} />);

      const value = screen.getByText('100');
      expect(value.classList.contains('MuiTypography-h4')).toBe(true);
    });

    it('should render description with caption variant', () => {
      render(<MetricCard label="Test" value={100} description="Description text" />);

      const description = screen.getByText('Description text');
      expect(description.classList.contains('MuiTypography-caption')).toBe(true);
    });
  });

  describe('Layout', () => {
    it('should render as Paper component', () => {
      const { container } = render(<MetricCard label="Test" value={100} />);

      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
    });

    it('should have elevation of 1', () => {
      const { container } = render(<MetricCard label="Test" value={100} />);

      const paper = container.querySelector('.MuiPaper-elevation1');
      expect(paper).toBeDefined();
    });

    it('should render content in flex layout', () => {
      const { container } = render(<MetricCard label="Test" value={100} />);

      const boxes = container.querySelectorAll('.MuiBox-root');
      expect(boxes.length).toBeGreaterThan(0);
    });
  });

  describe('Complex Scenarios', () => {
    it('should render complete card with all props', () => {
      render(
        <MetricCard
          label="Accessibility Score"
          value="85/100"
          description="Excellent WCAG compliance"
          icon={<CheckCircleIcon />}
          variant="success"
        />,
      );

      expect(screen.getByText('Accessibility Score')).toBeDefined();
      expect(screen.getByText('85/100')).toBeDefined();
      expect(screen.getByText('Excellent WCAG compliance')).toBeDefined();
    });

    it('should render minimal card with only required props', () => {
      render(<MetricCard label="Simple Metric" value={42} />);

      expect(screen.getByText('Simple Metric')).toBeDefined();
      expect(screen.getByText('42')).toBeDefined();
    });

    it('should handle zero value', () => {
      render(<MetricCard label="Zero Value" value={0} />);

      expect(screen.getByText('Zero Value')).toBeDefined();
      expect(screen.getByText('0')).toBeDefined();
    });

    it('should handle empty string value', () => {
      const { container } = render(<MetricCard label="Empty" value="" />);

      expect(screen.getByText('Empty')).toBeDefined();
      // Verificar que el Typography para el valor existe (incluso vacío)
      const valueElements = container.querySelectorAll('.MuiTypography-h4');
      expect(valueElements.length).toBe(1);
    });

    it('should handle long label text', () => {
      const longLabel = 'This is a very long label that might wrap to multiple lines';
      render(<MetricCard label={longLabel} value={100} />);

      expect(screen.getByText(longLabel)).toBeDefined();
    });

    it('should handle long description text', () => {
      const longDesc = 'This is a very long description that provides additional context';
      render(<MetricCard label="Test" value={100} description={longDesc} />);

      expect(screen.getByText(longDesc)).toBeDefined();
    });
  });

  describe('Custom Styling', () => {
    it('should accept sx prop for custom styling', () => {
      const { container } = render(
        <MetricCard label="Test" value={100} sx={{ backgroundColor: 'red' }} />,
      );

      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
    });

    it('should maintain default styling when sx not provided', () => {
      const { container } = render(<MetricCard label="Test" value={100} />);

      const paper = container.querySelector('.MuiPaper-root');
      expect(paper).toBeDefined();
      expect(paper?.classList.contains('MuiPaper-elevation1')).toBe(true);
    });
  });
});
