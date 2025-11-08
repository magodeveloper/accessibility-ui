/**
 * @fileoverview Componente principal de la aplicación con todos los providers
 * @description Configura y proporciona todos los contexts necesarios para la aplicación,
 * incluyendo React Query, React Router, Material-UI Theme, i18n y notificaciones.
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { memo, useCallback, useEffect, useMemo } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';

import { APP_CONFIG, DEFAULT_USER_PREFERENCES } from '@/constants/defaultSettings';
import { useAuth } from '@/hooks/useAuth';
import { useI18nSetup } from '@/hooks/useI18nSetup';
import { usePreferencesSync } from '@/hooks/usePreferencesSync';
import { useAuthStore } from '@/store/authStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useSessionStore } from '@/store/sessionStore';

import { AppRouterSimple } from './routes/AppRouterSimple';
import { darkTheme, lightTheme } from './theme';
import { getScaledTheme } from './theme/getScaledTheme';

import './styles/accessibility.css';

// ===============================
// CONFIGURACIÓN DE QUERY CLIENT
// ===============================
const createQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: APP_CONFIG.cache.ttl,
        retry: APP_CONFIG.api.retries,
        retryDelay: APP_CONFIG.api.retryDelay,
        refetchOnWindowFocus: false,
        refetchOnReconnect: true,
      },
      mutations: {
        retry: 1,
        retryDelay: APP_CONFIG.api.retryDelay,
      },
    },
  });

// Instancia singleton del query client
const queryClient = createQueryClient();

// ===============================
// COMPONENTE DE LÓGICA DE LA APP
// ===============================

/**
 * Componente que maneja la lógica de sesión
 * Debe estar dentro del NotificationProvider
 */
const SessionLogic = memo(() => {
  const hasValidSession = useSessionStore(state => state.hasValidSession);
  const { session, isAuthenticated } = useAuth();
  const { userPreferences, setUserPreferences } = usePreferencesStore();
  const { clearSession } = useAuthStore();

  // Sincronizar preferencias entre authStore y preferencesStore
  usePreferencesSync();

  /**
   * Inicializar preferencias para usuarios NO autenticados
   * Los usuarios autenticados obtienen preferencias de usePreferencesSync
   */
  useEffect(() => {
    if (!isAuthenticated) {
      // Cargar defaults si no hay preferencias en sessionStorage
      if (userPreferences.language === '') {
        if (import.meta.env.DEV) {
          console.log('🔧 Cargando preferencias por defecto (usuario no autenticado)');
        }

        setUserPreferences({
          wcagVersion: '2.2',
          wcagLevel: 'AA',
          language: 'es',
          visualTheme: 'light',
          reportFormat: 'pdf',
          notificationsEnabled: true,
          aiResponseLevel: 'intermediate',
          fontSize: 14,
        });

        if (import.meta.env.DEV) {
          console.log('✅ Preferencias por defecto cargadas');
        }
      } else if (import.meta.env.DEV) {
        console.log('✅ Preferencias cargadas desde sessionStorage');
      }
    }
    // Los usuarios autenticados obtienen preferencias de usePreferencesSync
  }, [isAuthenticated, setUserPreferences, userPreferences.language]);

  /**
   * Callback para validación de sesión
   */
  const handleSessionValidation = useCallback(() => {
    if (isAuthenticated) {
      hasValidSession();
    }
  }, [isAuthenticated, hasValidSession]);

  /**
   * Callback para notificación de sesión expirada
   */
  const handleSessionExpired = useCallback(() => {
    console.warn('⚠️ Sesión expirada detectada');
  }, []);

  // Validación periódica de sesión
  useEffect(() => {
    // Solo validar si está autenticado
    if (!isAuthenticated) return;

    const interval = setInterval(handleSessionValidation, 60 * 1000); // 1 minuto

    return () => {
      clearInterval(interval);
    };
  }, [isAuthenticated, handleSessionValidation]);

  // Detectar expiración de sesión
  useEffect(() => {
    // Solo procesar si el usuario ESTABA autenticado previamente
    // Si nunca estuvo autenticado (isAuthenticated false desde el inicio), no hacer nada
    if (!isAuthenticated) return;

    // Si está autenticado pero la sesión es null, significa que expiró
    if (session === null) {
      console.warn('⚠️ Sesión detectada como expirada');
      handleSessionExpired();
    }
  }, [session, isAuthenticated, handleSessionExpired]);

  // Listener para eventos de autenticación desde el API client y secureStorage
  useEffect(() => {
    /**
     * Handler para token expirado automáticamente (timeout local)
     * Disparado por secureStorage.ts cuando el JWT expira por tiempo
     */
    const handleTokenExpired = () => {
      if (!isAuthenticated) return;

      console.warn('⚠️ Token JWT expirado (timeout) - Limpiando sesión');
      clearSession();
      handleSessionExpired();
    };

    /**
     * Handler para autenticación rechazada por servidor (401)
     * Disparado por api/client.ts cuando el backend rechaza el JWT
     */
    const handleAuthExpired = () => {
      if (!isAuthenticated) return;

      console.warn('⚠️ Token JWT rechazado por servidor (401) - Limpiando sesión');
      clearSession();
      handleSessionExpired();
    };

    // Agregar event listeners
    globalThis.addEventListener('token_expired', handleTokenExpired);
    globalThis.addEventListener('auth_expired', handleAuthExpired);

    // Cleanup
    return () => {
      globalThis.removeEventListener('token_expired', handleTokenExpired);
      globalThis.removeEventListener('auth_expired', handleAuthExpired);
    };
  }, [clearSession, handleSessionExpired, isAuthenticated]);

  return null; // Este componente solo maneja lógica
});

