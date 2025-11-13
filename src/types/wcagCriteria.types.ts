/**
 * @fileoverview Definiciones de tipos TypeScript para Criterios WCAG
 * @module types/wcagCriteria.types
 * @description
 * Colección completa de tipos, interfaces y DTOs para gestionar criterios de las
 * Pautas de Accesibilidad para el Contenido Web (WCAG). Define la estructura de
 * datos para principios, niveles, versiones y operaciones CRUD de criterios WCAG.
 * Usado en toda la aplicación para type-safety en componentes, hooks y servicios.
 *
 * @version 2.0.0
 * @since 1.0.0
 *
 * @author Fredy Geovanny Camacho León
 * @copyright © 2025 AccessibilityApp Team
 * @license MIT - Uso educativo y académico
 *
 * @overview
 * Este archivo define la estructura de datos para los criterios WCAG basándose en
 * las especificaciones oficiales del W3C. Los cuatro principios WCAG (Perceptible,
 * Operable, Comprensible y Robusto) son la base de toda la accesibilidad web.
 *
 * @standards
 * - WCAG 2.0: https://www.w3.org/TR/WCAG20/
 * - WCAG 2.1: https://www.w3.org/TR/WCAG21/
 * - WCAG 2.2: https://www.w3.org/TR/WCAG22/
 *
 * @wcagPrinciples Los 4 principios fundamentales
 * 1. **Perceptible**: La información y los componentes de la interfaz de usuario
 *    deben presentarse de forma que los usuarios puedan percibirlos.
 *
 * 2. **Operable**: Los componentes de la interfaz de usuario y la navegación
 *    deben ser operables por todos los usuarios.
 *
 * 3. **Comprensible**: La información y el funcionamiento de la interfaz de usuario
 *    deben ser comprensibles para todos los usuarios.
 *
 * 4. **Robusto**: El contenido debe ser suficientemente robusto para funcionar
 *    con tecnologías actuales y futuras, incluyendo tecnologías de asistencia.
 *
 * @architecture Jerarquía de tipos
 * ```
 * wcagCriteria.types.ts
 * ├── WCAGPrinciple (type)
 * │   └── 'perceptible' | 'operable' | 'comprensible' | 'robusto'
 * ├── WCAGCriterion (interface)
 * │   ├── extends BaseEntity
 * │   ├── code: string
 * │   ├── principle: WCAGPrinciple
 * │   ├── guideline: string
 * │   ├── description: string
 * │   ├── level: WCAGLevel
 * │   └── version: WCAGVersion
 * ├── CreateWCAGCriterionDTO (interface)
 * │   └── Omit<WCAGCriterion, BaseEntity keys>
 * └── UpdateWCAGCriterionDTO (interface)
 *     └── Partial<Omit<WCAGCriterion, BaseEntity keys>>
 * ```
 *
 * @usage
 * **Importar tipos:**
 * ```typescript
 * import type {
 *   WCAGPrinciple,
 *   WCAGCriterion,
 *   CreateWCAGCriterionDTO,
 *   UpdateWCAGCriterionDTO
 * } from '@/types/wcagCriteria.types';
 * ```
 *
 * **Usar en componentes:**
 * ```typescript
 * function WcagList() {
 *   const [criteria, setCriteria] = useState<WCAGCriterion[]>([]);
 *   const [filter, setFilter] = useState<WCAGPrinciple | ''>('');
 *
 *   // ...componente
 * }
 * ```
 *
 * **Usar en servicios API:**
 * ```typescript
 * async function createCriterion(
 *   data: CreateWCAGCriterionDTO
 * ): Promise<WCAGCriterion> {
 *   return await api.post('/wcag-criteria', data);
 * }
 * ```
 *
 * **Usar en hooks personalizados:**
 * ```typescript
 * export function useWcagCriteria() {
 *   const [criteria, setCriteria] = useState<WCAGCriterion[]>([]);
 *   const [isLoading, setIsLoading] = useState(false);
 *
 *   useEffect(() => {
 *     fetchCriteria().then(setCriteria);
 *   }, []);
 *
 *   return { criteria, isLoading };
 * }
 * ```
 *
 * @dependencies
 * - **base.types**: BaseEntity interface (id, createdAt, updatedAt)
 * - **common.types**: WCAGLevel ('A' | 'AA' | 'AAA') y WCAGVersion ('2.0' | '2.1' | '2.2')
 *
 * @types Tipos exportados
 *
 * **WCAGPrinciple**
 * - Descripción: Union type de los 4 principios WCAG
 * - Valores: 'perceptible' | 'operable' | 'comprensible' | 'robusto'
 * - Uso: Filtros, categorización, clasificación de criterios
 *
 * **WCAGCriterion**
 * - Descripción: Interface completa de un criterio WCAG individual
 * - Hereda: BaseEntity (id, createdAt, updatedAt)
 * - Propiedades:
 *   * code: Código único del criterio (ej: "1.1.1", "2.4.7")
 *   * principle: Principio al que pertenece
 *   * guideline: Nombre corto del criterio (ej: "Text Alternatives")
 *   * description: Descripción completa del criterio
 *   * level: Nivel de conformidad (A, AA, AAA)
 *   * version: Versión WCAG (2.0, 2.1, 2.2)
 *
 * **CreateWCAGCriterionDTO**
 * - Descripción: DTO para crear un nuevo criterio WCAG
 * - Omite: id, createdAt, updatedAt (generados por el servidor)
 * - Uso: Formularios de creación, POST requests
 *
 * **UpdateWCAGCriterionDTO**
 * - Descripción: DTO para actualizar un criterio existente
 * - Todas las propiedades son opcionales (Partial)
 * - Omite: id, createdAt, updatedAt (inmutables)
 * - Uso: Formularios de edición, PATCH/PUT requests
 *
 * @examples
 *
 * **Ejemplo 1: Crear criterio**
 * ```typescript
 * const newCriterion: CreateWCAGCriterionDTO = {
 *   code: "1.1.1",
 *   principle: "perceptible",
 *   guideline: "Text Alternatives",
 *   description: "All non-text content has text alternative...",
 *   level: "A",
 *   version: "2.0"
 * };
 *
 * const created = await wcagService.create(newCriterion);
 * ```
 *
 * **Ejemplo 2: Actualizar criterio**
 * ```typescript
 * const updates: UpdateWCAGCriterionDTO = {
 *   description: "Updated description with more details...",
 *   level: "AA"
 * };
 *
 * await wcagService.update(criterionId, updates);
 * ```
 *
 * **Ejemplo 3: Filtrar por principio**
 * ```typescript
 * function filterByPrinciple(
 *   criteria: WCAGCriterion[],
 *   principle: WCAGPrinciple
 * ): WCAGCriterion[] {
 *   return criteria.filter(c => c.principle === principle);
 * }
 *
 * const operableCriteria = filterByPrinciple(allCriteria, 'operable');
 * ```
 *
 * **Ejemplo 4: Validación de tipo**
 * ```typescript
 * function isValidPrinciple(value: string): value is WCAGPrinciple {
 *   return ['perceptible', 'operable', 'comprensible', 'robusto']
 *     .includes(value);
 * }
 * ```
 *
 * @validation Reglas de validación recomendadas
 * - **code**: Requerido, patrón: /^\d+\.\d+\.\d+$/ (ej: "1.1.1")
 * - **principle**: Requerido, enum WCAGPrinciple
 * - **guideline**: Requerido, min: 3 chars, max: 200 chars
 * - **description**: Requerido, min: 10 chars, max: 2000 chars
 * - **level**: Requerido, enum WCAGLevel
 * - **version**: Requerido, enum WCAGVersion
 *
 * @i18n Internacionalización
 * Aunque este archivo NO contiene traducciones directas (es TypeScript puro),
 * los valores de `WCAGPrinciple` deben coincidir con las keys de traducción:
 *
 * - `'perceptible'` → traducciones: `wcag.principles.perceptible`
 * - `'operable'` → traducciones: `wcag.principles.operable`
 * - `'comprensible'` → traducciones: `wcag.principles.comprensible`
 * - `'robusto'` → traducciones: `wcag.principles.robusto`
 *
 * **Nota importante:** Los valores están en español porque provienen de la
 * base de datos en español. Para mostrarlos en UI, se traducen vía i18n.
 *
 * @dataModel Modelo de datos
 * ```sql
 * CREATE TABLE wcag_criteria (
 *   id UUID PRIMARY KEY,
 *   code VARCHAR(10) NOT NULL UNIQUE,
 *   principle VARCHAR(20) NOT NULL,
 *   guideline VARCHAR(200) NOT NULL,
 *   description TEXT NOT NULL,
 *   level VARCHAR(3) NOT NULL,
 *   version VARCHAR(5) NOT NULL,
 *   created_at TIMESTAMP DEFAULT NOW(),
 *   updated_at TIMESTAMP DEFAULT NOW()
 * );
 * ```
 *
 * @apiEndpoints Endpoints relacionados
 * - GET    /api/wcag-criteria          → Lista todos los criterios
 * - GET    /api/wcag-criteria/:id      → Obtiene un criterio específico
 * - POST   /api/wcag-criteria          → Crea nuevo criterio (DTO: Create)
 * - PUT    /api/wcag-criteria/:id      → Actualiza criterio (DTO: Update)
 * - DELETE /api/wcag-criteria/:id      → Elimina criterio
 * - GET    /api/wcag-criteria/filter   → Filtra por principio/nivel/versión
 *
 * @testing Ejemplos de tests
 * ```typescript
 * describe('WCAGCriterion types', () => {
 *   it('should create valid criterion', () => {
 *     const criterion: WCAGCriterion = {
 *       id: '123',
 *       code: '1.1.1',
 *       principle: 'perceptible',
 *       guideline: 'Text Alternatives',
 *       description: 'Provide text alternatives...',
 *       level: 'A',
 *       version: '2.0',
 *       createdAt: new Date(),
 *       updatedAt: new Date()
 *     };
 *
 *     expect(criterion.principle).toBe('perceptible');
 *   });
 * });
 * ```
 *
 * @performance
 * - Union types son zero-cost en runtime (solo compile-time)
 * - Interfaces no agregan overhead en producción
 * - DTOs ayudan a reducir payload en requests API
 * - Type guards eficientes con string literals
 *
 * @bestPractices
 * - Usar `type` para union types simples (WCAGPrinciple)
 * - Usar `interface` para objetos complejos (WCAGCriterion)
 * - Importar con `import type` para tree-shaking óptimo
 * - Extender BaseEntity para consistencia en entidades
 * - Usar DTOs para separar concerns de API y dominio
 * - Omit/Partial para derivar tipos relacionados
 *
 * @relatedFiles
 * - `types/base.types.ts`: BaseEntity interface
 * - `types/common.types.ts`: WCAGLevel, WCAGVersion
 * - `hooks/useWcagCriteria.ts`: Hook que usa estos tipos
 * - `components/WcagCriteriaForm.tsx`: Componente que usa estos tipos
 * - `services/wcagService.ts`: Servicio API que usa estos tipos
 *
 * @changelog
 * - v2.0.0: JSDoc extensivo agregado, tipos documentados completamente
 * - v1.0.0: Definición inicial de tipos WCAG
 *
 * @notes
 * - Tipos alineados con estándar WCAG del W3C
 * - Principios en español por diseño de base de datos
 * - DTOs siguen convención de NestJS/DTO pattern
 * - BaseEntity proporciona fields comunes (id, timestamps)
 * - Versiones soportadas: 2.0, 2.1, 2.2 (actualizar cuando salga 2.3)
 */

