/**
 * @fileoverview Componente principal de la aplicación con todos los providers
 * @description Configura y proporciona todos los contexts necesarios para la aplicación,
 * incluyendo React Query, React Router, Material-UI Theme, i18n y notificaciones.
 *
 * @author AccessibilityApp Team
 * @version 2.0.0
 */

import { ThemeProvider, CssBaseline } from '@mui/material';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { memo, useEffect, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'sonner';

import { DEFAULT_USER_PREFERENCES, APP_CONFIG } from '@/constants/defaultSettings';
import { useAuth } from '@/hooks/useAuth';
import { useNotify } from '@/hooks/useNotify';
import { usePreferences } from '@/hooks/usePreferences';
import { usePreferencesSync } from '@/hooks/usePreferencesSync';
import { useAuthStore } from '@/store/authStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useSessionStore } from '@/store/sessionStore';

import i18n, { waitForI18n } from './i18n/config';
import { AppRouter } from './routes/AppRouter';
import { darkTheme, lightTheme } from './theme';
import { getScaledTheme } from './theme/getScaledTheme';

import './styles/accessibility.css';

// ===============================
// CONFIGURACIÓN DE QUERY CLIENT
// ===============================

/**
 * Configuración optimizada de React Query
 */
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
 * Componente que maneja la lógica de sesión con acceso a notificaciones
 * Debe estar dentro del NotificationProvider
 */
const SessionLogic = memo(() => {
  const { t } = useTranslation();
  const { showError } = useNotify();
  const hasValidSession = useSessionStore(state => state.hasValidSession);
  const { session, isAuthenticated } = useAuth();
  const { userPreferences, setUserPreferences, clearPreferences } = usePreferencesStore();
  const { clearSession } = useAuthStore();

  // 🔄 Sincronizar preferencias entre authStore y preferencesStore
  usePreferencesSync();

  // ===============================
  // INICIALIZACIÓN DE PREFERENCIAS
  // ===============================

  /**
   * Inicializar preferencias SOLO para usuarios NO autenticados
   * Los usuarios autenticados obtienen sus preferencias automáticamente de usePreferencesSync
   */
  useEffect(() => {
    // SOLO para usuarios NO AUTENTICADOS
    if (!isAuthenticated) {
      // Cargar defaults si no hay preferencias en sessionStorage
      if (!userPreferences.language) {
        console.log('🔧 Cargando preferencias por defecto (usuario no autenticado)');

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

        console.log('✅ Preferencias por defecto cargadas');
      } else {
        console.log('✅ Preferencias cargadas desde sessionStorage');
      }
    }
    // Los usuarios autenticados obtienen preferencias de usePreferencesSync
  }, [isAuthenticated, setUserPreferences, userPreferences.language]);

  /**
   * Limpiar preferencias al hacer logout
   */
  useEffect(() => {
    if (!isAuthenticated && !session) {
      console.log('🧹 Limpiando preferencias (logout)');
      clearPreferences();
    }
  }, [isAuthenticated, session, clearPreferences]);

  // ===============================
  // GESTIÓN DE SESIÓN
  // ===============================

  /**
   * Callback memoizado para validación de sesión
   */
  const handleSessionValidation = useCallback(() => {
    if (isAuthenticated) {
      hasValidSession();
    }
  }, [isAuthenticated, hasValidSession]);

  /**
   * Callback memoizado para notificación de sesión expirada
   */
  const handleSessionExpired = useCallback(() => {
    showError(t('session.expired'), t('session.expiredMessage'));
  }, [showError, t]);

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
    // Solo procesar si estaba autenticado y ahora no hay sesión válida
    if (!isAuthenticated || session) return;

    // Sesión expiró o es inválida
    if (session === null) {
      handleSessionExpired();
    }
  }, [session, isAuthenticated, handleSessionExpired]);

  // Listener para eventos de autenticación desde el API client
  useEffect(() => {
    const handleAuthExpired = () => {
      console.warn('⚠️ Auth expired event detected');
      clearSession();
      handleSessionExpired();
    };

    const handleTokenExpired = () => {
      console.warn('⚠️ Token expired event detected');
      clearSession();
      handleSessionExpired();
    };

    // Agregar event listeners
    window.addEventListener('auth_expired', handleAuthExpired);
    window.addEventListener('token_expired', handleTokenExpired);

    // Cleanup
    return () => {
      window.removeEventListener('auth_expired', handleAuthExpired);
      window.removeEventListener('token_expired', handleTokenExpired);
    };
  }, [clearSession, handleSessionExpired]);

  return null; // Este componente solo maneja lógica
});

