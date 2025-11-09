/**
 * @fileoverview PreferencesStore - Gestión centralizada de preferencias de usuario
 * @description
 * Store de Zustand que maneja las preferencias de usuario de la aplicación incluyendo:
 * - Configuración de idioma y tema visual
 * - Preferencias de accesibilidad (tamaño de fuente)
 * - Configuración WCAG (versión y nivel de conformidad)
 * - Formato de reportes y notificaciones
 * - Nivel de respuesta de IA
 * - Persistencia en localStorage para mantener preferencias entre sesiones
 * - Sincronización con preferencias del backend
 *
 * @module store/preferencesStore
 * @version 1.0.0
 * @since 1.0.0
 * @see {@link https://github.com/pmndrs/zustand Zustand Documentation}
 * @see {@link @/types/preference.types} - Tipos de preferencias
 *
 * @architecture
 * El store utiliza dos capas de almacenamiento:
 *
 * 1. **Preferencias del Backend (preferences)**:
 *    - Datos completos desde la API
 *    - Incluye información del usuario y metadatos
 *    - NO se persiste en localStorage
 *
 * 2. **Preferencias del Usuario (userPreferences)**:
 *    - Solo valores de configuración sin metadatos
 *    - Se persiste en localStorage
 *    - Disponible incluso sin backend
 *
 * @configuration
 * **Preferencias por Defecto (DEFAULT_USER_PREFERENCES):**
 * - `wcagVersion`: '2.2' - Versión de WCAG por defecto
 * - `wcagLevel`: 'AA' - Nivel de conformidad por defecto
 * - `language`: 'es' - Idioma español por defecto
 * - `visualTheme`: 'light' - Tema claro por defecto
 * - `reportFormat`: 'pdf' - Formato PDF por defecto
 * - `notificationsEnabled`: true - Notificaciones activadas
 * - `aiResponseLevel`: 'intermediate' - Nivel intermedio de IA
 * - `fontSize`: 14 - Tamaño de fuente por defecto
 *
 * **Límites de Tamaño de Fuente (FONT_SIZE_LIMITS):**
 * - `min`: 10px - Tamaño mínimo
 * - `max`: 24px - Tamaño máximo
 *
 * @state
 * **Estado del Store:**
 * ```typescript
 * {
 *   preferences: Preference | null;      // Preferencias completas del backend
 *   userPreferences: UserPreferences;    // Valores de configuración
 *   isLoaded: boolean;                   // Indicador de carga
 * }
 * ```
 *
 * **Estructura de UserPreferences:**
 * ```typescript
 * {
 *   wcagVersion: string;                 // Versión WCAG (2.1, 2.2)
 *   wcagLevel: string;                   // Nivel (A, AA, AAA)
 *   language: string;                    // Idioma (es, en)
 *   visualTheme: string;                 // Tema (light, dark)
 *   reportFormat: string;                // Formato (pdf, html, json)
 *   notificationsEnabled: boolean;       // Activar notificaciones
 *   aiResponseLevel: string;             // Nivel IA (basic, intermediate, advanced)
 *   fontSize: number;                    // Tamaño de fuente (10-24)
 * }
 * ```
 *
 * @methods
 * **Métodos Básicos:**
 * - `setPreferences()` - Establecer preferencias completas desde backend
 * - `setUserPreferences()` - Establecer preferencias de usuario
 * - `clearPreferences()` - Limpiar todas las preferencias
 * - `resetToDefaults()` - Restaurar valores por defecto
 *
 * **Métodos Específicos de Configuración:**
 * - `setLanguage()` - Cambiar idioma (es/en)
 * - `setVisualTheme()` - Cambiar tema (light/dark)
 * - `setFontSize()` - Establecer tamaño de fuente (con validación de límites)
 * - `increaseFontSize()` - Incrementar tamaño de fuente (+1, máx 24)
 * - `decreaseFontSize()` - Decrementar tamaño de fuente (-1, mín 10)
 * - `setWcagVersion()` - Cambiar versión WCAG (2.1/2.2)
 * - `setWcagLevel()` - Cambiar nivel WCAG (A/AA/AAA)
 * - `setReportFormat()` - Cambiar formato de reporte (pdf/html/json)
 * - `setNotificationsEnabled()` - Activar/desactivar notificaciones
 * - `setAiResponseLevel()` - Cambiar nivel de respuesta IA (basic/intermediate/advanced)
 *
 * **Métodos de Utilidad:**
 * - `getPreferenceValue()` - Obtener valor de preferencia específica
 * - `updateMultiplePreferences()` - Actualizar múltiples preferencias a la vez
 *
 * @persistence
 * **Estrategia de Persistencia:**
 * - Usa `localStorage` para persistencia permanente (no `sessionStorage`)
 * - Solo persiste `userPreferences` y `isLoaded`
 * - NO persiste `preferences` (objeto completo del backend)
 * - Las preferencias sobreviven al cierre del navegador
 * - Nombre de clave: 'accessibility-preferences'
 *
 */

import { create } from 'zustand';
import { createJSONStorage, devtools, persist } from 'zustand/middleware';

import type { Preference, UserPreferences } from '../types/preference.types';

// ===============================
// STORE STATE INTERFACE
// ===============================

interface PreferencesState {
  // Estado
  preferences: Preference | null;
  userPreferences: UserPreferences;
  isLoaded: boolean;

  // Acciones básicas
  setPreferences: (prefs: Preference) => void;
  setUserPreferences: (userPrefs: UserPreferences) => void;
  clearPreferences: () => void;
  resetToDefaults: () => void;

