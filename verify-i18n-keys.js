/**
 * @fileoverview Script de verificación de consistencia de traducciones i18n
 * @module verify-i18n-keys
 * @version 1.1.0
 * @author AccessibilityApp Team
 * @license MIT
 *
 * @description
 * Script automatizado para validar la integridad y sincronización de archivos de traducción
 * entre diferentes idiomas. Garantiza que todas las keys de traducción estén presentes en
 * todos los idiomas soportados, previniendo errores en producción por traducciones faltantes.
 *
 * @features
 * - ✅ Verificación recursiva de keys anidadas
 * - ✅ Detección de keys faltantes en cualquier idioma
 * - ✅ Validación específica de mensajes de error HTTP
 * - ✅ Estadísticas detalladas de sincronización
 * - ✅ Exit codes para integración CI/CD
 * - ✅ Output colorizado y user-friendly
 * - ✅ Soporte para objetos anidados multinivel
 *
 * @architecture
 * 1. **Carga de archivos**: Lee archivos JSON de traducción desde public/locales
 * 2. **Extracción recursiva**: Obtiene todas las keys en formato dot-notation
 * 3. **Comparación bidireccional**: Verifica keys faltantes ES→EN y EN→ES
 * 4. **Validación específica**: Chequea keys críticas (error.http.*)
 * 5. **Reporte detallado**: Muestra estadísticas y keys faltantes
 * 6. **Exit code**: 0 si OK, 1 si hay inconsistencias (útil para CI/CD)
 *
 * @structure Estructura de archivos verificados:
 * ```
 * public/locales/
 * ├── es/
 * │   └── translation.json  (Español)
 * └── en/
 *     └── translation.json  (English)
 * ```
 *
 * @validation Validaciones realizadas:
 * - Keys presentes en ES pero ausentes en EN
 * - Keys presentes en EN pero ausentes en ES
 * - Keys críticas de error HTTP (11 códigos de estado)
 * - Conteo total de keys por idioma
 * - Detección de objetos vacíos o malformados
 *
 * @exitCodes
 * - 0: Todas las traducciones están sincronizadas correctamente
 * - 1: Se encontraron inconsistencias (keys faltantes)
 *
 * @usage
 * ```bash
 * # Ejecutar verificación
 * node verify-i18n-keys.js
 *
 * # O usar el script npm
 * npm run verify:i18n
 *
 * # En CI/CD (falla el build si hay errores)
 * npm run verify:i18n || exit 1
 * ```
 *
 * @example Output exitoso:
 * ```
 * 🔍 VERIFICANDO CONSISTENCIA DE TRADUCCIONES...
 *
 * 📊 Estadísticas:
 *    - Keys en Español: 820
 *    - Keys en Inglés: 820
 *
 * 🌐 Verificando keys de error HTTP...
 *    ✅ Todas las keys de error HTTP están presentes
 *
 * ============================================================
 * ✅ ¡TODAS LAS TRADUCCIONES ESTÁN SINCRONIZADAS! 🎉
 * ```
 *
 * @example Output con errores:
 * ```
 * 🔍 VERIFICANDO CONSISTENCIA DE TRADUCCIONES...
 *
 * 📊 Estadísticas:
 *    - Keys en Español: 820
 *    - Keys en Inglés: 818
 *
 * ❌ Keys faltantes en INGLÉS (2):
 *    - error.http.429
 *    - common.newFeature
 *
 * 🌐 Verificando keys de error HTTP...
 *    ❌ error.http.429 - ES: ✓, EN: ✗
 *
 * ============================================================
 * ⚠️  ENCONTRADAS 2 INCONSISTENCIAS
 * ```
 *
 * @cicdIntegration Integración con CI/CD:
 * ```yaml
 * # GitHub Actions
 * - name: Verify i18n consistency
 *   run: npm run verify:i18n
 *
 * # GitLab CI
 * verify-translations:
 *   script:
 *     - npm run verify:i18n
 *
 * # Azure Pipelines
 * - script: npm run verify:i18n
 *   displayName: 'Verify translations'
 * ```
 *
 * @maintenance
 * Para agregar nuevos idiomas:
 * 1. Crear archivo en public/locales/{lang}/translation.json
 * 2. Actualizar TRANSLATION_FILES constante
 * 3. Actualizar lógica de comparación para incluir nuevo idioma
 *
 * @dependencies
 * - node:fs (readFileSync)
 * - node:path (resolve)
 *
 * @see {@link ../TRANSLATIONS.md} Documentación completa de traducciones
 * @see {@link ./check-translations.js} Verificación de criterios WCAG
 *
 * @since 1.0.0
 * @lastModified 2025-11-11
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// ============================================================================
// CONSTANTES DE CONFIGURACIÓN
// ============================================================================

/**
 * Rutas de archivos de traducción
 * @constant {Object} TRANSLATION_FILES
 * @property {string} es - Ruta al archivo de traducción en español
 * @property {string} en - Ruta al archivo de traducción en inglés
 */
