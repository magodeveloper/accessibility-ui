import { Toaster } from 'sonner';
import { useEffect, useMemo } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';

import { AppRouter } from './routes/AppRouter';
import { lightTheme, darkTheme } from './theme';
import { getScaledTheme } from './theme/getScaledTheme';

import { useUsers } from '@/hooks/useUsers';
import { usePreferences } from '@/hooks/usePreferences';
import { DefaultSettings } from '@/constants/defaultSettings';

import i18n from './i18n/config';
import './styles/accessibility.css';
import { useSessionStore } from '@/store/sessionStore';

export function AppWithProviders() {
  const { currentUser } = useUsers();

  const validateSession = useSessionStore((state) => state.validateSession);

  const {
    language = DefaultSettings.language,
    visual_theme = DefaultSettings.visual_theme,
    font_size = DefaultSettings.font_size,
  } = usePreferences(currentUser?.id);

  useEffect(() => {
    validateSession(); // Ejecuta la validación apenas inicia la app
  }, [validateSession]);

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