SessionLogic.displayName = 'SessionLogic';

/**
 * Componente interno que maneja toda la lógica de la aplicación
 * Separado para permitir el uso de hooks dentro de los providers
 */
const AppLogic = memo(() => {
  const { i18n: hookI18n } = useTranslation();

  // Obtener preferencias del usuario desde ambos stores
  const { preferences } = usePreferences(); // Preferencias del backend
  const { userPreferences } = usePreferencesStore(); // Preferencias locales (inmediatas)

  // Usar preferencias locales como primera opción, fallback a backend y después defaults
  const language =
    userPreferences.language || preferences?.language || DEFAULT_USER_PREFERENCES.language;
  const visualTheme =
    userPreferences.visualTheme || preferences?.visualTheme || DEFAULT_USER_PREFERENCES.visualTheme;
  const fontSize =
    userPreferences.fontSize || preferences?.fontSize || DEFAULT_USER_PREFERENCES.fontSize;

  // ===============================
  // CONFIGURACIÓN DE IDIOMA
  // ===============================

  // Establecer idioma global de la aplicación
  useEffect(() => {
    const changeLanguageAsync = async () => {
      const languageCode = language?.toLowerCase() || DEFAULT_USER_PREFERENCES.language;

      try {
        // Esperar a que i18n esté completamente inicializado
        await waitForI18n();

        // Usar i18n del hook como primera opción, fallback a instancia global
        const i18nInstance =
          hookI18n && typeof hookI18n.changeLanguage === 'function' ? hookI18n : i18n;

        // Salir temprano si ninguna instancia de i18n está disponible
        if (!i18nInstance) {
          console.warn('No i18n instance available for language change');
          return;
        }

        // Verificar que i18n está disponible y completamente inicializado
        if (
          i18nInstance &&
          typeof i18nInstance.changeLanguage === 'function' &&
          typeof i18nInstance.language === 'string'
        ) {
          // Solo cambiar si el idioma actual es diferente
          if (i18nInstance.language !== languageCode) {
            await i18nInstance.changeLanguage(languageCode);
          }
        } else {
          console.warn('i18n instance not properly initialized:', {
            exists: !!i18nInstance,
            hasChangeLanguage: i18nInstance && typeof i18nInstance.changeLanguage === 'function',
            hasLanguageProperty: i18nInstance && typeof i18nInstance.language === 'string',
          });
        }
      } catch (error) {
        console.warn('Error changing language:', error);
        // Fallback al idioma por defecto
        try {
          if (languageCode !== DEFAULT_USER_PREFERENCES.language) {
            await i18n.changeLanguage(DEFAULT_USER_PREFERENCES.language);
          }
        } catch (fallbackError) {
          console.error('Error with fallback language:', fallbackError);
        }
      }
    };

    changeLanguageAsync();
  }, [language, hookI18n]);

  // ===============================
  // CONFIGURACIÓN DE TEMA Y APLICACIÓN AUTOMÁTICA
  // ===============================

  /**
   * Tema MUI dinámico y escalado memoizado
   * Se recalcula solo cuando cambian las preferencias visuales
   */
  const theme = useMemo(() => {
    const baseTheme = visualTheme === 'dark' ? darkTheme : lightTheme;
    return getScaledTheme(baseTheme, fontSize);
  }, [visualTheme, fontSize]);

  // Aplicar tema al DOM automáticamente
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', visualTheme);
    document.documentElement.style.fontSize = `${fontSize}px`;
  }, [visualTheme, fontSize]);

  // Mapeo de tema para Toaster
  const toasterTheme = useMemo(() => {
    return visualTheme === 'dark' ? 'dark' : 'light';
  }, [visualTheme]);

  // ===============================
  // RENDER
  // ===============================

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <SessionLogic />
      <AppRouter />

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

      {/* React Query DevTools solo en desarrollo */}
      {import.meta.env.MODE === 'development' && <ReactQueryDevtools initialIsOpen={false} />}
    </ThemeProvider>
  );
});

AppLogic.displayName = 'AppLogic';

// ===============================
// COMPONENTE PRINCIPAL
// ===============================

/**
 * Componente principal de la aplicación con todos los providers
 * Proporciona el contexto necesario para React Query, Router, Theme e i18n
 *
 * @returns Aplicación completamente configurada con todos los providers
 */
export const AppWithProviders = memo(() => {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppLogic />
      </BrowserRouter>
    </QueryClientProvider>
  );
});

AppWithProviders.displayName = 'AppWithProviders';
