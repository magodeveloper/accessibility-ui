import { useMemo } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { useTranslation, I18nextProvider } from 'react-i18next';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { getScaledTheme } from './theme/getScaledTheme';
import { Toaster } from 'sonner';

import { AppRouter } from './routes/AppRouter';
import { lightTheme, darkTheme } from './theme';
import { useUserPreferences } from './store/userPreferences';
import i18n from './i18n/config';

const queryClient = new QueryClient();

export default function App() {
  const { i18n: i18nInstance } = useTranslation();
  const { visual_theme, language, font_size } = useUserPreferences();

  // Establecer idioma global
  useMemo(() => {
    i18nInstance.changeLanguage(language.toLowerCase());
  }, [language, i18nInstance]);

  // Establecer tema claro/oscuro global y tamaño de fuente
  const theme = useMemo(() => {
    const baseTheme = visual_theme === 'OSCURO' ? darkTheme : lightTheme;
    return getScaledTheme(baseTheme, font_size);
  }, [visual_theme, font_size]);

  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <BrowserRouter>
            <AppRouter />
          </BrowserRouter>
          <Toaster position="top-right" richColors closeButton />
        </ThemeProvider>
      </I18nextProvider>
    </QueryClientProvider>
  );
}