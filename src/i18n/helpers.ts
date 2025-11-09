/**
 * @fileoverview Utilidades para el sistema de traducciones i18next
 * @description Proporciona funciones helper para:
 * - Validación de claves de traducción en desarrollo
 * - Detección de traducciones faltantes
 * - Logging y debugging del sistema de i18n
 * - Health checks del sistema de traducciones
 *
 * @module i18n/helpers
 * @author AccessibilityApp Team
 * @version 1.0.0
 *
 * @remarks
 * Estas utilidades solo están activas en modo desarrollo para no afectar
 * el rendimiento en producción.
 */

/**
 * Conjunto para trackear claves faltantes y evitar logs duplicados
 * @private
 */
const missingKeys = new Set<string>();

/**
 * Wrapper seguro para la función de traducción con validación
 *
 * En desarrollo, detecta y registra claves de traducción faltantes.
 * En producción, funciona como un simple wrapper sin overhead.
 *
 * @param {Function} t - Función de traducción de i18next
 * @param {string} key - Clave de traducción a buscar
 * @param {object} [options] - Opciones adicionales para interpolación
 * @returns {string} Texto traducido o la clave si no se encuentra
 *
 * @example
 * const translated = safeT(t, 'common.welcome', { name: 'User' });
 */
export const safeT = (
  t: (key: string, options?: object) => string,
  key: string,
  options?: object,
): string => {
  // En producción, ejecutar directamente sin validaciones
  if (!import.meta.env.DEV) {
    return t(key, options);
  }

  try {
    const translation = t(key, options);

    // Detectar si se devuelve la clave sin traducir (solo en desarrollo)
    if (translation === key && !missingKeys.has(key)) {
      missingKeys.add(key);
      console.warn(`🔤 Missing translation for key: "${key}"`);
    }

    return translation;
  } catch (error) {
    console.error(`🚨 Error translating key "${key}":`, error);
    return key;
  }
};

/**
 * Ejecuta un health check del sistema de traducciones
 *
 * Muestra estadísticas sobre el estado de las traducciones:
 * - Número de claves faltantes detectadas
 * - Lista de claves sin traducir
 *
 * Solo disponible en modo desarrollo.
 *
 * @returns {void}
 *
 */
export const checkTranslationHealth = (): void => {
  if (!import.meta.env.DEV) return;

  console.group('🔍 Translation System Health Check');
  console.log(`Missing keys detected: ${missingKeys.size}`);

  if (missingKeys.size > 0) {
    console.warn('⚠️ Missing keys:', Array.from(missingKeys));
  } else {
    console.log('✅ All translations are working correctly');
  }

  console.groupEnd();
};

/**
 * Limpia el registro de claves faltantes
 *
 * Útil para resetear el tracking durante testing o debugging.
 * Solo disponible en modo desarrollo.
 *
 * @returns {void}
 *
 * @example
 * clearMissingKeys();
 * checkTranslationHealth(); // Mostrará 0 claves faltantes
 */
export const clearMissingKeys = (): void => {
  missingKeys.clear();
  if (import.meta.env.DEV) {
    console.log('🧹 Missing keys registry cleared');
  }
};

/**
 * Obtiene el número de claves faltantes detectadas
 *
 * @returns {number} Cantidad de claves sin traducción
 *
 * @example
 * const count = getMissingKeysCount();
 * console.log(`Claves faltantes: ${count}`);
 */
export const getMissingKeysCount = (): number => {
  return missingKeys.size;
};

/**
 * Obtiene la lista de claves faltantes
 *
 * @returns {string[]} Array con las claves de traducción faltantes
 *
 * @example
 * const keys = getMissingKeysList();
 * keys.forEach(key => console.log(`Falta: ${key}`));
 */
export const getMissingKeysList = (): string[] => {
  return Array.from(missingKeys);
};
