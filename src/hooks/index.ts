/**
 * @fileoverview Punto de entrada centralizado para todos los custom hooks de la aplicación
 * @author AccessibilityApp Team
 * @version 1.0.0
 * @description
 * Archivo barrel que exporta todos los custom hooks personalizados de la aplicación.
 * Facilita la importación de hooks desde una única ubicación.
 *
 * @module hooks
 *
 * @exports useUsers - Hook para gestión de usuarios
 * @exports usePreferences - Hook para gestión de preferencias de usuario
 * @exports useAnalysis - Hook para análisis de accesibilidad
 * @exports useResults - Hook para resultados de análisis
 * @exports useReports - Hook para reportes y estadísticas
 * @exports useHistory - Hook para historial de análisis
 * @exports useWcagCriteria - Hook para criterios WCAG
 */

export * from './useUsers';
export * from './usePreferences';
export * from './useAnalysis';
export * from './useResults';
export * from './useReports';
export * from './useHistory';
export * from './useWcagCriteria';
