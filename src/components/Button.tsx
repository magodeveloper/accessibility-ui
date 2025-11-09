/**
 * @fileoverview Componente Button personalizado con extensión de Material-UI
 * @module components/Button
 * @description
 * Wrapper elegante del componente Button de Material-UI que proporciona una API
 * simplificada con variantes customizadas, estado de loading, accesibilidad mejorada
 * e integración con el sistema de diseño de la aplicación.
 *
 * @version 1.0.0
 * @since 1.0.0
 *
 * @author AccessibilityApp Team
 *
 * @features
 * **Variantes Simplificadas:**
 * - primary: Botón principal (contained + primary color)
 * - secondary: Botón secundario (contained + secondary color)
 * - outlined: Botón con borde (outlined variant)
 * - text: Botón de texto sin fondo (text variant)
 *
 * **Estado de Loading:**
 * - Prop loading para indicar operación en progreso
 * - Deshabilita automáticamente el botón mientras carga
 * - Muestra texto internacionalizado "Cargando..."
 *
 * **Accesibilidad:**
 * - data-testid para testing automatizado
 * - Estados disabled manejados correctamente
 * - Hereda todas las props ARIA de MUI Button
 * - Focus y keyboard navigation nativos de MUI
 *
 * **Extensibilidad:**
 * - Extiende todas las props de MUI Button
 * - Compatible con startIcon/endIcon
 * - Soporte para fullWidth, size, onClick, etc.
 *
 * @architecture
 * ```
 * Button (Wrapper)
 * ├── Props Processing
 * │   ├── variant → MUI variant + color
 * │   ├── loading → disabled + text override
 * │   └── testId → data-testid
 * ├── Variant Mapping
 * │   ├── getVariant() → contained|outlined|text
 * │   └── getColor() → primary|secondary
 * └── MuiButton Render
 *     ├── All MUI props
 *     ├── Accessibility attrs
 *     └── Children or loading text
 *
 * @props ButtonProps
 * @property {string} [variant='primary'] - Variante del botón (primary|secondary|text|outlined)
 * @property {boolean} [loading=false] - Estado de carga (deshabilita y muestra "Cargando...")
 * @property {boolean} [disabled] - Deshabilitar botón manualmente
 * @property {string} [testId] - ID para testing (data-testid)
 * @property {ReactNode} children - Contenido del botón (texto, iconos, etc.)
 * @property {...MuiButtonProps} - Todas las props de Material-UI Button
 *
 * @variants Mapeo de variantes
 * | Custom Variant | MUI Variant | MUI Color | Uso |
 * |----------------|-------------|-----------|-----|
 * | primary | contained | primary | Acción principal |
 * | secondary | contained | secondary | Acción secundaria |
 * | outlined | outlined | primary | Acción alternativa |
 * | text | text | primary | Acción terciaria |
 *
 * @i18n Traducciones requeridas
 * **common.loading** - Texto mostrado durante loading (default: "Cargando...")
 *
 * @styling
 * El componente hereda todos los estilos del theme de Material-UI:
 * - `theme.palette.primary.main` para variant="primary"
 * - `theme.palette.secondary.main` para variant="secondary"
 * - `theme.typography.button` para tipografía
 * - `theme.shape.borderRadius` para bordes
 *
 * Estilos pueden sobrescribirse con la prop `sx` de MUI:
 * ```tsx
 * <Button sx={{ borderRadius: 2, px: 4 }}>Custom</Button>
 * ```
 *
 * @accessibility
 * - Hereda todos los atributos ARIA de MUI Button
 * - Estados disabled/loading manejados semánticamente
 * - Focus visible con outline del theme
 * - Keyboard navigation (Space/Enter)
 * - data-testid para testing automatizado
 *
 * @performance
 * - React.FC con TypeScript para type safety
 * - No usa React.memo (componente ligero)
 * - getVariant/getColor son funciones puras (rápidas)
 *
 * @notes
 * - Considera agregar variantes adicionales si es necesario (danger, success, etc.)
 * - Compatible con todos los event handlers de MUI (onClick, onMouseEnter, etc.)
 * - El texto de loading usa i18n (common.loading)
 * - getVariant/getColor son funciones puras sin side effects
 *
 */

import type { ButtonProps as MuiButtonProps } from '@mui/material/Button';
import MuiButton from '@mui/material/Button';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface ButtonProps extends Omit<MuiButtonProps, 'variant'> {
  variant?: 'primary' | 'secondary' | 'text' | 'outlined';
  loading?: boolean;
  testId?: string;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  loading = false,
  disabled,
  children,
  testId,
  ...props
}) => {
  const { t } = useTranslation();
  const getVariant = (): MuiButtonProps['variant'] => {
    switch (variant) {
      case 'primary':
        return 'contained';
      case 'secondary':
        return 'contained';
      case 'outlined':
        return 'outlined';
      case 'text':
        return 'text';
      default:
        return 'contained';
    }
  };

  const getColor = (): MuiButtonProps['color'] => {
    switch (variant) {
      case 'primary':
        return 'primary';
      case 'secondary':
        return 'secondary';
      default:
        return 'primary';
    }
  };

  return (
    <MuiButton
      variant={getVariant()}
      color={getColor()}
      disabled={disabled || loading}
      data-testid={testId}
      {...props}
    >
      {loading ? t('common.loading', 'Cargando...') : children}
    </MuiButton>
  );
};