import type { BaseEntity } from './base.types';
import type { WCAGLevel, WCAGVersion } from './common.types';

/**
 * Principio WCAG al que pertenece un criterio
 * @typedef {string} WCAGPrinciple
 * @property {'perceivable'} perceivable - Contenido perceptible por los usuarios
 * @property {'operable'} operable - Interfaz operable por todos los usuarios
 * @property {'understandable'} understandable - Información y operación comprensibles
 * @property {'robust'} robust - Contenido robusto con tecnologías actuales y futuras
 *
 * @note Valores en inglés siguiendo estándar WCAG oficial del W3C
 * @see https://www.w3.org/WAI/WCAG21/Understanding/intro#understanding-the-four-principles-of-accessibility
 */
export type WCAGPrinciple = 'perceivable' | 'operable' | 'understandable' | 'robust';

/**
 * Campos traducibles de un criterio WCAG
 * @interface WCAGTranslatable
 * @description
 * Estructura para campos que tienen traducciones en múltiples idiomas.
 * Se usa en el JSON unificado antes de extraer el idioma específico.
 *
 * @property {string} es - Texto en español
 * @property {string} en - Texto en inglés
 *
 * @example
 * const guideline: WCAGTranslatable = {
 *   es: "Alternativas textuales",
 *   en: "Text Alternatives"
 * };
 */
