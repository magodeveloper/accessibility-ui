/**
 * @fileoverview Barrel Export de Tipos TypeScript
 * @module types
 * @version 1.0.0
 * @author Equipo AccessibilityApp
 * @description
 * Archivo barrel que centraliza y re-exporta todos los tipos TypeScript del proyecto.
 * Permite importar múltiples tipos desde una única ubicación '@/types'.
 *
 * @features
 * - ✅ Centralización de exports de tipos
 * - ✅ Imports simplificados desde un único módulo
 * - ✅ Organización clara de tipos por dominio
 * - ✅ Tree-shaking optimizado por módulo
 * - ✅ IntelliSense mejorado con imports centralizados
 *
 * @structure
 * Los tipos están organizados por dominio funcional:
 * - base.types: Tipos base y entidades comunes
 * - common.types: Enums y tipos compartidos (UserRole, UserStatus, etc.)
 * - user.types: Entidades y DTOs de usuario
 * - preference.types: Configuración y preferencias de usuario
 * - auth.types: Autenticación y sesión
 * - session.types: Gestión de sesiones
 * - analysis.types: Análisis de accesibilidad
 * - result.types: Resultados de análisis
 * - report.types: Reportes y exportaciones
 * - history.types: Historial de operaciones
 * - wcagCriteria.types: Criterios WCAG
 * - errors.types: Tipos de error y excepciones
 *
 * @usage
 * Importar múltiples tipos desde un único módulo:
 * ```typescript
 * import { User, LoginRequest, UserPreferences } from '@/types';
 * ```
 *
 * En lugar de:
 * ```typescript
 * import { User } from '@/types/user.types';
 * import { LoginRequest } from '@/types/auth.types';
 * import { UserPreferences } from '@/types/preference.types';
 * ```
 *
 * @exports
 * Re-exporta todos los tipos de los siguientes módulos:
 * - base.types: BaseEntity, Timestamps, etc.
 * - common.types: UserRole, UserStatus, WcagVersion, WcagLevel, etc.
 * - user.types: User, CreateUserDTO, LoginRequest, LoginResponse, etc.
 * - preference.types: UserPreferences, UpdatePreferenceRequest, etc.
 * - auth.types: LoginResponse, SessionData, AuthState
 * - session.types: Session, SessionMetrics, etc.
 * - analysis.types: AnalysisRequest, AnalysisResult, etc.
 * - result.types: Result, TestResult, etc.
 * - report.types: Report, ReportConfig, etc.
 * - history.types: HistoryEntry, HistoryFilter, etc.
 * - wcagCriteria.types: WCAGCriterion, WCAGLevel, etc.
 * - errors.types: ApiError, ErrorResponse, etc.
 *
 * @benefits
 * - 🎯 Single source of truth para imports de tipos
 * - 📦 Tree-shaking automático (solo se importa lo usado)
 * - 🔍 Mejor IntelliSense en VS Code
 * - 🧹 Imports más limpios y organizados
 * - 🚀 Refactoring simplificado (un solo lugar para actualizar)
 *
 * @see {@link @/types/user.types} - Tipos de usuario
 * @see {@link @/types/auth.types} - Tipos de autenticación
 * @see {@link @/types/preference.types} - Tipos de preferencias
 * @see {@link @/types/common.types} - Tipos comunes y enums
 */

// ===============================
// RE-EXPORTS DE MÓDULOS DE TIPOS
// ===============================

/** Tipos base y entidades comunes */
export * from './base.types';

/** Enums y tipos compartidos (UserRole, UserStatus, etc.) */
export * from './common.types';

/** Entidades y DTOs de usuario */
export * from './user.types';

/** Configuración y preferencias de usuario */
export * from './preference.types';

/** Gestión de sesiones de usuario */
export * from './session.types';

/** Análisis de accesibilidad */
export * from './analysis.types';

/** Resultados de análisis */
export * from './result.types';

/** Reportes y exportaciones */
export * from './report.types';

/** Historial de operaciones */
export * from './history.types';

/** Criterios WCAG y estándares de accesibilidad */
export * from './wcagCriteria.types';

/** Tipos de error y excepciones */
export * from './errors.types';
