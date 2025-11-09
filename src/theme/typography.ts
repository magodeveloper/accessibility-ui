/**
 * @fileoverview Configuración de tipografía escalable
 * @description Genera la configuración tipográfica de Material-UI con tamaños
 * escalables basados en un tamaño de fuente base, permitiendo ajustes de
 * accesibilidad según las preferencias del usuario.
 *
 * @features
 * - Tipografía escalable basada en tamaño base
 * - Jerarquía clara de encabezados (h1-h6)
 * - Estilos consistentes para body, button y caption
 * - Compatible con preferencias de accesibilidad
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import { DEFAULT_FONT_SIZE } from '@/constants/defaultSettings';

/**
 * Genera configuración tipográfica escalable
 *
 * @param baseFontSize - Tamaño base de fuente en píxeles (default: 14)
 * @returns Objeto de configuración tipográfica para Material-UI
 */
const getTypography = (baseFontSize: number = DEFAULT_FONT_SIZE) => ({
  fontFamily: ['"Roboto"', 'Arial', 'sans-serif'].join(','),
  fontSize: baseFontSize,

  h1: { fontSize: baseFontSize * 2.5, fontWeight: 700 },
  h2: { fontSize: baseFontSize * 2, fontWeight: 700 },
  h3: { fontSize: baseFontSize * 1.75, fontWeight: 600 },
  h4: { fontSize: baseFontSize * 1.5, fontWeight: 600 },
  h5: { fontSize: baseFontSize * 1.25, fontWeight: 500 },
  h6: { fontSize: baseFontSize * 1.1, fontWeight: 500 },

  subtitle1: { fontSize: baseFontSize, fontWeight: 500 },
  subtitle2: { fontSize: baseFontSize * 0.9 },

  body1: { fontSize: baseFontSize },
  body2: { fontSize: baseFontSize * 0.9 },

  button: {
    fontSize: baseFontSize,
    fontWeight: 500,
    textTransform: 'none' as const,
  },

  caption: {
    fontSize: baseFontSize * 0.8,
    color: '#888888',
  },
});

export default getTypography;
