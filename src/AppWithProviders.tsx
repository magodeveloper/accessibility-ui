import { useEffect, useMemo } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { Toaster } from 'sonner';

import { AppRouter } from './routes/AppRouter';
import { getScaledTheme } from './theme/getScaledTheme';
import { lightTheme, darkTheme } from './theme';

import { useUsers } from '@/hooks/useUsers';
import { usePreferences } from '@/hooks/usePreferences';
import { DefaultSettings } from '@/constants/defaultSettings';
import i18n from './i18n/config';
import './styles/accessibility.css';

export function AppWithProviders() {
  const { currentUser } = useUsers();

  const {
    language = DefaultSettings.language,
    visual_theme = DefaultSettings.visual_theme,
    font_size = DefaultSettings.font_size,
  } = usePreferences(currentUser?.id);

  // Establecer el idioma global
  useEffect(() => {
    i18n.changeLanguage(language.toLowerCase());
  }, [language]);

  // Establecer el tema global con tamaño de fuente escalado
  const theme = useMemo(() => {
    const baseTheme = visual_theme === 'OSCURO' ? darkTheme : lightTheme;
    return getScaledTheme(baseTheme, font_size);
  }, [visual_theme, font_size]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AppRouter />
      </BrowserRouter>
      <Toaster position="top-right" richColors closeButton />
    </ThemeProvider>
  );
}