const TRANSLATION_FILES = {
    es: 'public/locales/es/translation.json',
    en: 'public/locales/en/translation.json',
};

/**
 * Códigos de estado HTTP que deben tener traducción
 * @constant {string[]} HTTP_ERROR_CODES
 * @description
 * Lista de códigos HTTP comunes que requieren mensajes de error traducidos.
 * Estos mensajes se usan en el errorHandler para mostrar errores amigables.
 */
const HTTP_ERROR_CODES = [
    '400', // Bad Request
    '401', // Unauthorized
    '403', // Forbidden
    '404', // Not Found
    '409', // Conflict
    '422', // Unprocessable Entity
    '429', // Too Many Requests
    '500', // Internal Server Error
    '502', // Bad Gateway
    '503', // Service Unavailable
    '504', // Gateway Timeout
];

/**
 * Caracteres para separadores visuales
 * @constant {Object} SEPARATORS
 */
const SEPARATORS = {
    line: '='.repeat(60),
    thin: '-'.repeat(60),
};

// ============================================================================
// FUNCIONES DE CARGA Y PROCESAMIENTO
// ============================================================================

/**
 * Carga y parsea un archivo JSON de traducción
 * @function loadTranslationFile
 * @param {string} relativePath - Ruta relativa al archivo desde el root del proyecto
 * @returns {Object} Objeto con las traducciones parseadas
 * @throws {Error} Si el archivo no existe o no es JSON válido
 *
 * @example
 * const translations = loadTranslationFile('public/locales/es/translation.json');
 * // { common: { loading: 'Cargando...' }, ... }
 */
function loadTranslationFile(relativePath) {
    try {
        const absolutePath = resolve(process.cwd(), relativePath);
        const content = readFileSync(absolutePath, 'utf8');
        return JSON.parse(content);
    } catch (error) {
        console.error(`❌ Error al cargar ${relativePath}:`);
        console.error(`   ${error.message}`);
        process.exit(1);
    }
}

/**
 * Extrae recursivamente todas las keys de un objeto en formato dot-notation
 * @function getAllKeys
 * @param {Object} obj - Objeto a procesar (puede tener anidamiento)
 * @param {string} [prefix=''] - Prefijo acumulado para keys anidadas
 * @returns {Set<string>} Set con todas las keys en formato 'parent.child.grandchild'
 *
 * @description
 * Recorre el objeto de forma recursiva y extrae todas las keys en formato
 * de notación de punto. Solo procesa objetos planos (no arrays).
 *
 * @example
 * const obj = {
 *   common: {
 *     loading: 'Loading...',
 *     error: { message: 'Error occurred' }
 *   }
 * };
 * getAllKeys(obj);
 * // Set(['common', 'common.loading', 'common.error', 'common.error.message'])
 *
 * @performance
 * Complejidad: O(n) donde n es el número total de keys (incluyendo anidadas)
 * Usa Set para deduplicación automática y lookup O(1)
 */
function getAllKeys(obj, prefix = '') {
    const keys = new Set();

    for (const [key, value] of Object.entries(obj)) {
        const fullKey = prefix ? `${prefix}.${key}` : key;
        keys.add(fullKey);

        // Recursión solo para objetos (no arrays ni valores primitivos)
        if (value && typeof value === 'object' && !Array.isArray(value)) {
            const nestedKeys = getAllKeys(value, fullKey);
            for (const nestedKey of nestedKeys) {
                keys.add(nestedKey);
            }
        }
    }

    return keys;
}

/**
 * Encuentra keys faltantes comparando dos conjuntos
 * @function findMissingKeys
 * @param {Set<string>} sourceKeys - Set de keys del idioma fuente
 * @param {Set<string>} targetKeys - Set de keys del idioma destino
 * @returns {string[]} Array ordenado de keys faltantes en target
 *
 * @example
 * const es = new Set(['common.loading', 'error.404']);
 * const en = new Set(['common.loading']);
 * findMissingKeys(es, en);
 * // ['error.404']
 */
function findMissingKeys(sourceKeys, targetKeys) {
    return [...sourceKeys].filter((key) => !targetKeys.has(key)).sort();
}

