/**
 * @fileoverview Custom hook para configuración de i18n
 * @description Maneja la inicialización y cambio de idioma de forma robusta
 */

import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { DEFAULT_USER_PREFERENCES } from '@/constants/defaultSettings';

import i18n, { waitForI18n } from '../i18n/config';

/**
 * Hook para configurar el idioma de la aplicación
 * Maneja la inicialización de i18n con fallbacks robustos
 *
 * @param language - Código de idioma (ej: 'es', 'en')
 */
export function useI18nSetup(language: string): void {
  const { i18n: hookI18n } = useTranslation();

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
}
