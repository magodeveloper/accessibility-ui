/**
 * Helper para validar que todas las claves de traducción existan
 * Solo se ejecuta en desarrollo para no afectar el rendimiento en producción
 */

// Conjunto para trackear claves faltantes y evitar logs duplicados
const missingKeys = new Set<string>();

/**
 * Wrapper seguro para la función de traducción que loggea claves faltantes
 */
export const safeT = (
  t: (key: string, options?: object) => string,
  key: string,
  options?: object,
): string => {
  if (!import.meta.env.DEV) {
    return t(key, options);
  }

  try {
    const translation = t(key, options);

    // En desarrollo, detectar si se devuelve la clave sin traducir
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
 * Función para verificar la salud del sistema de traducciones
 */
export const checkTranslationHealth = (): void => {
  if (!import.meta.env.DEV) return;

  console.group('Translation System Health Check');
  console.log(`Missing keys detected: ${missingKeys.size}`);

  if (missingKeys.size > 0) {
    console.warn('Missing keys:', Array.from(missingKeys));
  } else {
    console.log('All translations are working correctly');
  }

  console.groupEnd();
};

/**
 * Limpiar el registro de claves faltantes
 */
export const clearMissingKeys = (): void => {
  missingKeys.clear();
};
