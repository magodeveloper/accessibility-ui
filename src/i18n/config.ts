/**
 * @fileoverview Configuración principal de i18next para internacionalización
 * @description Inicializa y configura i18next con soporte para:
 * - Carga dinámica de traducciones desde archivos JSON
 * - Detección automática del idioma del usuario
 * - Fallback a español como idioma por defecto
 * - Optimizaciones de rendimiento y manejo de errores
 *
 * @module i18n/config
 * @author AccessibilityApp Team
 * @version 1.0.0
 *
 * @requires i18next
 * @requires i18next-browser-languagedetector
 * @requires i18next-http-backend
 * @requires react-i18next
 */

import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';
import { initReactI18next } from 'react-i18next';

// ===============================
// CONSTANTES
// ===============================

/**
 * Idiomas soportados por la aplicación
 */
const SUPPORTED_LANGUAGES = ['es', 'en'] as const;

/**
 * Idioma por defecto y fallback
 */
const DEFAULT_LANGUAGE = 'es';

/**
 * Timeout para carga de traducciones (ms)
 */
const BACKEND_TIMEOUT = 2000;

/**
 * Clave de almacenamiento en localStorage
 */
const STORAGE_KEY = 'i18nextLng';

// ===============================
// ESTADO DE INICIALIZACIÓN
// ===============================

/**
 * Control de inicialización
 * Previene múltiples inicializaciones y permite tracking del estado
 */
let isInitialized = false;
let initializationPromise: Promise<void> | null = null;

// ===============================
// FUNCIONES PRINCIPALES
// ===============================

/**
 * Inicializa i18next con la configuración optimizada
 *
 * @returns {Promise<void>} Promesa que se resuelve cuando i18n está inicializado
 * @throws {Error} Si falla la inicialización
 *
 */
const initializeI18n = async (): Promise<void> => {
  // Prevenir múltiples inicializaciones
  if (isInitialized) return;
  if (initializationPromise) return initializationPromise;

  initializationPromise = i18n
    .use(HttpBackend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      // Idiomas soportados
      fallbackLng: DEFAULT_LANGUAGE,
      supportedLngs: SUPPORTED_LANGUAGES,
      debug: import.meta.env.DEV,

      // Configuración del backend HTTP
      backend: {
        loadPath: '/locales/{{lng}}/translation.json',
        crossDomain: false,
        requestOptions: {
          cache: 'default',
          mode: 'cors',
        },
        requestTimeout: BACKEND_TIMEOUT,
      },

      // Detección automática de idioma
      detection: {
        order: ['localStorage', 'navigator', 'htmlTag'],
        caches: ['localStorage'],
        lookupLocalStorage: STORAGE_KEY,
        lookupSessionStorage: STORAGE_KEY,
        cookieMinutes: 10080, // 1 semana
      },

      // Interpolación y formateo
      interpolation: {
        escapeValue: false, // React ya hace escape de valores
        formatSeparator: ',',
        format: (value, format) => {
          if (format === 'uppercase') return value.toUpperCase();
          if (format === 'lowercase') return value.toLowerCase();
          return value;
        },
      },

      // Optimizaciones de rendimiento
      load: 'languageOnly', // Solo 'es' en lugar de 'es-ES'
      cleanCode: true, // Limpiar códigos de idioma
      partialBundledLanguages: true, // Carga parcial de idiomas

      // Namespace por defecto
      defaultNS: 'translation',
      ns: ['translation'],

      // Separadores para plurales y contexto
      pluralSeparator: '_',
      contextSeparator: '_',
      keySeparator: '.',
      nsSeparator: ':',

      // Manejo de claves faltantes (solo en desarrollo)
      saveMissing: import.meta.env.DEV,
      missingKeyHandler: import.meta.env.DEV
        ? (lng, _ns, key) => {
            console.warn(`⚠️ Missing translation: "${key}" [${lng}]`);
          }
        : undefined,

      // Reaccionar a cambios de idioma
      react: {
        useSuspense: false, // Desactivar suspense para mejor control
        bindI18n: 'languageChanged loaded',
        bindI18nStore: 'added removed',
      },

      initImmediate: false,
    })
    .then(() => {
      isInitialized = true;
      if (import.meta.env.DEV) {
        console.log(
          `✅ i18n initialized | Language: ${i18n.language} | Supported: [${SUPPORTED_LANGUAGES.join(', ')}]`,
        );
      }
    })
    .catch(error => {
      console.error('❌ Failed to initialize i18n:', error);
      isInitialized = false;
      initializationPromise = null;
      throw error;
    });

  return initializationPromise;
};

// ===============================
// INICIALIZACIÓN AUTOMÁTICA
// ===============================

// Inicializar i18n al cargar el módulo
try {
  await initializeI18n();
} catch (error) {
  console.error('❌ Initial i18n setup failed:', error);
}

// ===============================
// FUNCIONES PÚBLICAS
// ===============================

/**
 * Verifica si i18n está completamente inicializado
 *
 * @returns {boolean} true si está inicializado, false en caso contrario
 *
 */
export const getI18nReady = (): boolean => isInitialized;

/**
 * Espera a que i18n esté completamente inicializado
 *
 * @returns {Promise<void>} Promesa que se resuelve cuando i18n está listo
 *
 */
export const waitForI18n = (): Promise<void> => initializationPromise || Promise.resolve();

/**
 * Cambia el idioma de la aplicación
 *
 * @param {string} language - Código del idioma ('es' o 'en')
 * @returns {Promise<void>} Promesa que se resuelve cuando el idioma cambia
 *
 */
export const changeLanguage = async (language: string): Promise<void> => {
  await waitForI18n();
  await i18n.changeLanguage(language);
};

/**
 * Obtiene el idioma actual de la aplicación
 *
 * @returns {string} Código del idioma actual
 *
 */
export const getCurrentLanguage = (): string => i18n.language || DEFAULT_LANGUAGE;

/**
 * Obtiene la lista de idiomas soportados
 *
 * @returns {readonly string[]} Array de códigos de idioma soportados
 *
 */
export const getSupportedLanguages = (): readonly string[] => SUPPORTED_LANGUAGES;

// ===============================
// EXPORTACIÓN POR DEFECTO
// ===============================

export { default } from 'i18next';
