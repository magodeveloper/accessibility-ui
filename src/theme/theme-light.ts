// src/theme/theme-light.ts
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
  typography: { ...getTypography(16) }, // Usa spread para asegurar el tipo correcto
});

export default lightTheme;