SessionLogic.displayName = 'SessionLogic';

/**
 * Componente interno que maneja la lógica de la aplicación
 * Separado para permitir el uso de hooks dentro de los providers
 */
const AppLogic = memo(() => {
  const { userPreferences } = usePreferencesStore();

  // Usar preferencias locales con fallback a defaults
  const language = userPreferences.language || DEFAULT_USER_PREFERENCES.language;
  const visualTheme = userPreferences.visualTheme || DEFAULT_USER_PREFERENCES.visualTheme;
  const fontSize = userPreferences.fontSize || DEFAULT_USER_PREFERENCES.fontSize;

  // Configurar idioma de la aplicación
  useI18nSetup(language);

  /**
   * Tema MUI dinámico memoizado
   */
  const theme = useMemo(() => {
    const baseTheme = visualTheme === 'dark' ? darkTheme : lightTheme;
    return getScaledTheme(baseTheme, fontSize);
  }, [visualTheme, fontSize]);

  // Aplicar tema al DOM automáticamente
  useEffect(() => {
    document.documentElement.dataset.theme = visualTheme;
    document.documentElement.style.fontSize = `${fontSize}px`;
  }, [visualTheme, fontSize]);

  // Mapeo de tema para Toaster
  const toasterTheme = useMemo(() => {
    return visualTheme === 'dark' ? 'dark' : 'light';
  }, [visualTheme]);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SessionLogic />
      <AppRouterSimple />

      {/* Configuración de notificaciones toast */}
      <Toaster
        position={APP_CONFIG.notifications.position}
        duration={APP_CONFIG.notifications.duration}
        visibleToasts={APP_CONFIG.notifications.maxVisible}
        richColors
        closeButton
        theme={toasterTheme}
        toastOptions={{
          style: {
            fontSize: `${fontSize}px`,
          },
        }}
      />
    </ThemeProvider>
  );
});

AppLogic.displayName = 'AppLogic';

/**
 * Componente principal de la aplicación con todos los providers
 */
export const App = memo(() => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppLogic />
      </BrowserRouter>
    </QueryClientProvider>
  );
});

App.displayName = 'App';
