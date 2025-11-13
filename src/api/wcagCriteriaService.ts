/**
 * @file wcagCriteriaService.ts
 * @description Servicio para gestionar las operaciones relacionadas con los criterios WCAG.
 * Proporciona funcionalidades para obtener y manipular criterios de accesibilidad WCAG
 * con soporte de internacionalización mediante archivos JSON locales.
 *
 * @module api/wcagCriteriaService
 * @requires sonner - Para mostrar notificaciones toast
 * @requires @/i18n/config - Configuración de internacionalización
 * @requires @/types/wcagCriteria.types - Tipos específicos de criterios WCAG
 *
 * @dataSources
 * - public/data/wcag_criteria_en.json - Criterios WCAG en inglés
 * - public/data/wcag_criteria_es.json - Criterios WCAG en español
 *
 * @author Accessibility Team
 * @created 2024
 * @modified 09/11/2025
 * @version 2.0.0
 *
 * @changelog
 * - v2.0.0: Migrado de API a archivos JSON locales con carga dinámica
 * - v1.0.0: Implementación inicial con API REST
 *
 * @example
 * // Obtener todos los criterios WCAG en el idioma actual
 * const criteria = await wcagCriteriaService.getAll();
 *
 * @example
 * // Los criterios se cargan automáticamente según el idioma de la UI
 * // Si la UI está en español, carga wcag_criteria_es.json
 * // Si la UI está en inglés, carga wcag_criteria_en.json
 */

import { toast } from 'sonner';

import i18n from '@/i18n/config';
import type { WCAGCriterion, WCAGCriterionRaw } from '@/types/wcagCriteria.types';

/**
 * Servicio para gestionar operaciones relacionadas con criterios WCAG
 * @namespace wcagCriteriaService
 */
export const wcagCriteriaService = {
  /**
   * Obtiene todos los criterios WCAG desde archivo JSON unificado
   * Los criterios se cargan y se extraen las traducciones según el idioma actual
   *
   * @async
   * @function getAll
   * @returns {Promise<WCAGCriterion[]>} Array de criterios WCAG o array vacío en caso de error
   * @throws {Error} Muestra un toast de error si falla la carga del archivo
   *
   * @implementation
   * - Detecta el idioma actual de la UI (es o en, por defecto en)
   * - Carga el archivo JSON unificado: /data/wcag_criteria.json
   * - Extrae los campos traducibles (guideline, description) según idioma
   * - Transforma WCAGCriterionRaw → WCAGCriterion
   * - Convierte timestamps string → Date objects
   *
   * @example
   * try {
   *   const criteria = await wcagCriteriaService.getAll();
   *   console.log(`Se cargaron ${criteria.length} criterios WCAG`);
   * } catch (error) {
   *   // El error ya se maneja internamente con toast
   * }
   */
  getAll: async (): Promise<WCAGCriterion[]> => {
    try {
      // Determinar el idioma actual (español o inglés)
      const lang = ['en', 'es'].includes(i18n.language) ? i18n.language : 'en';

      // Cargar el archivo JSON unificado desde la carpeta public
      const jsonPath = `/data/wcag_criteria.json`;
      const response = await fetch(jsonPath);

      // Verificar si la respuesta es exitosa
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      // Parsear el JSON como WCAGCriterionRaw[]
      const rawData: WCAGCriterionRaw[] = await response.json();

      // Transformar a WCAGCriterion extrayendo el idioma correcto
      const transformedData: WCAGCriterion[] = rawData.map(raw => ({
        id: raw.id,
        code: raw.code,
        principle: raw.principle,
        guideline: raw.guideline[lang as 'es' | 'en'], // Extraer idioma
        description: raw.description[lang as 'es' | 'en'], // Extraer idioma
        level: raw.level,
        version: raw.version,
        createdAt: raw.createdAt, // Ya es string
        updatedAt: raw.updatedAt, // Ya es string
      }));

      return transformedData ?? [];
    } catch {
      toast.error(i18n.t('wcagCriteriaService.errors.fetchAll'));

      // Retornar array vacío en caso de error
      return [];
    }
  },
};
