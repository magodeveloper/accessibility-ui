/**
 * @fileoverview Utilidad para escalar temas dinámicamente
 * @description Crea un nuevo tema basado en uno existente, ajustando todos
 * los tamaños de tipografía según un tamaño de fuente específico. Permite
 * cambios dinámicos de accesibilidad en tiempo real.
 *
 * @features
 * - Escalado dinámico de tipografía
 * - Preserva configuración del tema base
 * - Mantiene proporciones de tamaños
 * - Soporte para preferencias de accesibilidad
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import { createTheme, type Theme } from '@mui/material/styles';

/**
 * Escala un tema existente con un nuevo tamaño de fuente
 *
 * @param baseTheme - Tema base (light o dark)
 * @param fontSize - Nuevo tamaño de fuente base en píxeles
 * @returns Nuevo tema con tipografía escalada
 *
 * @example
 * ```typescript
 * const scaledTheme = getScaledTheme(lightTheme, 18);
 * ```
 */
export const getScaledTheme = (baseTheme: Theme, fontSize: number): Theme => {
  return createTheme({
    ...baseTheme,
    typography: {
      ...baseTheme.typography,
      fontSize,

      h1: { ...baseTheme.typography.h1, fontSize: fontSize * 2.5, fontWeight: 700 },
      h2: { ...baseTheme.typography.h2, fontSize: fontSize * 2, fontWeight: 700 },
      h3: { ...baseTheme.typography.h3, fontSize: fontSize * 1.75, fontWeight: 600 },
      h4: { ...baseTheme.typography.h4, fontSize: fontSize * 1.5, fontWeight: 600 },
      h5: { ...baseTheme.typography.h5, fontSize: fontSize * 1.25, fontWeight: 500 },
      h6: { ...baseTheme.typography.h6, fontSize: fontSize * 1.1, fontWeight: 500 },

      subtitle1: { fontSize: fontSize, fontWeight: 500 },
      subtitle2: { fontSize: fontSize * 0.9 },

      body1: { fontSize },
      body2: { fontSize: fontSize * 0.9 },

      button: {
        fontSize,
        fontWeight: 500,
        textTransform: 'none' as const,
      },

      caption: {
        fontSize: fontSize * 0.8,
        color: '#888888',
      },
    },
  });
};