export interface WCAGTranslatable {
  es: string;
  en: string;
}

/**
 * Criterio WCAG en formato RAW (bilingüe) desde JSON
 * @interface WCAGCriterionRaw
 * @description
 * Formato intermedio que contiene campos traducibles en múltiples idiomas.
 * Este formato se usa en el archivo wcag_criteria.json unificado.
 * El servicio transforma este tipo a WCAGCriterion extrayendo el idioma correcto.
 *
 * @property {number} id - ID del criterio (0 si no tiene)
 * @property {string} code - Código único del criterio (formato: "X.X.X")
 * @property {WCAGPrinciple} principle - Principio WCAG normalizado
 * @property {WCAGTranslatable} guideline - Nombre del criterio en ES/EN
 * @property {WCAGTranslatable} description - Descripción completa en ES/EN
 * @property {WCAGLevel} level - Nivel de conformidad (A, AA, AAA)
 * @property {WCAGVersion} version - Versión WCAG
 * @property {string} createdAt - Timestamp de creación
 * @property {string} updatedAt - Timestamp de actualización
 *
 * @example
 * const rawCriterion: WCAGCriterionRaw = {
 *   id: 0,
 *   code: '1.1.1',
 *   principle: 'perceivable',
 *   guideline: {
 *     es: 'Alternativas textuales',
 *     en: 'Text Alternatives'
 *   },
 *   description: {
 *     es: 'Todo contenido no textual tiene alternativa textual',
 *     en: 'All non-text content has text alternative'
 *   },
 *   level: 'A',
 *   version: '2.0',
 *   createdAt: '2025-08-05 17:02:15',
 *   updatedAt: '2025-08-05 17:02:15'
 * };
 */
