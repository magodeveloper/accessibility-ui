import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { useEffect, useMemo } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster, toast } from 'sonner';

import { DefaultSettings } from '@/constants/defaultSettings';
import { useAuth } from '@/hooks/useAuth';
import { usePreferences } from '@/hooks/usePreferences';
// import { useUsers } from '@/hooks/useUsers'; // Temporalmente comentado
import { NotificationProvider } from '@/providers/NotificationProvider';
import { useSessionStore } from '@/store/sessionStore';

import i18n from './i18n/config';
import { AppRouter } from './routes/AppRouter';
import { darkTheme, lightTheme } from './theme';
import { getScaledTheme } from './theme/getScaledTheme';

import './styles/accessibility.css';

const queryClient = new QueryClient();

// Componente que maneja la lógica de la aplicación
function AppLogic() {
  const validateSession = useSessionStore(state => state.validateSession);

  const {
    language = DefaultSettings.language,
    visual_theme = DefaultSettings.visual_theme,
    font_size = DefaultSettings.font_size,
  } = usePreferences();

  // const { logout } = useUsers();
  const { session } = useAuth();

  // Validación de sesión cada minuto
  useEffect(() => {
    const interval = setInterval(() => {
      validateSession();
    }, 60 * 1000);
    return () => clearInterval(interval);
  }, [validateSession]);

  // Detectar expiración de sesión
  useEffect(() => {
    if (session === null) return; // No autenticado
    if (!session) {
      // Temporalmente comentamos logout hasta resolver el problema de routing
      // logout();
      toast(i18n.t('session.expired'));
    }
  }, [session]);

  // Establecer idioma global
  useEffect(() => {
    i18n.changeLanguage(language.toLowerCase());
  }, [language]);

  // Tema MUI dinámico y escalado
  const theme = useMemo(() => {
    const baseTheme = visual_theme === 'dark' ? darkTheme : lightTheme;
    return getScaledTheme(baseTheme, font_size);
  }, [visual_theme, font_size]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <NotificationProvider>
        <AppRouter />
      </NotificationProvider>
      <Toaster position="top-right" richColors closeButton />
      {import.meta.env.MODE === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </ThemeProvider>
  );
}

export function AppWithProviders() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppLogic />
      </BrowserRouter>
    </QueryClientProvider>
  );
}
