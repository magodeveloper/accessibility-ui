/**
 * @fileoverview Hook para sincronización de preferencias entre authStore y preferencesStore
 * @description Mantiene sincronizadas las preferencias cuando se actualizan desde el perfil
 */

import { useEffect, useRef } from 'react';

import { useAuthStore } from '@/store/authStore';
import { usePreferencesStore } from '@/store/preferencesStore';

/**
 * Hook que sincroniza las preferencias del authStore (backend) con preferencesStore (UI)
 *
 * FLUJO:
 * 1. Al hacer login → authStore.preferences se actualiza → este hook las copia a preferencesStore
 * 2. Al actualizar desde perfil → authStore.updatePreferences() → este hook las copia a preferencesStore
 * 3. Al hacer logout → authStore.preferences = null → este hook limpia preferencesStore
 *
 * ⚠️ IMPORTANTE: Las preferencias locales (localStorage) tienen prioridad
 * Solo sincronizamos desde el backend si NO hay preferencias guardadas localmente
 *
 * @example
 * function App() {
 *   usePreferencesSync(); // Agregar en componente raíz
 *   return <AppContent />;
 * }
 */
export const usePreferencesSync = () => {
  const authPreferences = useAuthStore(state => state.preferences);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const { setPreferences, setUserPreferences, isLoaded } = usePreferencesStore();

  // Trackear si ya sincronizamos una vez para evitar sobrescrituras
  const hasSyncedRef = useRef(false);

  useEffect(() => {
    // CASO 1: Usuario autenticado con preferencias del backend
    if (isAuthenticated && authPreferences) {
      // ✅ SOLO sincronizar si NO hay preferencias locales guardadas
      // O si nunca hemos sincronizado en esta sesión
      if (!isLoaded || !hasSyncedRef.current) {
        console.log(
          '🔄 [PreferencesSync] Sincronizando preferencias desde authStore:',
          authPreferences,
        );

        // Actualizar preferences (con metadata completa)
        setPreferences({
          ...authPreferences,
          aiResponseLevel: authPreferences.aiResponseLevel || 'intermediate', // Fallback para null
        });

        // Actualizar userPreferences (sin metadata, para uso directo en UI)
        setUserPreferences({
          wcagVersion: authPreferences.wcagVersion,
          wcagLevel: authPreferences.wcagLevel,
          language: authPreferences.language,
          visualTheme: authPreferences.visualTheme,
          reportFormat: authPreferences.reportFormat,
          notificationsEnabled: authPreferences.notificationsEnabled,
          aiResponseLevel: authPreferences.aiResponseLevel || 'intermediate',
          fontSize: authPreferences.fontSize,
        });

        hasSyncedRef.current = true;
        console.log('✅ [PreferencesSync] Preferencias sincronizadas correctamente');
      } else {
        console.log('⏭️ [PreferencesSync] Usando preferencias locales (ya cargadas)');
      }
    }

    // CASO 2: Usuario no autenticado (logout)
    else if (!isAuthenticated) {
      console.log('🧹 [PreferencesSync] Usuario no autenticado, manteniendo preferencias locales');
      hasSyncedRef.current = false; // Reset para próximo login
      // NO limpiamos aquí porque el usuario debe mantener sus preferencias en localStorage
      // La limpieza se hace en AppWithProviders al detectar logout explícito
    }
  }, [authPreferences, isAuthenticated, setPreferences, setUserPreferences, isLoaded]);

  return null;
};