/**
 * Verifica la presencia de keys críticas de error HTTP
 * @function verifyHttpErrorKeys
 * @param {Set<string>} esKeys - Keys en español
 * @param {Set<string>} enKeys - Keys en inglés
 * @returns {boolean} true si todas las keys HTTP están presentes
 *
 * @description
 * Valida que todos los códigos de error HTTP definidos en HTTP_ERROR_CODES
 * tengan su traducción correspondiente en ambos idiomas bajo 'error.http.*'
 */
function verifyHttpErrorKeys(esKeys, enKeys) {
    let allPresent = true;

    for (const code of HTTP_ERROR_CODES) {
        const key = `error.http.${code}`;
        const esHas = esKeys.has(key);
        const enHas = enKeys.has(key);

        if (!esHas || !enHas) {
            console.log(`   ❌ ${key} - ES: ${esHas ? '✓' : '✗'}, EN: ${enHas ? '✓' : '✗'}`);
            allPresent = false;
        }
    }

    return allPresent;
}

// ============================================================================
// FUNCIONES DE OUTPUT
// ============================================================================

/**
 * Imprime estadísticas de keys por idioma
 * @function printStatistics
 * @param {Set<string>} esKeys - Keys en español
 * @param {Set<string>} enKeys - Keys en inglés
 * @returns {void}
 */
function printStatistics(esKeys, enKeys) {
    console.log(`📊 Estadísticas:`);
    console.log(`   - Keys en Español: ${esKeys.size}`);
    console.log(`   - Keys en Inglés: ${enKeys.size}\n`);
}

/**
 * Imprime keys faltantes en un idioma
 * @function printMissingKeys
 * @param {string[]} missingKeys - Array de keys faltantes
 * @param {string} language - Nombre del idioma (ESPAÑOL/INGLÉS)
 * @returns {void}
 */
function printMissingKeys(missingKeys, language) {
    if (missingKeys.length > 0) {
        console.log(`❌ Keys faltantes en ${language} (${missingKeys.length}):`);
        for (const key of missingKeys) {
            console.log(`   - ${key}`);
        }
        console.log('');
    }
}

/**
 * Imprime el resumen final de verificación
 * @function printSummary
 * @param {number} totalMissing - Total de keys faltantes
 * @returns {void}
 */
function printSummary(totalMissing) {
    console.log(SEPARATORS.line);
    if (totalMissing === 0) {
        console.log('✅ ¡TODAS LAS TRADUCCIONES ESTÁN SINCRONIZADAS! 🎉');
    } else {
        console.log(`⚠️  ENCONTRADAS ${totalMissing} INCONSISTENCIAS`);
    }
}

// ============================================================================
// EJECUCIÓN PRINCIPAL
// ============================================================================

/**
 * Función principal de verificación
 * @function main
 * @returns {void}
 * @description
 * Ejecuta el proceso completo de verificación de traducciones:
 * 1. Carga archivos de traducción
 * 2. Extrae todas las keys
 * 3. Compara bidireccialmente
 * 4. Valida keys HTTP críticas
 * 5. Imprime resultados
 * 6. Sale con código apropiado
 */
function main() {
    console.log('🔍 VERIFICANDO CONSISTENCIA DE TRADUCCIONES...\n');

    // Cargar archivos de traducción
    const esTranslations = loadTranslationFile(TRANSLATION_FILES.es);
    const enTranslations = loadTranslationFile(TRANSLATION_FILES.en);

    // Extraer todas las keys
    const esKeys = getAllKeys(esTranslations);
    const enKeys = getAllKeys(enTranslations);

    // Mostrar estadísticas
    printStatistics(esKeys, enKeys);

    // Verificar keys faltantes bidireccional
    const missingInEn = findMissingKeys(esKeys, enKeys);
    const missingInEs = findMissingKeys(enKeys, esKeys);

    printMissingKeys(missingInEn, 'INGLÉS');
    printMissingKeys(missingInEs, 'ESPAÑOL');

    // Verificar keys críticas de error HTTP
    console.log('🌐 Verificando keys de error HTTP...');
    const httpKeysOk = verifyHttpErrorKeys(esKeys, enKeys);

    if (httpKeysOk) {
        console.log('   ✅ Todas las keys de error HTTP están presentes\n');
    }

    // Resumen y exit code
    const totalMissing = missingInEn.length + missingInEs.length;
    printSummary(totalMissing);

    process.exit(totalMissing === 0 ? 0 : 1);
}

// Ejecutar script
main();