export interface WCAGCriterionRaw {
  id: number;
  code: string;
  principle: WCAGPrinciple;
  guideline: WCAGTranslatable;
  description: WCAGTranslatable;
  level: WCAGLevel;
  version: WCAGVersion;
  createdAt: string;
  updatedAt: string;
}

/**
 * Criterio WCAG completo con metadatos y relaciones
 * @interface WCAGCriterion
 * @extends {BaseEntity}
 * @property {string} code - Código único del criterio (formato: "X.X.X")
 * @property {WCAGPrinciple} principle - Principio WCAG al que pertenece
 * @property {string} guideline - Nombre corto del criterio o guía
 * @property {string} description - Descripción completa del criterio
 * @property {WCAGLevel} level - Nivel de conformidad (A, AA, AAA)
 * @property {WCAGVersion} version - Versión WCAG donde se introdujo
 *
 * @note Este es el tipo final que se usa en toda la aplicación.
 * Los campos guideline y description ya están en el idioma correcto.
 *
 * @example
 * const criterion: WCAGCriterion = {
 *   id: 'uuid-123',
 *   code: '1.1.1',
 *   principle: 'perceivable',
 *   guideline: 'Text Alternatives',
 *   description: 'All non-text content that is presented to the user has a text alternative...',
 *   level: 'A',
 *   version: '2.0',
 *   createdAt: new Date('2024-01-01'),
 *   updatedAt: new Date('2024-01-01')
 * };
 */
export interface WCAGCriterion extends BaseEntity {
  code: string;
  principle: WCAGPrinciple;
  guideline: string;
  description: string;
  level: WCAGLevel;
  version: WCAGVersion;
}

/**
 * DTO para crear un nuevo criterio WCAG
 * @interface CreateWCAGCriterionDTO
 * @description
 * Omite campos de BaseEntity (id, createdAt, updatedAt) que son generados
 * automáticamente por el servidor o base de datos.
 * @example
 * const newCriterion: CreateWCAGCriterionDTO = {
 *   code: '2.4.7',
 *   principle: 'operable',
 *   guideline: 'Focus Visible',
 *   description: 'Any keyboard operable user interface has a mode of operation...',
 *   level: 'AA',
 *   version: '2.0'
 * };
 */
export interface CreateWCAGCriterionDTO extends Omit<WCAGCriterion, keyof BaseEntity> {}

/**
 * DTO para actualizar un criterio WCAG existente
 * @interface UpdateWCAGCriterionDTO
 * @description
 * Todas las propiedades son opcionales (Partial) para permitir actualizaciones
 * parciales. Omite campos de BaseEntity que son inmutables o gestionados por el servidor.
 * @example
 * const updates: UpdateWCAGCriterionDTO = {
 *   description: 'Updated and more detailed description...',
 *   level: 'AAA'
 * };
 */
export interface UpdateWCAGCriterionDTO extends Partial<Omit<WCAGCriterion, keyof BaseEntity>> {}