  // Acciones específicas por preferencia
  setLanguage: (language: string) => void;
  setVisualTheme: (theme: string) => void;
  setFontSize: (size: number) => void;
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
  setWcagVersion: (version: string) => void;
  setWcagLevel: (level: string) => void;
  setReportFormat: (format: string) => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setAiResponseLevel: (level: string) => void;

  // Utilidades
  getPreferenceValue: <K extends keyof UserPreferences>(key: K) => UserPreferences[K];
  updateMultiplePreferences: (updates: Partial<UserPreferences>) => void;
}

// ===============================
// CONSTANTES
// ===============================

const FONT_SIZE_LIMITS = {
  min: 10,
  max: 30,
} as const;

const DEFAULT_USER_PREFERENCES: UserPreferences = {
  wcagVersion: '2.2',
  wcagLevel: 'AA',
  language: 'es',
  visualTheme: 'light',
  reportFormat: 'pdf',
  notificationsEnabled: true,
  aiResponseLevel: 'intermediate',
  fontSize: 14,
};

// ===============================
// STORE IMPLEMENTATION
// ===============================

export const usePreferencesStore = create<PreferencesState>()(
  devtools(
    persist(
      (set, get) => ({
        // Estado inicial
        preferences: null,
        userPreferences: { ...DEFAULT_USER_PREFERENCES },
        isLoaded: false,

        // Acciones básicas
        setPreferences: (prefs: Preference) => {
          const userPrefs: UserPreferences = {
            wcagVersion: prefs.wcagVersion,
            wcagLevel: prefs.wcagLevel,
            language: prefs.language,
            visualTheme: prefs.visualTheme,
            reportFormat: prefs.reportFormat,
            notificationsEnabled: prefs.notificationsEnabled,
            aiResponseLevel: prefs.aiResponseLevel,
            fontSize: prefs.fontSize,
          };

          set({
            preferences: prefs,
            userPreferences: userPrefs,
            isLoaded: true,
          });
        },

        setUserPreferences: (userPrefs: UserPreferences) => {
          set({
            userPreferences: { ...userPrefs },
          });
        },

        clearPreferences: () => {
          set({
            preferences: null,
            userPreferences: { ...DEFAULT_USER_PREFERENCES },
            isLoaded: false,
          });
        },

        resetToDefaults: () => {
          set({
            userPreferences: { ...DEFAULT_USER_PREFERENCES },
          });
        },

        // Acciones específicas
        setLanguage: (language: string) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              language,
            },
          }));
        },

        setVisualTheme: (visualTheme: string) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              visualTheme,
            },
          }));
        },

        setFontSize: (fontSize: number) => {
          // Validar límites
          const clampedSize = Math.max(
            FONT_SIZE_LIMITS.min,
            Math.min(fontSize, FONT_SIZE_LIMITS.max),
          );

          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              fontSize: clampedSize,
            },
          }));
        },

        increaseFontSize: () => {
          const currentSize = get().userPreferences.fontSize;
          const newSize = Math.min(currentSize + 1, FONT_SIZE_LIMITS.max);
          get().setFontSize(newSize);
        },

        decreaseFontSize: () => {
          const currentSize = get().userPreferences.fontSize;
          const newSize = Math.max(currentSize - 1, FONT_SIZE_LIMITS.min);
          get().setFontSize(newSize);
        },

        setWcagVersion: (wcagVersion: string) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              wcagVersion,
            },
          }));
        },

        setWcagLevel: (wcagLevel: string) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              wcagLevel,
            },
          }));
        },

        setReportFormat: (reportFormat: string) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              reportFormat,
            },
          }));
        },

        setNotificationsEnabled: (notificationsEnabled: boolean) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              notificationsEnabled,
            },
          }));
        },

        setAiResponseLevel: (aiResponseLevel: string) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              aiResponseLevel,
            },
          }));
        },

        // Utilidades
        getPreferenceValue: <K extends keyof UserPreferences>(key: K): UserPreferences[K] => {
          return get().userPreferences[key];
        },

        updateMultiplePreferences: (updates: Partial<UserPreferences>) => {
          set(state => ({
            userPreferences: {
              ...state.userPreferences,
              ...updates,
            },
          }));
        },
      }),
      {
        name: 'accessibility-preferences',
        // Usar localStorage para persistencia permanente (no se borra al recargar)
        storage: createJSONStorage(() => localStorage),
        // Solo persistir userPreferences (NO preferences que viene del backend)
        partialize: state => ({
          userPreferences: state.userPreferences,
          isLoaded: state.isLoaded,
        }),
      },
    ),
    {
      name: 'PreferencesStore',
    },
  ),
);

// ===============================
// SELECTORS HELPERS
// ===============================

export const usePreferencesSelectors = () => {
  const store = usePreferencesStore();

  return {
    // Estado completo
    preferences: store.preferences,
    userPreferences: store.userPreferences,
    isLoaded: store.isLoaded,

    // Valores individuales
    language: store.userPreferences.language,
    visualTheme: store.userPreferences.visualTheme,
    fontSize: store.userPreferences.fontSize,
    wcagVersion: store.userPreferences.wcagVersion,
    wcagLevel: store.userPreferences.wcagLevel,
    reportFormat: store.userPreferences.reportFormat,
    notificationsEnabled: store.userPreferences.notificationsEnabled,
    aiResponseLevel: store.userPreferences.aiResponseLevel,

    // Utilidades
    isDefaultLanguage: store.userPreferences.language === DEFAULT_USER_PREFERENCES.language,
    isDefaultTheme: store.userPreferences.visualTheme === DEFAULT_USER_PREFERENCES.visualTheme,
    isDefaultFontSize: store.userPreferences.fontSize === DEFAULT_USER_PREFERENCES.fontSize,
  };
};
