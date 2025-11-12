/**
 * @fileoverview Card Reutilizable para Visualización de Métricas Individuales
 *
 * @module components/analysis/results/MetricCard
 *
 * @description
 * Componente altamente reutilizable que muestra una métrica única con diseño consistente,
 * iconografía opcional y sistema de variantes de color para indicar estado o tipo de métrica.
 * **CONVERTIDO A MATERIAL-UI** - Sin Tailwind CSS.
 *
 * **Características principales:**
 * - **Diseño minimalista**: Layout limpio enfocado en la métrica principal
 * - **Sistema de variantes**: 5 variantes de color predefinidas (default, success, warning, danger, info)
 * - **Iconografía flexible**: Acepta cualquier ReactNode como icono
 * - **Valores versátiles**: Soporta números y strings formateados
 * - **Descripción opcional**: Texto adicional para contexto extra
 * - **Totalmente tipado**: Props con TypeScript para máxima seguridad
 * - **Responsive**: Se adapta a diferentes tamaños de contenedor
 * - **Material-UI nativo**: Usa Paper, Box, Typography de MUI
 * - **Sistema de tema**: Integrado con MUI theme palette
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
 * **Sistema de variantes (Material-UI):**
 *
 * | Variante | Usa MUI palette | Color de fondo | Color de texto | Uso típico |
 * |----------|----------------|----------------|----------------|------------|
 * | `default` | grey[50] | Gris muy claro | text.primary | Métricas neutras |
 * | `success` | success.light | Verde claro | success.dark | Métricas positivas, scores altos |
 * | `warning` | warning.light | Amarillo claro | warning.dark | Alertas, métricas medias |
 * | `danger` | error.light | Rojo claro | error.dark | Errores críticos, problemas |
 * | `info` | info.light | Azul claro | info.dark | Información general |
 *
 * **Colores de iconos por variante (MUI palette):**
 *
 * | Variante | Color del icono MUI |
 * |----------|---------------------|
 * | `default` | grey[600] |
 * | `success` | success.main |
 * | `warning` | warning.main |
 * | `danger` | error.main |
 * | `info` | info.main |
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
 * métricas en un layout de Grid MUI, proporcionando una vista rápida del dashboard.
 *
 * @example
 * // Métrica de éxito con icono (Material-UI)
 * ```tsx
 * import CheckCircleIcon from '@mui/icons-material/CheckCircle';
 *
 * <MetricCard
 *   label="Score de Accesibilidad"
 *   value="85/100"
 *   icon={<CheckCircleIcon />}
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
 * // Métrica de error crítico con icono MUI
 * ```tsx
 * import ErrorIcon from '@mui/icons-material/Error';
 *
 * <MetricCard
 *   label="Errores Críticos"
 *   value={7}
 *   icon={<ErrorIcon />}
 *   variant="danger"
 * />
 * ```
 *
 * @example
 * // Métrica informativa con sx prop personalizado
 * ```tsx
 * <MetricCard
 *   label="Duración del Análisis"
 *   value="2.4s"
 *   variant="info"
 *   sx={{ '&:hover': { boxShadow: 3 } }}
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
 * @version 2.0.0 (Converted to Material-UI)
 * @since 2024-11-09
 * @updated 2025-11-11
 */

import { Box, Paper, Typography } from '@mui/material';
import type { SxProps, Theme } from '@mui/material/styles';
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
  /** Estilos adicionales usando sx prop de MUI */
  sx?: SxProps<Theme>;
}

/**
 * Obtiene los estilos MUI según la variante
 */
const getVariantStyles = (variant: MetricCardProps['variant']): SxProps<Theme> => {
  const baseStyles: SxProps<Theme> = {
    borderRadius: 2,
    p: 2,
    border: 1,
    transition: 'box-shadow 0.2s ease-in-out',
  };

  switch (variant) {
    case 'success':
      return {
        ...baseStyles,
        borderColor: 'success.light',
        bgcolor: '#f0fdf4', // green-50 equivalent
        color: 'success.dark',
      };
    case 'warning':
      return {
        ...baseStyles,
        borderColor: 'warning.light',
        bgcolor: '#fefce8', // yellow-50 equivalent
        color: 'warning.dark',
      };
    case 'danger':
      return {
        ...baseStyles,
        borderColor: 'error.light',
        bgcolor: '#fef2f2', // red-50 equivalent
        color: 'error.dark',
      };
    case 'info':
      return {
        ...baseStyles,
        borderColor: 'info.light',
        bgcolor: '#eff6ff', // blue-50 equivalent
        color: 'info.dark',
      };
    default:
      return {
        ...baseStyles,
        borderColor: 'grey.300',
        bgcolor: 'grey.50',
        color: 'text.primary',
      };
  }
};

/**
 * Obtiene el color del icono según la variante (MUI palette)
 */
const getIconColor = (variant: MetricCardProps['variant']): string => {
  switch (variant) {
    case 'success':
      return 'success.main';
    case 'warning':
      return 'warning.main';
    case 'danger':
      return 'error.main';
    case 'info':
      return 'info.main';
    default:
      return 'grey.600';
  }
};

/**
 * Card para mostrar una métrica individual con Material-UI
 *
 * @component
 * @example
 * ```tsx
 * import CheckCircleIcon from '@mui/icons-material/CheckCircle';
 *
 * <MetricCard
 *   label="Score de Accesibilidad"
 *   value="85/100"
 *   icon={<CheckCircleIcon />}
 *   variant="success"
 *   description="Excelente cumplimiento WCAG"
 * />
 * ```
 */
export function MetricCard({
  label,
  value,
  icon,
  variant = 'default',
  description,
  sx,
}: Readonly<MetricCardProps>) {
  const variantStyles = getVariantStyles(variant);
  const iconColor = getIconColor(variant);

  return (
    <Paper elevation={1} sx={[variantStyles, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
        }}
      >
        <Box sx={{ flex: 1 }}>
          <Typography
            variant="body2"
            sx={{
              fontWeight: 500,
              opacity: 0.75,
              mb: 1,
            }}
          >
            {label}
          </Typography>

          <Typography
            variant="h4"
            component="p"
            sx={{
              fontWeight: 700,
              mb: description ? 0.5 : 0,
            }}
          >
            {value}
          </Typography>

          {description && (
            <Typography
              variant="caption"
              sx={{
                opacity: 0.7,
                display: 'block',
              }}
            >
              {description}
            </Typography>
          )}
        </Box>

        {icon && (
          <Box
            sx={{
              ml: 1.5,
              flexShrink: 0,
              color: iconColor,
              display: 'flex',
              alignItems: 'center',
              '& > svg': {
                fontSize: '1.5rem',
              },
            }}
          >
            {icon}
          </Box>
        )}
      </Box>
    </Paper>
  );
}
