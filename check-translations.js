/**
 * @fileoverview Script de verificación de traducciones WCAG
 * @description Valida la integridad, consistencia y calidad de las traducciones
 *              de los criterios WCAG 2.2 en español e inglés.
 * @author Equipo de Accesibilidad
 * @version 1.0.0
 * @license MIT
 */

import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ============================================================================
// CONSTANTES
// ============================================================================

/** Mapeo de principios español-inglés */
const PRINCIPLE_MAP = {
    Perceptible: 'Perceivable',
    Operable: 'Operable',
    Comprensible: 'Understandable',
    Robusto: 'Robust',
};

/** Niveles WCAG válidos */
const VALID_LEVELS = ['A', 'AA', 'AAA'];

/** Versiones WCAG válidas */
const VALID_VERSIONS = ['2.0', '2.1', '2.2'];

// ============================================================================
// FUNCIONES AUXILIARES
// ============================================================================

/**
 * Carga un archivo JSON de forma segura
 * @param {string} filePath - Ruta relativa al archivo
 * @returns {Array<Object>} Datos del JSON
 */
function loadJSON(filePath) {
    try {
        const absolutePath = resolve(process.cwd(), filePath);
        return JSON.parse(readFileSync(absolutePath, 'utf8'));
    } catch (error) {
        console.error(`❌ Error al cargar ${filePath}:`, error.message);
        process.exit(1);
    }
}

/**
 * Verifica si una descripción es válida
 * @param {string} description - Descripción a validar
 * @returns {boolean} True si es válida
 */
function isValidDescription(description) {
    return description && typeof description === 'string' && description.trim() !== '';
}

/**
 * Imprime resultados de verificación
 * @param {string} title - Título de la sección
 * @param {number} errors - Número de errores encontrados
 * @param {string} successMsg - Mensaje de éxito
 */
function printResult(title, errors, successMsg) {
    if (errors === 0) {
        console.log(`✅ ${successMsg}\n`);
    } else {
        console.log(`❌ ${errors} errores encontrados\n`);
    }
}

// ============================================================================
// VALIDACIONES
// ============================================================================

/**
 * Verifica que los códigos estén sincronizados entre idiomas
 * @param {Array<Object>} criteriosES - Criterios en español
 * @param {Array<Object>} criteriosEN - Criterios en inglés
 * @returns {number} Número de errores
 */
function verificarSincronizacion(criteriosES, criteriosEN) {
    console.log('1. VERIFICANDO SINCRONIZACIÓN DE CÓDIGOS...');
    let errors = 0;

    for (const [i, criterioES] of criteriosES.entries()) {
        const criterioEN = criteriosEN[i];
        const esCode = criterioES.code;
        const enCode = criterioEN?.code;

        if (esCode !== enCode) {
            console.log(`❌ Índice ${i}: ES="${esCode}", EN="${enCode}"`);
            errors++;
        }
    }

    printResult('Sincronización', errors, 'Todos los códigos están sincronizados');
    return errors;
}

/**
 * Verifica que los principios estén correctamente traducidos
 * @param {Array<Object>} criteriosES - Criterios en español
 * @param {Array<Object>} criteriosEN - Criterios en inglés
 * @returns {number} Número de errores
 */
function verificarPrincipios(criteriosES, criteriosEN) {
    console.log('2. VERIFICANDO PRINCIPIOS...');
    let errors = 0;

    for (const [i, criterioES] of criteriosES.entries()) {
        const criterioEN = criteriosEN[i];
        const expectedEN = PRINCIPLE_MAP[criterioES.principle];

        if (!expectedEN) {
            console.log(`❌ ${criterioES.code}: Principio desconocido en ES: "${criterioES.principle}"`);
            errors++;
            continue;
        }

        if (criterioEN.principle !== expectedEN) {
            console.log(
                `❌ ${criterioES.code}: ES="${criterioES.principle}" → EN esperado="${expectedEN}", actual="${criterioEN.principle}"`
            );
            errors++;
        }
    }

    printResult('Principios', errors, 'Todos los principios están correctamente traducidos');
    return errors;
}

/**
 * Verifica que los niveles sean válidos
 * @param {Array<Object>} criteriosES - Criterios en español
 * @param {Array<Object>} criteriosEN - Criterios en inglés
 * @returns {number} Número de errores
 */
