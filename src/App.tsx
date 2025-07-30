// src/App.tsx

import { useMemo } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { useTranslation, I18nextProvider } from 'react-i18next';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'sonner';

import { AppRouter } from './routes/AppRouter';
import { lightTheme, darkTheme } from './theme/index'; // o './theme'
import { useAuthStore } from './store/auth';
import i18n from './i18n/config';
import { FontSizeProvider } from './components/layout/FontSizeProvider';

const queryClient = new QueryClient();

export default function App() {

  const { i18n: i18nInstance } = useTranslation();
  const user = useAuthStore(state => state.user);

  const visualTheme = user?.preferences?.visual_theme ?? 'OSCURO';
  const language = user?.preferences?.language ?? 'ES';

  // Establecer idioma según preferencia
  useMemo(() => {
    i18nInstance.changeLanguage(language.toLowerCase());
  }, [language, i18nInstance]);

  // Establecer tema claro u oscuro
  const theme = useMemo(() => {
    return visualTheme === 'OSCURO' ? darkTheme : lightTheme;
  }, [visualTheme]);

  return (
    <QueryClientProvider client={queryClient}>
      <I18nextProvider i18n={i18n}>
        <ThemeProvider theme={theme}>
          <CssBaseline />
          <FontSizeProvider>
            <BrowserRouter>
              <AppRouter />
            </BrowserRouter>
          </FontSizeProvider>
          <Toaster position="top-right" richColors closeButton />
        </ThemeProvider>
      </I18nextProvider>
    </QueryClientProvider>
  );
}