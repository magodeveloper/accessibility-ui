import i18n from './i18n/config';
import './styles/accessibility.css';
import { Toaster, toast } from 'sonner';
import { useEffect, useMemo } from 'react';
import { useUsers } from '@/hooks/useUsers';
import { AppRouter } from './routes/AppRouter';
import { lightTheme, darkTheme } from './theme';
import { BrowserRouter } from 'react-router-dom';
import { useSessionStore } from '@/store/sessionStore';
import { usePreferences } from '@/hooks/usePreferences';
import { getScaledTheme } from './theme/getScaledTheme';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { DefaultSettings } from '@/constants/defaultSettings';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();

export function AppWithProviders() {
  const validateSession = useSessionStore((state) => state.validateSession);

  const {
    language = DefaultSettings.language,
    visual_theme = DefaultSettings.visual_theme,
    font_size = DefaultSettings.font_size,
  } = usePreferences();

  const { activeSession, logout } = useUsers();

  // Validación de sesión cada minuto
  useEffect(() => {
    const interval = setInterval(() => {
      validateSession();
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, [validateSession]);

  // Detectar expiración de sesión
  useEffect(() => {
    if (activeSession === null) return; // No autenticado
    if (!activeSession) {
      logout();
      toast(i18n.t('session.expired'));
    }
  }, [activeSession, logout]);

  // Establecer idioma global
  useEffect(() => {
    i18n.changeLanguage(language.toLowerCase());
  }, [language]);

  // Tema MUI dinámico y escalado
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