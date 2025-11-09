/**
 * @fileoverview Tema oscuro (Dark Theme) de Material-UI
 * @description Define la paleta de colores y configuración para el modo oscuro
 * de la aplicación, optimizado para reducir fatiga visual en ambientes con poca luz.
 *
 * @features
 * - Paleta de colores optimizada para modo oscuro
 * - Contraste adecuado para accesibilidad WCAG AA
 * - Tipografía escalable integrada
 * - Compatible con sistema de temas de MUI
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import { createTheme } from '@mui/material/styles';

import getTypography from './typography';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: { main: '#90caf9' },
    secondary: { main: '#ce93d8' },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
    text: {
      primary: '#ffffff',
      secondary: '#bbbbbb',
    },
  },
  typography: { ...getTypography(16) },
});

export default darkTheme;
