/**
 * @fileoverview Hook para sincronización automática de preferencias entre stores
 * @module hooks/usePreferencesSync
 * @description
 * Hook especializado que sincroniza automáticamente las preferencias del authStore
 * (provenientes del backend) con el preferencesStore (usado para UI y localStorage).
 * Gestiona el flujo completo de sincronización durante login, logout y actualizaciones.
 *
 * @version 1.0.0
 * @since 1.0.0
 *
 * @author AccessibilityApp Team
 *
 * @features
 * **Sincronización Automática:**
 * - Login → Copia preferencias del backend al store local
 * - Logout → Mantiene preferencias locales (no las borra)
 * - Actualización → Sincroniza cambios del perfil
 * - Primera carga → Prioriza preferencias de localStorage
 *
 * **Estrategia de Prioridad:**
 * 1. Preferencias localStorage (si existen y están cargadas)
 * 2. Preferencias del backend (solo si no hay locales)
 * 3. Preferencias por defecto (fallback en caso de null)
 *
 * **Gestión de Estado:**
 * - Trackeo de sincronización inicial (evita sobrescrituras)
 * - Reset de tracking en logout (permite nueva sincronización)
 * - Logging condicional a DEV para debugging
 *
 * @architecture
 * ```
 * usePreferencesSync
 * ├── Monitor authStore.preferences (backend)
 * ├── Monitor authStore.isAuthenticated (login/logout)
 * ├── Monitor preferencesStore.isLoaded (localStorage)
 * ├── Sincronización Lógica
 * │   ├── CASO 1: Login con preferencias
 * │   │   ├── Check: ¿Ya hay locales?
 * │   │   ├── No → Sincronizar desde backend
 * │   │   └── Sí → Mantener locales
 * │   └── CASO 2: Logout
 * │       ├── Reset tracking
 * │       └── Mantener preferencias locales
 * └── useEffect Hook (auto-sync)
 * ```
 *
 * @usage
 * **Implementación (solo en App root):**
 * ```tsx
 * function App() {
 *   usePreferencesSync(); // ← Agregar aquí (solo una vez)
 *
 *   return (
 *     <QueryClientProvider>
 *       <Router>
 *         <AppContent />
 *       </Router>
 *     </QueryClientProvider>
 *   );
 * }
 * ```
 *
 * @flow Flujo de Sincronización
 *
 * **Escenario 1: Usuario hace login**
 * ```
 * 1. authService.login() → authStore.preferences = backend.data
 * 2. usePreferencesSync detecta cambio
 * 3. Verifica: ¿preferencesStore.isLoaded? (¿hay locales?)
 * 4a. NO → Sincroniza desde backend
 * 4b. SÍ → Mantiene locales (prioridad)
 * 5. hasSyncedRef.current = true (evita resincronizaciones)
 * ```
 *
 * **Escenario 2: Usuario actualiza perfil**
 * ```
 * 1. PreferenceForm → authStore.updatePreferences()
 * 2. authStore.preferences = nuevos datos
 * 3. usePreferencesSync detecta cambio
 * 4. Sincroniza automáticamente a preferencesStore
 * ```
 *
 * **Escenario 3: Usuario hace logout**
 * ```
 * 1. authService.logout() → authStore.preferences = null
 * 2. usePreferencesSync detecta cambio
 * 3. Reset hasSyncedRef.current = false
 * 4. NO limpia preferencesStore (mantiene preferencias locales)
 * 5. Usuario puede seguir navegando con sus preferencias
 * ```
 *
 * @dependencies
 * - @/store/authStore - Preferencias del backend
 * - @/store/preferencesStore - Preferencias locales (UI + localStorage)
 * - React.useEffect - Sincronización reactiva
 * - React.useRef - Tracking de sincronización
 *
 * @notes
 * **IMPORTANTE - Estrategia de Prioridad:**
 * - Las preferencias locales (localStorage) SIEMPRE tienen prioridad
 * - Solo se sincronizan preferencias del backend si NO hay locales
 * - Esto evita sobrescribir cambios temporales del usuario
 * - Al actualizar perfil, SÍ se sobrescriben (sync intencional)
 *
 * **Debugging:**
 * - Los console.log solo aparecen en desarrollo (import.meta.env.DEV)
 * - Prefijos de logs: sync, success, skip, cleanup
 * - Logs incluyen context completo para debugging
 *
 * **Persistencia:**
 * - authStore.preferences → memoria + backend
 * - preferencesStore.preferences → memoria + localStorage
 * - Logout NO borra localStorage (UX mejorada)
 *
 * **Caso de Uso:**
 * - Usuario no autenticado puede cambiar tema/idioma (locales)
 * - Usuario hace login → mantiene sus cambios locales
 * - Usuario actualiza perfil → preferecias se sincronizan
 * - Usuario hace logout → mantiene preferencias locales
 *
 * @i18n
 * Este hook no muestra mensajes al usuario (sincronización silenciosa).
 * Los logs de debug son solo para desarrollo.
 *
 * @performance
 * - useRef evita re-renders innecesarios (tracking)
 * - Sincronización solo cuando hay cambios reales (useEffect deps)
 * - No hay polling ni timers (100% reactivo)
 * - Operaciones síncronas (no hay async/await)
 *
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
 * IMPORTANTE: Las preferencias locales (localStorage) tienen prioridad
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
      // SOLO sincronizar si NO hay preferencias locales guardadas
      // O si nunca hemos sincronizado en esta sesión
      if (!isLoaded || !hasSyncedRef.current) {
        if (import.meta.env.DEV) {
          console.log(
            '[PreferencesSync] Sincronizando preferencias desde authStore:',
            authPreferences,
          );
        }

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
        if (import.meta.env.DEV) {
          console.log('[PreferencesSync] Preferencias sincronizadas correctamente');
        }
      } else if (import.meta.env.DEV) {
        console.log('[PreferencesSync] Usando preferencias locales (ya cargadas)');
      }
    }

    // CASO 2: Usuario no autenticado (logout)
    else if (!isAuthenticated) {
      if (import.meta.env.DEV) {
        console.log(
          '🧹 [PreferencesSync] Usuario no autenticado, manteniendo preferencias locales',
        );
      }
      hasSyncedRef.current = false; // Reset para próximo login
      // NO limpiamos aquí porque el usuario debe mantener sus preferencias en localStorage
      // La limpieza se hace en AppWithProviders al detectar logout explícito
    }
  }, [authPreferences, isAuthenticated, setPreferences, setUserPreferences, isLoaded]);

  return null;
};
