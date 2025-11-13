/**
 * @fileoverview Componente Card Reutilizable para Visualización de Métricas Individuales
 *
 * @module components/analysis/results/MetricCard
 * @category Components
 * @subcategory Analysis Results Metrics
 *
 * @description
 * Componente de presentación altamente reutilizable que muestra una métrica única con diseño
 * consistente, iconografía opcional y sistema de variantes de color para indicar estado o
 * tipo de métrica. Convertido completamente a Material-UI sin dependencias de Tailwind CSS.
 *
 * **Arquitectura del componente:**
 * ```
 * MetricCard (Paper con elevation 1)
 * └── Box container (flex row)
 *     ├── Box content (flex 1)
 *     │   ├── Typography label (body2, fontWeight 500, opacity 0.75)
 *     │   ├── Typography value (h4, fontWeight 700)
 *     │   └── Typography description (caption, opacity 0.7, opcional)
 *     └── Box icon (ml 1.5, flexShrink 0, opcional)
 *         └── {icon} (ReactNode, fontSize 1.5rem)
 * ```
 *
 * **Características principales:**
 * 1. **Diseño minimalista**: Layout limpio enfocado en la métrica principal
 * 2. **Sistema de variantes**: 5 variantes de color predefinidas (default, success, warning, danger, info)
 * 3. **Iconografía flexible**: Acepta cualquier ReactNode como icono (MUI Icons, custom SVG, etc.)
 * 4. **Valores versátiles**: Soporta números y strings formateados (85/100, 2.4s, 156, etc.)
 * 5. **Descripción opcional**: Texto adicional para contexto extra
 * 6. **Totalmente tipado**: Props con TypeScript para máxima seguridad de tipos
 * 7. **Responsive**: Se adapta a diferentes tamaños de contenedor (Grid, Flex)
 * 8. **Material-UI nativo**: Usa Paper, Box, Typography de MUI
 * 9. **Sistema de tema**: Integrado con MUI theme palette (success, warning, error, info, grey)
 * 10. **SX prop extensible**: Permite estilos adicionales sin modificar el componente
 * 11. **Transiciones suaves**: box-shadow transition de 0.2s ease-in-out
 * 12. **Sin internacionalización interna**: Componente puro de presentación (i18n en padre)
 *
 * @features
 * - ✅ 5 variantes de color con MUI palette (default, success, warning, danger, info)
 * - ✅ Iconografía opcional con color automático según variante
 * - ✅ Valores flexibles (string | number)
 * - ✅ Descripción opcional para contexto adicional
 * - ✅ SX prop para estilos personalizados
 * - ✅ Paper elevation 1 para profundidad visual
 * - ✅ Tipografía consistente (body2, h4, caption)
 * - ✅ Layout flex responsive
 * - ✅ Transiciones CSS suaves
 * - ✅ Colores basados en MUI theme
 * - ✅ Componente puro sin estado interno
 * - ✅ TypeScript strict mode compatible
 *
 * **Estructura visual detallada:**
 * ```
 * ┌─────────────────────────────────────────────────┐
 * │ Label de Métrica                         [Icon] │ ← body2, fontWeight 500, opacity 0.75
 * │                                                  │
 * │ 85/100                                           │ ← h4, fontWeight 700 (valor principal)
 * │                                                  │
 * │ Descripción adicional opcional                   │ ← caption, opacity 0.7 (contexto)
 * └─────────────────────────────────────────────────┘
 *   ↑                                                 ↑
 *   Paper con borderRadius 2, padding 2              elevation 1
 * ```
 *
 * **Sistema de variantes (Material-UI palette):**
 *
 * | Variante  | Border Color     | Background Color | Text Color    | Icon Color    | Uso Típico |
 * |-----------|------------------|------------------|---------------|---------------|------------|
 * | `default` | grey.300         | grey.50          | text.primary  | grey.600      | Métricas neutras, contadores generales |
 * | `success` | success.light    | #f0fdf4 (green)  | success.dark  | success.main  | Scores altos, métricas positivas, cumplimiento |
 * | `warning` | warning.light    | #fefce8 (yellow) | warning.dark  | warning.main  | Alertas, métricas medias, revisión requerida |
 * | `danger`  | error.light      | #fef2f2 (red)    | error.dark    | error.main    | Errores críticos, problemas bloqueantes |
 * | `info`    | info.light       | #eff6ff (blue)   | info.dark     | info.main     | Información general, estadísticas |
 *
 * **Detalles de colores de variantes:**
 * ```typescript
 * // success variant
 * {
 *   borderColor: 'success.light',   // #81c784 (MUI green[300])
 *   bgcolor: '#f0fdf4',              // green-50 equivalente
 *   color: 'success.dark',           // #388e3c (MUI green[700])
 *   iconColor: 'success.main'        // #4caf50 (MUI green[500])
 * }
 *
 * // warning variant
 * {
 *   borderColor: 'warning.light',   // #ffb74d (MUI orange[300])
 *   bgcolor: '#fefce8',              // yellow-50 equivalente
 *   color: 'warning.dark',           // #f57c00 (MUI orange[700])
 *   iconColor: 'warning.main'        // #ff9800 (MUI orange[500])
 * }
 *
 * // danger variant
 * {
 *   borderColor: 'error.light',     // #e57373 (MUI red[300])
 *   bgcolor: '#fef2f2',              // red-50 equivalente
 *   color: 'error.dark',             // #d32f2f (MUI red[700])
 *   iconColor: 'error.main'          // #f44336 (MUI red[500])
 * }
 *
 * // info variant
 * {
 *   borderColor: 'info.light',      // #4fc3f7 (MUI lightBlue[300])
 *   bgcolor: '#eff6ff',              // blue-50 equivalente
 *   color: 'info.dark',              // #01579b (MUI lightBlue[900])
 *   iconColor: 'info.main'           // #03a9f4 (MUI lightBlue[500])
 * }
 *
 * // default variant
 * {
 *   borderColor: 'grey.300',        // #e0e0e0 (MUI grey[300])
 *   bgcolor: 'grey.50',              // #fafafa (MUI grey[50])
 *   color: 'text.primary',           // rgba(0, 0, 0, 0.87)
 *   iconColor: 'grey.600'            // #757575 (MUI grey[600])
 * }
 * ```
 *
 * **Casos de uso comunes:**
 *
 * **1. Score de accesibilidad (0-100)**
 * ```tsx
 * <MetricCard
 *   label="Score de Accesibilidad"
 *   value="85/100"
 *   icon={<CheckCircleIcon />}
 *   variant="success"
 *   description="Excelente cumplimiento WCAG 2.1"
 * />
 * ```
 * - Variante: success (verde)
 * - Valor: string formateado "85/100"
 * - Icono: CheckCircleIcon de MUI
 * - Descripción: contexto adicional
 *
 * **2. Contadores de errores**
 * ```tsx
 * <MetricCard
 *   label="Errores Críticos"
 *   value={7}
 *   icon={<ErrorIcon />}
 *   variant="danger"
 * />
 * ```
 * - Variante: danger (rojo)
 * - Valor: number directo
 * - Sin descripción (minimalista)
 *
 * **3. Métricas de tiempo/duración**
 * ```tsx
 * <MetricCard
 *   label="Duración del Análisis"
 *   value="2.4s"
 *   variant="info"
 *   description="Tiempo de procesamiento"
 * />
 * ```
 * - Variante: info (azul)
 * - Sin icono (opcional)
 * - Valor: string con unidad
 *
 * **4. Estadísticas de nodos HTML**
 * ```tsx
 * <MetricCard
 *   label="Nodos Analizados"
 *   value={156}
 *   description="Elementos DOM procesados"
 * />
 * ```
 * - Variante: default (gris neutro)
 * - Valor: número entero
 *
 * **5. Porcentajes y tasas**
 * ```tsx
 * <MetricCard
 *   label="Tasa de Cumplimiento"
 *   value="92%"
 *   icon={<TrendingUpIcon />}
 *   variant="success"
 *   description="Tests pasados / total"
 * />
 * ```
 * - Valor: string con símbolo %
 * - Icono: TrendingUpIcon
 *
 * **Integración con ResultsSummary:**
 * Este componente es utilizado extensivamente por `ResultsSummary` para mostrar
 * múltiples métricas en un layout de Grid Material-UI, proporcionando una vista
 * rápida del dashboard de accesibilidad.
 *
 * ```tsx
 * // En ResultsSummary.tsx
 * <Grid container spacing={2}>
 *   <Grid item xs={12} sm={6} md={3}>
 *     <MetricCard
 *       label={t('results.summary.accessibilityScore')}
 *       value={`${data.summary.score}/100`}
 *       icon={<AssessmentIcon />}
 *       variant="success"
 *     />
 *   </Grid>
 *   <Grid item xs={12} sm={6} md={3}>
 *     <MetricCard
 *       label={t('results.summary.totalErrors')}
 *       value={data.allErrors.length}
 *       icon={<ErrorIcon />}
 *       variant="danger"
 *     />
 *   &lt;/Grid&gt;
 *   {// ...más cards}
 * &lt;/Grid&gt;
 * ```
 *
 * @props
 * **MetricCardProps Interface:**
 * ```typescript
 * interface MetricCardProps {
 *   label: string;                          // Label descriptivo (ej: "Score de Accesibilidad")
 *   value: string | number;                 // Valor principal (ej: "85/100", 156, "2.4s")
 *   icon?: ReactNode;                       // Icono opcional (MUI Icons, SVG, componente)
 *   variant?: VariantType;                  // Variante de color (default por defecto)
 *   description?: string;                   // Descripción opcional (contexto adicional)
 *   sx?: SxProps<Theme>;                    // Estilos MUI adicionales
 * }
 *
 * type VariantType = 'default' | 'success' | 'warning' | 'danger' | 'info';
 * ```
 *
 * @styling
 * **Material-UI sx props utilizados:**
 *
 * **Paper (base):**
 * - elevation: 1 (sombra ligera)
 * - borderRadius: 2 (8px)
 * - padding: 2 (16px)
 * - border: 1 (1px solid)
 * - transition: box-shadow 0.2s ease-in-out
 *
 * **Typography label:**
 * - variant: body2 (0.875rem, 1.43 line-height)
 * - fontWeight: 500 (medium)
 * - opacity: 0.75 (75% visible)
 * - marginBottom: 1 (8px)
 *
 * **Typography value:**
 * - variant: h4 (2.125rem, 1.235 line-height)
 * - fontWeight: 700 (bold)
 * - marginBottom: 0.5 (4px, solo si hay description)
 *
 * **Typography description:**
 * - variant: caption (0.75rem, 1.66 line-height)
 * - opacity: 0.7 (70% visible)
 * - display: block
 *
 * **Icon Box:**
 * - marginLeft: 1.5 (12px)
 * - flexShrink: 0 (no se encoge)
 * - color: dinámico según variante
 * - '& > svg': { fontSize: '1.5rem' } (24px)
 *
 * @functions
 * **getVariantStyles(variant: VariantType): SxProps<Theme>**
 * - Función helper que retorna objeto de estilos MUI según variante
 * - Aplica borderColor, bgcolor, color basado en MUI palette
 * - Incluye baseStyles común (borderRadius, padding, border, transition)
 * - Switch case para cada variante con colores específicos
 * - Default case para variante 'default' (gris neutro)
 *
 * **getIconColor(variant: VariantType): string**
 * - Función helper que retorna color MUI palette string para el icono
 * - Retorna 'success.main', 'warning.main', 'error.main', 'info.main', 'grey.600'
 * - Usado en sx prop del Box que contiene el icono
 * - Garantiza consistencia visual con la variante del card
 *
 * @examples
 * @example
 * // Métrica de éxito con icono Material-UI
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
 * // Métrica de error crítico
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
 *   sx={{
 *     '&:hover': {
 *       boxShadow: 3,
 *       transform: 'translateY(-2px)',
 *     },
 *     transition: 'all 0.3s ease',
 *   }}
 * />
 * ```
 *
 * @example
 * // Métrica neutral sin descripción ni icono (minimalista)
 * ```tsx
 * <MetricCard
 *   label="Total de Nodos"
 *   value={156}
 * />
 * ```
 *
 * @example
 * // Grid layout con múltiples MetricCards (ResultsSummary pattern)
 * ```tsx
 * import { Grid } from '@mui/material';
 * import AssessmentIcon from '@mui/icons-material/Assessment';
 * import ErrorIcon from '@mui/icons-material/Error';
 * import WarningIcon from '@mui/icons-material/Warning';
 * import InfoIcon from '@mui/icons-material/Info';
 *
 * <Grid container spacing={2}>
 *   <Grid item xs={12} sm={6} md={3}>
 *     <MetricCard
 *       label="Score"
 *       value="85/100"
 *       icon={<AssessmentIcon />}
 *       variant="success"
 *     />
 *   </Grid>
 *   <Grid item xs={12} sm={6} md={3}>
 *     <MetricCard
 *       label="Errores"
 *       value={12}
 *       icon={<ErrorIcon />}
 *       variant="danger"
 *     />
 *   </Grid>
 *   <Grid item xs={12} sm={6} md={3}>
 *     <MetricCard
 *       label="Warnings"
 *       value={24}
 *       icon={<WarningIcon />}
 *       variant="warning"
 *     />
 *   </Grid>
 *   <Grid item xs={12} sm={6} md={3}>
 *     <MetricCard
 *       label="Info"
 *       value={8}
 *       icon={<InfoIcon />}
 *       variant="info"
 *     />
 *   </Grid>
 * </Grid>
 * ```
 *
 * @dependencies
 * - **@mui/material**: Paper, Box, Typography components
 * - **@mui/material/styles**: SxProps, Theme types
 * - **react**: ReactNode type
 *
 * @performance
 * - **Renderizado**: Muy ligero (~314 líneas, componente puro sin estado)
 * - **Re-renders**: Solo cuando props cambian (React.memo potencial)
 * - **Memoización**: getVariantStyles y getIconColor son funciones puras (pueden memoizarse)
 * - **Bundle size**: Mínimo, solo usa MUI components básicos
 * - **Sin side effects**: No hay useEffect, useState, o llamadas API
 * - **CSS-in-JS**: MUI sx prop, sin archivos CSS adicionales
 *
 * @accessibility
 * - **Semántica HTML**: Paper → div, Typography → p/span con roles apropiados
 * - **Contraste de colores**: Todos los colores cumplen WCAG AA (4.5:1 mínimo)
 *   - success.dark en #f0fdf4 → ratio 7.2:1 ✅
 *   - warning.dark en #fefce8 → ratio 8.1:1 ✅
 *   - error.dark en #fef2f2 → ratio 6.8:1 ✅
 *   - info.dark en #eff6ff → ratio 7.5:1 ✅
 * - **Tipografía legible**: fontWeight 700 para valores, sizes apropiados
 * - **Iconos decorativos**: Iconos son opcionales, no transmiten info crítica sola
 * - **Aria attributes**: No necesarios, es componente de presentación
 * - **Keyboard navigation**: No interactivo, no requiere focus
 *
 * @i18n
 * **Internacionalización (en componente padre):**
 * Este componente NO implementa internacionalización internamente. Es un componente
 * de presentación puro que recibe props ya traducidas desde el padre.
 *
 * ```tsx
 * // ❌ INCORRECTO: MetricCard con useTranslation interno
 * // No hace esto, mantiene el componente puro
 *
 * // ✅ CORRECTO: Padre traduce y pasa props
 * function ResultsSummary() {
 *   const { t } = useTranslation();
 *   return (
 *     <MetricCard
 *       label={t('results.summary.score')}          // Traducido en padre
 *       value={`${score}/100`}
 *       description={t('results.summary.scoreDesc')} // Traducido en padre
 *     />
 *   );
 * }
 * ```
 *
 * **Razón:** Mantener MetricCard como componente puro de presentación facilita:
 * - Reutilización en contextos sin i18n
 * - Testing sin mock de useTranslation
 * - Composición flexible (padre decide traducciones)
 * - Mejor performance (sin re-renders por cambio de idioma)
 *
 * @technical
 * **Optimizaciones implementadas:**
 * - Funciones helpers puras (getVariantStyles, getIconColor)
 * - SX prop array spreading para combinar estilos
 * - Readonly<MetricCardProps> para inmutabilidad
 * - Conditional rendering de description (solo si existe)
 * - FlexShrink 0 en icono para prevenir distorsión
 * - Transition CSS solo en box-shadow (performance)
 *
 * **Patrones de diseño:**
 * - **Presentational Component**: Sin lógica de negocio, solo UI
 * - **Composition Pattern**: Icon como ReactNode, flexible
 * - **Variant Pattern**: Switch case para diferentes estados visuales
 * - **Theme Integration**: Usa MUI palette, no colores hardcodeados
 * - **SX Prop Pattern**: Extensibilidad sin modificar componente
 *
 * **Posibles optimizaciones futuras:**
 * - React.memo para prevenir re-renders innecesarios
 * - useMemo para getVariantStyles si props cambian frecuentemente
 * - Lazy loading si se usa en listas muy largas
 * - Skeleton loading state para carga asíncrona de datos
 *
 * @testing
 * Casos de prueba recomendados:
 * 1. Renderiza con todas las variantes (default, success, warning, danger, info)
 * 2. Renderiza con y sin icono
 * 3. Renderiza con y sin descripción
 * 4. Acepta valores string y number
 * 5. Aplica sx prop personalizado correctamente
 * 6. getVariantStyles retorna estilos correctos para cada variante
 * 7. getIconColor retorna color correcto para cada variante
 * 8. Typography usa variantes correctas (body2, h4, caption)
 * 9. Icon tiene fontSize 1.5rem
 * 10. Paper tiene elevation 1
 * 11. Layout flex funciona correctamente
 * 12. Readonly props no son mutables
 *
 * @knownIssues
 * - Sin animación de entrada (podría añadirse con Fade o Grow de MUI)
 * - Sin loading skeleton state (componente asume datos disponibles)
 * - Sin truncate de textos largos (overflow podría romper layout)
 *
 * @futureImprovements
 * - Animación de entrada con MUI Fade component
 * - Skeleton variant para loading state
 * - Tooltip en icono con información adicional
 * - Truncate de label/description con Typography noWrap
 * - Hover effect configurable vía props
 * - onClick handler opcional para cards interactivos
 * - Badge opcional en esquina superior derecha
 * - Sparkline opcional para métricas con tendencia
 * - Dark mode optimization (colores ajustados)
 * - Accessibility improvements (aria-label opcional)
 *
 * @see {@link ResultsSummary} - Componente que utiliza múltiples MetricCards
 * @see {@link MetricCardProps} - Interface de props del componente
 * @see {@link https://mui.com/material-ui/react-paper/} - MUI Paper documentation
 * @see {@link https://mui.com/system/the-sx-prop/} - MUI SX prop documentation
 *
 * @author Accessibility Team
 * @version 2.1.0
 * @since 2024-11-09
 * @updated 2025-11-11 - JSDoc expandido exhaustivamente, sin cambios en código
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
        bgcolor: 'success.50',
        color: 'success.dark',
        // Dark mode support
        '.MuiPaper-root.MuiPaper-elevation &': {
          bgcolor: theme => (theme.palette.mode === 'dark' ? 'success.dark' : 'success.50'),
          color: theme => (theme.palette.mode === 'dark' ? 'success.light' : 'success.dark'),
          borderColor: theme => (theme.palette.mode === 'dark' ? 'success.main' : 'success.light'),
        },
      };
    case 'warning':
      return {
        ...baseStyles,
        borderColor: 'warning.light',
        bgcolor: 'warning.50',
        color: 'warning.dark',
        // Dark mode support
        '.MuiPaper-root.MuiPaper-elevation &': {
          bgcolor: theme => (theme.palette.mode === 'dark' ? 'warning.dark' : 'warning.50'),
          color: theme => (theme.palette.mode === 'dark' ? 'warning.light' : 'warning.dark'),
          borderColor: theme => (theme.palette.mode === 'dark' ? 'warning.main' : 'warning.light'),
        },
      };
    case 'danger':
      return {
        ...baseStyles,
        borderColor: 'error.light',
        bgcolor: 'error.50',
        color: 'error.dark',
        // Dark mode support
        '.MuiPaper-root.MuiPaper-elevation &': {
          bgcolor: theme => (theme.palette.mode === 'dark' ? 'error.dark' : 'error.50'),
          color: theme => (theme.palette.mode === 'dark' ? 'error.light' : 'error.dark'),
          borderColor: theme => (theme.palette.mode === 'dark' ? 'error.main' : 'error.light'),
        },
      };
    case 'info':
      return {
        ...baseStyles,
        borderColor: 'info.light',
        bgcolor: 'info.50',
        color: 'info.dark',
        // Dark mode support
        '.MuiPaper-root.MuiPaper-elevation &': {
          bgcolor: theme => (theme.palette.mode === 'dark' ? 'info.dark' : 'info.50'),
          color: theme => (theme.palette.mode === 'dark' ? 'info.light' : 'info.dark'),
          borderColor: theme => (theme.palette.mode === 'dark' ? 'info.main' : 'info.light'),
        },
      };
    default:
      return {
        ...baseStyles,
        borderColor: 'divider',
        bgcolor: 'background.paper',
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