function verificarNiveles(criteriosES, criteriosEN) {
    console.log('3. VERIFICANDO NIVELES...');
    let errors = 0;

    for (const [i, criterioES] of criteriosES.entries()) {
        const criterioEN = criteriosEN[i];

        if (!VALID_LEVELS.includes(criterioES.level)) {
            console.log(`❌ ${criterioES.code} (ES): Nivel inválido "${criterioES.level}"`);
            errors++;
        }

        if (!VALID_LEVELS.includes(criterioEN.level)) {
            console.log(`❌ ${criterioEN.code} (EN): Nivel inválido "${criterioEN.level}"`);
            errors++;
        }

        if (criterioES.level !== criterioEN.level) {
            console.log(
                `❌ ${criterioES.code}: Niveles no coinciden ES="${criterioES.level}", EN="${criterioEN.level}"`
            );
            errors++;
        }
    }

    printResult('Niveles', errors, 'Todos los niveles son válidos y consistentes');
    return errors;
}

/**
 * Verifica que todas las descripciones estén presentes
 * @param {Array<Object>} criteriosES - Criterios en español
 * @param {Array<Object>} criteriosEN - Criterios en inglés
 * @returns {number} Número de errores
 */
function verificarDescripciones(criteriosES, criteriosEN) {
    console.log('4. VERIFICANDO DESCRIPCIONES...');
    let errors = 0;

    for (const [i, criterioES] of criteriosES.entries()) {
        const criterioEN = criteriosEN[i];

        if (!isValidDescription(criterioES.description)) {
            console.log(`❌ ${criterioES.code} (ES): Descripción faltante o vacía`);
            errors++;
        }

        if (!isValidDescription(criterioEN.description)) {
            console.log(`❌ ${criterioEN.code} (EN): Descripción faltante o vacía`);
            errors++;
        }
    }

    printResult('Descripciones', errors, 'Todas las descripciones están presentes');
    return errors;
}

/**
 * Genera y muestra estadísticas de los criterios
 * @param {Array<Object>} criterios - Criterios a analizar
 */
function generarEstadisticas(criterios) {
    console.log('5. ESTADÍSTICAS...');

    // Estadísticas por nivel
    const porNivel = VALID_LEVELS.reduce((acc, level) => {
        acc[level] = criterios.filter((c) => c.level === level).length;
        return acc;
    }, {});

    console.log('Por nivel:');
    for (const [level, count] of Object.entries(porNivel)) {
        console.log(`  - Nivel ${level}: ${count}`);
    }

    // Estadísticas por versión
    const porVersion = VALID_VERSIONS.reduce((acc, version) => {
        acc[version] = criterios.filter((c) => c.version === version).length;
        return acc;
    }, {});

    console.log('\nPor versión WCAG:');
    for (const [version, count] of Object.entries(porVersion)) {
        console.log(`  - WCAG ${version}: ${count}`);
    }

    // Estadísticas por principio
    const porPrincipio = {};
    for (const criterio of criterios) {
        porPrincipio[criterio.principle] = (porPrincipio[criterio.principle] || 0) + 1;
    }

    console.log('\nPor principio:');
    for (const [principle, count] of Object.entries(porPrincipio)) {
        console.log(`  - ${principle}: ${count}`);
    }

    console.log('');
}

// ============================================================================
// FUNCIÓN PRINCIPAL
// ============================================================================

/**
 * Ejecuta todas las validaciones
 */
function main() {
    console.log('=== REVISIÓN DE TRADUCCIONES WCAG ===\n');

    // Cargar datos
    const criteriosES = loadJSON('./public/data/wcag_criteria_es.json');
    const criteriosEN = loadJSON('./public/data/wcag_criteria_en.json');

    // Validar longitudes
    if (criteriosES.length !== criteriosEN.length) {
        console.log(
            `⚠️ ADVERTENCIA: Diferente número de criterios (ES: ${criteriosES.length}, EN: ${criteriosEN.length})\n`
        );
    }

    // Ejecutar validaciones
    const errorsSinc = verificarSincronizacion(criteriosES, criteriosEN);
    const errorsPrinc = verificarPrincipios(criteriosES, criteriosEN);
    const errorsNivel = verificarNiveles(criteriosES, criteriosEN);
    const errorsDesc = verificarDescripciones(criteriosES, criteriosEN);

    // Generar estadísticas
    generarEstadisticas(criteriosES);

    // Resumen final
    console.log('=== RESUMEN ===');
    console.log(`Total Español: ${criteriosES.length} criterios`);
    console.log(`Total Inglés: ${criteriosEN.length} criterios`);

    const totalErrors = errorsSinc + errorsPrinc + errorsNivel + errorsDesc;

    if (totalErrors === 0) {
        console.log('\n✅ ¡TODOS LOS CRITERIOS ESTÁN CORRECTOS! 🎉');
        process.exit(0);
    } else {
        console.log(`\n⚠️ Se encontraron ${totalErrors} problemas que requieren corrección`);
        process.exit(1);
    }
}

// Ejecutar script
main();
