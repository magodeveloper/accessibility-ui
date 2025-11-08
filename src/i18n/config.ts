import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import HttpBackend from 'i18next-http-backend';
import { initReactI18next } from 'react-i18next';

// Variable para tracking del estado de inicialización
let isInitialized = false;
let initializationPromise: Promise<void> | null = null;

const initializeI18n = async (): Promise<void> => {
  if (isInitialized) return;
  if (initializationPromise) return initializationPromise;

  initializationPromise = i18n
    .use(HttpBackend)
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      fallbackLng: 'es',
      supportedLngs: ['es', 'en'],
      debug: import.meta.env.DEV, // Habilitar debug solo en desarrollo

      backend: {
        loadPath: '/locales/{{lng}}/translation.json',
        // Configuración adicional para mejor manejo de errores
        crossDomain: false,
        requestOptions: {
          cache: 'default',
        },
        // Timeout reducido para evitar delays largos
        requestTimeout: 2000, // Reducido de 5000 a 2000ms
      },

      detection: {
        order: ['localStorage', 'navigator', 'htmlTag'],
        caches: ['localStorage'],
        // Configuraciones adicionales para mejor detección
        lookupLocalStorage: 'i18nextLng',
        lookupSessionStorage: 'i18nextLng',
      },

      interpolation: {
        escapeValue: false, // React ya hace esto
        formatSeparator: ',',
      },

      // Configuraciones adicionales para mejor rendimiento
      load: 'languageOnly', // Solo cargar 'es' en lugar de 'es-ES'
      cleanCode: true, // Limpiar códigos de idioma (es-ES -> es)

      // Configuración de namespace
      defaultNS: 'translation',
      ns: ['translation'],

      // Configuración de carga diferida para mejor rendimiento
      partialBundledLanguages: true,

      // Configuración para manejar plurales
      pluralSeparator: '_',
      contextSeparator: '_',

      // Configuración para manejar errores de carga
      saveMissing: import.meta.env.DEV, // Guardar claves faltantes solo en desarrollo
      missingKeyHandler: import.meta.env.DEV
        ? (lng, _ns, key) => {
            console.warn(`Missing translation key: ${key} for language: ${lng}`);
          }
        : undefined,

      // Asegurar que i18n está completamente inicializado
      initImmediate: false,
    })
    .then(() => {
      isInitialized = true;
      console.log('i18n initialized successfully');
    })
    .catch(error => {
      console.error('Failed to initialize i18n:', error);
      isInitialized = false;
      initializationPromise = null;
      throw error;
    });

  return initializationPromise;
};

// Inicializar inmediatamente
initializeI18n().catch(error => {
  console.error('Initial i18n setup failed:', error);
});

// Exportar funciones de utilidad
export const getI18nReady = (): boolean => isInitialized;
export const waitForI18n = (): Promise<void> => initializationPromise || Promise.resolve();

export default i18n;
