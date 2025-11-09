/**
 * @fileoverview Tema claro (Light Theme) de Material-UI
 * @description Define la paleta de colores y configuración para el modo claro
 * de la aplicación, incluyendo colores primarios, secundarios y de fondo.
 *
 * @features
 * - Paleta de colores optimizada para modo claro
 * - Tipografía escalable integrada
 * - Compatible con sistema de temas de MUI
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import { createTheme } from '@mui/material/styles';

import getTypography from './typography';

const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#1976d2' },
    secondary: { main: '#9c27b0' },
    background: {
      default: '#f5f5f5',
      paper: '#ffffff',
    },
  },
  typography: { ...getTypography(16) },
});

export default lightTheme;
