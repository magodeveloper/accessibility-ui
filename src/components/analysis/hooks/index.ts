/**
 * @fileoverview Analysis Hooks - Barrel Export para Custom Hooks de Exportación
 * @version 2.1.0
 * @description
 * Este archivo actúa como punto de entrada centralizado para todos los custom hooks
 * relacionados con la funcionalidad de exportación de análisis de accesibilidad.
 * Facilita importaciones limpias y evita imports directos de archivos individuales.
 *
 * ## Hooks Disponibles
 *
 * ### useExportProgress
 * Hook para simular progreso visual en exportaciones pesadas (PDF, Excel).
 * Actualiza un toast de Sonner con porcentaje incremental para dar feedback
 * durante operaciones que no tienen progreso real reportable.
 *
 * **Funcionalidad Principal:**
 * - Simulación de progreso en 10 pasos (0% → 100%)
 * - Actualización de toast.loading con porcentaje
 * - Timing configurable según duración estimada
 * - Compatible con Promise.all para ejecución paralela
 *
 * **Uso Típico:**
 * ```typescript
 * import { useExportProgress } from '@/components/analysis/hooks';
 *
 * const { simulateProgress } = useExportProgress();
 * const toastId = toast.loading('Generando PDF...');
 *
 * await Promise.all([
 *   simulateProgress(toastId, 'PDF', 2000),
 *   exportToPDF(data, filename)
 * ]);
 *
 * toast.success('PDF generado', { id: toastId });
 * ```
 *
 * ### useExportHistory
 * Hook para gestionar historial persistente de exportaciones usando localStorage.
 * Almacena los últimos 10 registros de exportaciones con información sobre formato,
 * filename, cantidad de filas, timestamp y estado (success/error).
 *
 * **Funcionalidad Principal:**
 * - Persistencia en localStorage con clave única
 * - Límite automático de 10 items (LIFO - stack)
 * - Serialización/deserialización de fechas
 * - Operaciones CRUD (create, read, delete all)
 *
 * **Uso Típico:**
 * ```typescript
 * import { useExportHistory } from '@/components/analysis/hooks';
 *
 * const { history, addToHistory, clearHistory } = useExportHistory();
 *
 * // Agregar después de exportar
 * addToHistory({
 *   format: 'Excel',
 *   filename: 'analisis.xlsx',
 *   rowCount: 128,
 *   status: 'success'
 * });
 *
 * // Mostrar en UI
 * {history.map(item => (
 *   <div key={item.id}>
 *     {item.filename} - {item.timestamp.toLocaleDateString()}
 *   </div>
 * ))}
 *
 * // Limpiar todo
 * clearHistory();
 * ```
 *
 * ## Arquitectura de Importación
 *
 * ### Antes (sin barrel export)
 * ```typescript
 * import { useExportProgress } from '@/components/analysis/hooks/useExportProgress';
 * import { useExportHistory } from '@/components/analysis/hooks/useExportHistory';
 * ```
 *
 * ### Después (con barrel export)
 * ```typescript
 * import { useExportProgress, useExportHistory } from '@/components/analysis/hooks';
 * ```
 *
 * ## Convenciones de Nomenclatura
 *
 * - **Prefijo `use`**: Todos los hooks siguen convención React (useNombre)
 * - **PascalCase después de `use`**: useExportProgress (no useexportprogress)
 * - **Verbos descriptivos**: useExport[Action] describe la acción que realiza
 * - **Sufijos semánticos**: Progress, History indican el concepto gestionado
 *
 * ## Dependencias
 *
 * Estos hooks tienen las siguientes dependencias externas:
 *
 * - **react**: useState, useEffect, useCallback para state management
 * - **sonner**: Toast notifications (usado por useExportProgress)
 * - **localStorage**: Web Storage API (usado por useExportHistory)
 *
 * ## Tree-Shaking
 *
 * El uso de `export *` permite a los bundlers modernos (Vite, webpack)
 * realizar tree-shaking efectivo, eliminando hooks no utilizados en
 * el bundle final de producción.
 *
 * **Ejemplo con Vite:**
 * ```typescript
 * // Si solo importas useExportProgress
 * import { useExportProgress } from '@/components/analysis/hooks';
 *
 * // useExportHistory NO se incluye en el bundle final
 * ```
 *
 * ## Extensibilidad
 *
 * Para agregar nuevos hooks de exportación:
 *
 * 1. Crear archivo `useNewHook.ts` en esta carpeta
 * 2. Implementar hook con JSDoc completo
 * 3. Agregar `export * from './useNewHook';` aquí
 * 4. Usar desde cualquier componente: `import { useNewHook } from '@/components/analysis/hooks';`
 *
 * ## Testing
 *
 * Los tests deben importar hooks desde este barrel export para garantizar
 * que los imports de producción funcionan correctamente:
 *
 * ```typescript
 * // ✅ Correcto - importar desde barrel
 * import { useExportProgress } from '@/components/analysis/hooks';
 *
 * // ❌ Evitar - importar directamente
 * import { useExportProgress } from '@/components/analysis/hooks/useExportProgress';
 * ```
 *
 * ## Mejoras Futuras
 *
 * - [ ] useExportQueue - Cola de múltiples exportaciones simultáneas
 * - [ ] useExportValidation - Validación de datos pre-exportación
 * - [ ] useExportSettings - Persistir configuraciones de exportación
 * - [ ] useExportAnalytics - Track métricas de uso de exportaciones
 * - [ ] useExportRetry - Retry automático en caso de fallo
 *
 * @module components/analysis/hooks
 * @category Hooks
 * @subcategory Export
 *
 * @author Accessibility Platform Team
 * @since 1.0.0
 * @lastModified 2025-11-12
 *
 * @see {@link useExportProgress} - Hook de simulación de progreso
 * @see {@link useExportHistory} - Hook de gestión de historial
 * @see {@link ResultsExportButtons} - Componente que usa estos hooks
 * @see {@link ExportHistoryModal} - Modal que usa useExportHistory
 *
 * @example
 * // Importar múltiples hooks
 * import { useExportProgress, useExportHistory } from '@/components/analysis/hooks';
 *
 * const MyComponent = () => {
 *   const { simulateProgress } = useExportProgress();
 *   const { addToHistory } = useExportHistory();
 *
 *   const handleExport = async () => {
 *     const toastId = toast.loading('Exportando...');
 *
 *     await Promise.all([
 *       simulateProgress(toastId, 'PDF', 2000),
 *       exportToPDF(data)
 *     ]);
 *
 *     addToHistory({
 *       format: 'PDF',
 *       filename: 'analisis.pdf',
 *       rowCount: data.length,
 *       status: 'success'
 *     });
 *
 *     toast.success('Listo!', { id: toastId });
 *   };
 * };
 *
 * @example
 * // Importar solo un hook (tree-shaking automático)
 * import { useExportHistory } from '@/components/analysis/hooks';
 *
 * const HistoryView = () => {
 *   const { history, clearHistory } = useExportHistory();
 *
 *   return (
 *     <div>
 *       <h2>Historial de Exportaciones</h2>
 *       {history.map(item => <div key={item.id}>{item.filename}</div>)}
 *       <button onClick={clearHistory}>Limpiar</button>
 *     </div>
 *   );
 * };
 */

export * from './useExportProgress';
export * from './useExportHistory';
