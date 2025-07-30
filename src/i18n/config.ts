import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import HttpBackend from 'i18next-http-backend';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(HttpBackend)
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'es', // Idioma por defecto
    supportedLngs: ['es', 'en'],
    debug: false,

    backend: {
      loadPath: '/locales/{{lng}}/translation.json', // Ruta pública para cargar traducciones
    },

    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
    },

    interpolation: {
      escapeValue: false, // React ya hace esto
    },
  });

export default i18n;