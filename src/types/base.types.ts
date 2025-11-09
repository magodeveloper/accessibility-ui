/**
 * @fileoverview Tipos Base y Entidades Fundamentales
 * @module types/base.types
 * @version 1.0.0
 * @author Equipo AccessibilityApp
 * @description
 * Definiciones TypeScript para entidades base y estructuras fundamentales
 * compartidas por todos los módulos del proyecto. Tipos alineados con el backend .NET.
 *
 * @features
 * - ✅ BaseEntity con id, createdAt, updatedAt (camelCase)
 * - ✅ TimestampedEntity para entidades con timestamps automáticos
 * - ✅ CreateEntityDTO base para operaciones de creación
 * - ✅ UpdateEntityDTO base para operaciones de actualización
 * - ✅ BaseResponse para respuestas genéricas de API
 * - ✅ Alineación exacta con backend .NET (camelCase)
 *
 * @backendAlignment
 * Los campos están en camelCase para coincidir con el backend .NET:
 * - id: number (PascalCase en C#, camelCase en JSON)
 * - createdAt: DateTime serializado como ISO string
 * - updatedAt: DateTime serializado como ISO string
 *
 * @inheritance
 * La mayoría de entidades del proyecto extienden BaseEntity:
 * - User extends BaseEntity
 * - Preference extends BaseEntity
 * - Session extends BaseEntity
 * - Analysis extends BaseEntity
 * - Report extends BaseEntity
 * etc.
 *
 * @dtos
 * Los DTOs base definen patrones comunes:
 * - CreateEntityDTO: No incluye id, createdAt, updatedAt (generados por backend)
 * - UpdateEntityDTO: Campos parciales, puede incluir updatedAt
 *
 * @exports
 * - BaseEntity: Interface base con id y timestamps
 * - TimestampedEntity: Alias de BaseEntity para entidades con timestamps
 * - CreateEntityDTO: Base para DTOs de creación
 * - UpdateEntityDTO: Base para DTOs de actualización
 * - BaseResponse<T>: Respuesta genérica de API con data tipada
 *
 * @see {@link @/types/user.types} - User extiende BaseEntity
 * @see {@link @/types/preference.types} - Preference extiende BaseEntity
 * @see {@link @/types/session.types} - Session extiende BaseEntity
 * @see {@link @/types/common.types} - ApiResponse usa BaseResponse
 */

// ===============================
// ENTIDADES BASE
// ===============================

/**
 * Interface base para todas las entidades del sistema
 * Proporciona campos comunes de identificación y timestamps
 *
 * @interface BaseEntity
 * @property {number} id - Identificador único de la entidad
 * @property {string} createdAt - Fecha de creación (ISO string en camelCase)
 * @property {string} updatedAt - Fecha de última actualización (ISO string en camelCase)
 *
 */
export interface BaseEntity {
  id: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Tipo para entidades que tienen timestamps automáticos
 * Alias de BaseEntity para mayor claridad semántica
 *
 * @interface TimestampedEntity
 * @extends {BaseEntity}
 */
export interface TimestampedEntity extends BaseEntity {
  // Heredamos las propiedades base sin agregar nada adicional
}

// ===============================
// DTOs BASE
// ===============================

/**
 * DTO base para operaciones de creación
 * Los DTOs de creación NO incluyen id, createdAt, updatedAt
 * (estos campos son generados automáticamente por el backend)
 *
 * @interface CreateEntityDTO
 *
 */
export interface CreateEntityDTO {
  // Los DTOs de creación se definen específicamente en cada tipo
  // Esta interface sirve como marcador de tipo base
}

/**
 * DTO base para operaciones de actualización
 * Los campos son opcionales (Partial) excepto el id
 * updated_at puede incluirse para validación optimista
 *
 * @interface UpdateEntityDTO
 * @property {string} [updated_at] - Timestamp de última actualización conocida
 */
export interface UpdateEntityDTO {
  // Los DTOs de actualización son parciales y no incluyen created_at
  updated_at?: string;
}

// ===============================
// RESPUESTAS DE API
// ===============================

/**
 * Interface base para respuestas genéricas de la API
 * Wrappea los datos en una estructura consistente
 *
 * @interface BaseResponse
 * @template T - Tipo de los datos contenidos en la respuesta
 * @property {boolean} success - Indica si la operación fue exitosa
 * @property {string} [message] - Mensaje opcional (éxito o error)
 * @property {T} data - Datos de la respuesta (tipados)
 *
 */
export interface BaseResponse<T = unknown> {
  success: boolean;
  message?: string;
  data: T;
}
