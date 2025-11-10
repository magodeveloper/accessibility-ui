/**
 * @fileoverview Card Reutilizable para Visualización de Métricas Individuales
 *
 * @module components/analysis/results/MetricCard
 *
 * @description
 * Componente altamente reutilizable que muestra una métrica única con diseño consistente,
 * iconografía opcional y sistema de variantes de color para indicar estado o tipo de métrica.
 *
 * **Características principales:**
 * - **Diseño minimalista**: Layout limpio enfocado en la métrica principal
 * - **Sistema de variantes**: 5 variantes de color predefinidas (default, success, warning, danger, info)
 * - **Iconografía flexible**: Acepta cualquier ReactNode como icono
 * - **Valores versátiles**: Soporta números y strings formateados
 * - **Descripción opcional**: Texto adicional para contexto extra
 * - **Totalmente tipado**: Props con TypeScript para máxima seguridad
 * - **Responsive**: Se adapta a diferentes tamaños de contenedor
 * - **Customizable**: Permite clases CSS adicionales
 *
 * **Estructura visual:**
 * ```
 * ┌─────────────────────────────────┐
 * │ Label de Métrica         [Icon] │ ← Cabecera con icono opcional
 * │                                 │
 * │ 85/100                          │ ← Valor principal (grande)
 * │                                 │
 * │ Descripción adicional opcional  │ ← Texto secundario (pequeño)
 * └─────────────────────────────────┘
 * ```
 *
 * **Sistema de variantes:**
 *
 * | Variante | Color de fondo | Color de borde | Color de texto | Uso típico |
 * |----------|----------------|----------------|----------------|------------|
 * | `default` | Blanco (#fff) | Gris (#e5e7eb) | Gris (#111827) | Métricas neutras |
 * | `success` | Verde claro (#f0fdf4) | Verde (#bbf7d0) | Verde oscuro (#14532d) | Métricas positivas, scores altos |
 * | `warning` | Amarillo claro (#fefce8) | Amarillo (#fef08a) | Amarillo oscuro (#713f12) | Alertas, métricas medias |
 * | `danger` | Rojo claro (#fef2f2) | Rojo (#fecaca) | Rojo oscuro (#7f1d1d) | Errores críticos, problemas |
 * | `info` | Azul claro (#eff6ff) | Azul (#bfdbfe) | Azul oscuro (#1e3a8a) | Información general |
 *
 * **Colores de iconos por variante:**
 *
 * | Variante | Color del icono | Código hex |
 * |----------|-----------------|------------|
 * | `default` | Gris | #4b5563 |
 * | `success` | Verde | #16a34a |
 * | `warning` | Amarillo | #ca8a04 |
 * | `danger` | Rojo | #dc2626 |
 * | `info` | Azul | #2563eb |
 *
 * **Casos de uso comunes:**
 * 1. **Score de accesibilidad**: Muestra el puntaje general (0-100)
 * 2. **Contadores de errores**: Total de violations, warnings, etc.
 * 3. **Métricas de tiempo**: Duración del análisis, tiempo de carga
 * 4. **Estadísticas de nodos**: Elementos HTML afectados
 * 5. **Porcentajes**: Tasas de cumplimiento, cobertura
 *
 * **Integración con ResultsSummary:**
 * Este componente es utilizado por `ResultsSummary` para mostrar múltiples
 * métricas en un layout de grid, proporcionando una vista rápida del dashboard.
 *
 * @example
 * // Métrica de éxito con icono
 * ```tsx
 * import { CheckCircleIcon } from '@heroicons/react/24/outline';
 *
 * <MetricCard
 *   label="Score de Accesibilidad"
 *   value="85/100"
 *   icon={<CheckCircleIcon className="h-5 w-5" />}
 *   variant="success"
 *   description="Excelente cumplimiento WCAG"
 * />
 * ```
 *
 * @example
 * // Métrica de advertencia sin icono
 * ```tsx
 * <MetricCard
 *   label="Warnings"
 *   value={24}
 *   variant="warning"
 *   description="Requieren revisión manual"
 * />
 * ```
 *
 * @example
 * // Métrica de error crítico
 * ```tsx
 * import { ExclamationTriangleIcon } from '@heroicons/react/24/solid';
 *
 * <MetricCard
 *   label="Errores Críticos"
 *   value={7}
 *   icon={<ExclamationTriangleIcon className="h-5 w-5" />}
 *   variant="danger"
 * />
 * ```
 *
 * @example
 * // Métrica informativa con formato personalizado
 * ```tsx
 * <MetricCard
 *   label="Duración del Análisis"
 *   value="2.4s"
 *   variant="info"
 *   className="hover:shadow-lg transition-shadow"
 * />
 * ```
 *
 * @example
 * // Métrica sin descripción ni icono (minimalista)
 * ```tsx
 * <MetricCard
 *   label="Total de Nodos"
 *   value={156}
 * />
 * ```
 *
 * @see {@link ResultsSummary} Componente que utiliza múltiples MetricCards
 * @see {@link MetricCardProps} Interface de props del componente
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2024-11-09
 */

import type { ReactNode } from 'react';

/**
 * Props para el componente MetricCard
 */
export interface MetricCardProps {
  /** Label descriptivo de la métrica */
  label: string;
  /** Valor de la métrica (puede ser número o string formateado) */
  value: string | number;
  /** Icono opcional a mostrar */
  icon?: ReactNode;
  /** Variante de color para el card */
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  /** Descripción adicional opcional */
  description?: string;
  /** Clase CSS adicional */
  className?: string;
}

/**
 * Obtiene las clases CSS según la variante
 */
const getVariantClasses = (variant: MetricCardProps['variant']): string => {
  switch (variant) {
    case 'success':
      return 'border-green-200 bg-green-50 text-green-900';
    case 'warning':
      return 'border-yellow-200 bg-yellow-50 text-yellow-900';
    case 'danger':
      return 'border-red-200 bg-red-50 text-red-900';
    case 'info':
      return 'border-blue-200 bg-blue-50 text-blue-900';
    default:
      return 'border-gray-200 bg-white text-gray-900';
  }
};

/**
 * Obtiene las clases CSS del icono según la variante
 */
const getIconVariantClasses = (variant: MetricCardProps['variant']): string => {
  switch (variant) {
    case 'success':
      return 'text-green-600';
    case 'warning':
      return 'text-yellow-600';
    case 'danger':
      return 'text-red-600';
    case 'info':
      return 'text-blue-600';
    default:
      return 'text-gray-600';
  }
};

/**
 * Card para mostrar una métrica individual
 */
export function MetricCard({
  label,
  value,
  icon,
  variant = 'default',
  description,
  className = '',
}: Readonly<MetricCardProps>) {
  const variantClasses = getVariantClasses(variant);
  const iconClasses = getIconVariantClasses(variant);

  return (
    <div className={`rounded-lg border p-4 ${variantClasses} ${className}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm font-medium opacity-75">{label}</p>
          <p className="mt-2 text-2xl font-bold">{value}</p>
          {description && <p className="mt-1 text-xs opacity-70">{description}</p>}
        </div>
        {icon && <div className={`ml-3 flex-shrink-0 ${iconClasses}`}>{icon}</div>}
      </div>
    </div>
  );
}
