/**
 * @fileoverview Tipos para generación de gráficos Chart.js
 *
 * @module export/types/chart.types
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2025-11-11
 */

/**
 * Configuración de colores para gráficos
 */
export const CHART_COLORS = {
  critical: '#dc2626', // red-600
  serious: '#ea580c', // orange-600
  moderate: '#facc15', // yellow-400
  minor: '#3b82f6', // blue-500
  primary: '#3b82f6', // blue-500
  success: '#10b981', // green-500
  purple: '#8b5cf6', // purple-500
  cyan: '#06b6d4', // cyan-500
} as const;

/**
 * Opciones base para Chart.js
 */
export const BASE_CHART_OPTIONS = {
  responsive: false,
  maintainAspectRatio: false,
  animation: {
    duration: 0, // Sin animación para renderizado más rápido
  },
  plugins: {
    legend: {
      display: true,
      position: 'bottom' as const,
    },
  },
} as const;
