import { useEffect, useMemo } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { Toaster } from 'sonner';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

import { AppRouter } from './routes/AppRouter';
import { lightTheme, darkTheme } from './theme';
import { getScaledTheme } from './theme/getScaledTheme';

import { usePreferences } from '@/hooks/usePreferences';
import { DefaultSettings } from '@/constants/defaultSettings';
import { useSessionStore } from '@/store/sessionStore';

import i18n from './i18n/config';
import './styles/accessibility.css';

const queryClient = new QueryClient();

export function AppWithProviders() {
  const validateSession = useSessionStore((state) => state.validateSession);

  const {
    language = DefaultSettings.language,
    visual_theme = DefaultSettings.visual_theme,
    font_size = DefaultSettings.font_size,
  } = usePreferences();

  // Validar sesión al iniciar la app
  useEffect(() => {
    validateSession();
  }, [validateSession]);

  // Establecer idioma global al iniciar
  useEffect(() => {
    i18n.changeLanguage(language.toLowerCase());
  }, [language]);

  // Construir el tema MUI con tamaño escalado
  const theme = useMemo(() => {
    const baseTheme = visual_theme === 'OSCURO' ? darkTheme : lightTheme;
    return getScaledTheme(baseTheme, font_size);
  }, [visual_theme, font_size]);

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <AppRouter />
        </BrowserRouter>
        <Toaster position="top-right" richColors closeButton />
        {import.meta.env.MODE === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
      </ThemeProvider>
    </QueryClientProvider>
  );
}