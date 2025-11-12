/**
 * @fileoverview useExportHistory - Custom Hook para Gestión de Historial de Exportaciones
 * @version 2.1.0
 * @description
 * Este hook personalizado proporciona funcionalidad completa para gestionar un historial
 * persistente de exportaciones de análisis de accesibilidad usando localStorage. Permite
 * almacenar, recuperar, listar y limpiar registros de exportaciones previas con información
 * sobre tipo de formato, cantidad de datos, timestamps y estado de cada exportación.
 *
 * ## Características Principales
 *
 * ### 1. Persistencia en localStorage
 * - **Clave única**: 'accessibility_export_history' (namespace previene colisiones)
 * - **Serialización JSON**: Almacena objetos complejos con fechas
 * - **Auto-recuperación**: Rehidrata estado al montar componente
 * - **Error handling**: Try-catch en todas las operaciones de localStorage
 *
 * ### 2. Gestión de Historial
 * - **Límite de items**: Máximo 10 exportaciones (MAX_HISTORY_ITEMS)
 * - **LIFO (stack)**: Nuevas exportaciones se agregan al inicio
 * - **Auto-truncate**: Elimina items más antiguos si excede límite
 * - **IDs únicos**: timestamp + random string para garantizar unicidad
 *
 * ### 3. React State Management
 * - **useState**: Estado local sincronizado con localStorage
 * - **useEffect**: Carga inicial al montar
 * - **useCallback**: Funciones memoizadas para evitar re-renders
 * - **Re-render triggers**: Solo actualiza cuando cambia historial real
 *
 * ### 4. Operaciones CRUD
 * - **Create**: addToHistory() agrega nueva exportación
 * - **Read**: history estado + getHistory() para lectura manual
 * - **Update**: No soportado (exportaciones son inmutables)
 * - **Delete**: clearHistory() elimina todo (no delete individual por ahora)
 *
 * ## Casos de Uso
 *
 * ### Agregar Exportación al Historial
 * ```typescript
 * const { addToHistory } = useExportHistory();
 *
 * // Después de exportar exitosamente
 * addToHistory({
 *   format: 'PDF',
 *   filename: 'analisis-accesibilidad-2025-01-15.pdf',
 *   rowCount: 42,
 *   status: 'success'
 * });
 * ```
 *
 * ### Mostrar Historial en UI
 * ```typescript
 * const { history } = useExportHistory();
 *
 * return (
 *   <ul>
 *     {history.map(item => (
 *       <li key={item.id}>
 *         {item.filename} - {item.format} - {item.rowCount} filas
 *         <time>{item.timestamp.toLocaleString()}</time>
 *       </li>
 *     ))}
 *   </ul>
 * );
 * ```
 *
 * ### Limpiar Historial Completo
 * ```typescript
 * const { clearHistory } = useExportHistory();
 *
 * <button onClick={clearHistory}>
 *   Limpiar todo el historial
 * </button>
 * ```
 *
 * ### Refrescar Historial Manualmente
 * ```typescript
 * const { refreshHistory } = useExportHistory();
 *
 * // Útil si múltiples tabs modifican localStorage
 * useEffect(() => {
 *   window.addEventListener('storage', refreshHistory);
 *   return () => window.removeEventListener('storage', refreshHistory);
 * }, [refreshHistory]);
 * ```
 *
 * ## Arquitectura
 *
 * ### Flujo de Datos
 * ```
 * 1. Usuario exporta análisis (PDF/Excel/CSV)
 *    ↓
 * 2. Exportación completa exitosamente
 *    ↓
 * 3. addToHistory({ format, filename, rowCount, status: 'success' })
 *    ↓
 * 4. Hook:
 *    - Genera ID único: timestamp + random
 *    - Agrega timestamp: new Date()
 *    - Lee historial actual de localStorage
 *    - Prepend nuevo item: [newItem, ...currentHistory]
 *    - Trunca a MAX_HISTORY_ITEMS (10)
 *    - Guarda en localStorage
 *    - Actualiza React state: setHistory(updatedHistory)
 *    ↓
 * 5. UI se re-renderiza mostrando nuevo item en historial
 * ```
 *
 * ### Estructura localStorage
 * ```json
 * // Key: "accessibility_export_history"
 * // Value: JSON string de array
 * [
 *   {
 *     "id": "1736956800000-abc123",
 *     "format": "PDF",
 *     "filename": "analisis-2025-01-15.pdf",
 *     "rowCount": 42,
 *     "status": "success",
 *     "timestamp": "2025-01-15T14:20:00.000Z"
 *   },
 *   {
 *     "id": "1736870400000-def456",
 *     "format": "Excel",
 *     "filename": "reporte-accesibilidad.xlsx",
 *     "rowCount": 128,
 *     "status": "success",
 *     "timestamp": "2025-01-14T10:00:00.000Z"
 *   }
 *   // ... hasta 10 items máximo
 * ]
 * ```
 *
 * ### ID Generation Pattern
 * ```typescript
 * const id = `${Date.now()}-${Math.random().toString(36).substring(7)}`;
 * // Ejemplo: "1736956800000-k8j3p2m"
 * // timestamp (13 dígitos) + random (7 chars base36)
 * // Colisiones prácticamente imposibles
 * ```
 *
 * ## Constantes
 *
 * ### EXPORT_HISTORY_KEY
 * - **Valor**: 'accessibility_export_history'
 * - **Propósito**: Clave para localStorage
 * - **Namespace**: Prefijo 'accessibility_' previene colisiones con otras apps
 * - **Alcance**: Dominio actual (no cross-origin)
 *
 * ### MAX_HISTORY_ITEMS
 * - **Valor**: 10
 * - **Propósito**: Limitar tamaño del historial
 * - **Razón**: Evitar crecimiento ilimitado de localStorage
 * - **UX**: 10 items recientes son suficientes para referencia
 *
 * ## Funciones
 *
 * ### getHistory()
 * ```typescript
 * const getHistory = (): ExportHistoryItem[] => { ... }
 * ```
 * - **Propósito**: Lee historial desde localStorage
 * - **Retorno**: Array de items con fechas deserializadas
 * - **Error handling**: Retorna [] si falla parsing o no existe key
 * - **Deserialización**: Convierte strings ISO a objetos Date
 * - **Uso**: Llamada en useEffect inicial + refreshHistory
 *
 * ### addToHistory(item)
 * ```typescript
 * const addToHistory = (item: Omit<ExportHistoryItem, 'id' | 'timestamp'>) => { ... }
 * ```
 * - **Propósito**: Agrega nueva exportación al historial
 * - **Parámetro**: Item sin id ni timestamp (generados automáticamente)
 * - **Side effects**: Actualiza localStorage + React state
 * - **Ordenamiento**: Nuevos items al inicio (LIFO)
 * - **Truncado**: Automático a MAX_HISTORY_ITEMS
 *
 * ### clearHistory()
 * ```typescript
 * const clearHistory = () => { ... }
 * ```
 * - **Propósito**: Elimina todo el historial
 * - **Side effects**: Remove key de localStorage + setHistory([])
 * - **UX**: Acción destructiva, requiere confirmación en UI
 * - **No undo**: Operación irreversible
 *
 * ### refreshHistory()
 * ```typescript
 * const refreshHistory = () => { setHistory(getHistory()) }
 * ```
 * - **Propósito**: Recarga historial desde localStorage
 * - **Uso**: Multi-tab sync, recuperación después de error
 * - **Trigger**: storage event listener en otras tabs
 * - **Performance**: O(1) read + JSON.parse
 *
 * ## Tipos TypeScript
 *
 * ### ExportHistoryItem
 * ```typescript
 * interface ExportHistoryItem {
 *   id: string;                    // "timestamp-random"
 *   format: 'PDF' | 'Excel' | 'CSV'; // Tipo de exportación
 *   filename: string;               // Nombre del archivo generado
 *   rowCount: number;               // Cantidad de filas exportadas
 *   status: 'success' | 'error';    // Estado de la exportación
 *   timestamp: Date;                // Fecha y hora de exportación
 * }
 * ```
 *
 * ### Parámetros addToHistory
 * ```typescript
 * Omit<ExportHistoryItem, 'id' | 'timestamp'>
 * // = { format, filename, rowCount, status }
 * // id y timestamp se generan automáticamente
 * ```
 *
 * ## Retorno del Hook
 *
 * ```typescript
 * interface UseExportHistoryReturn {
 *   history: ExportHistoryItem[];              // Estado actual del historial
 *   addToHistory: (item: Omit<...>) => void;  // Agregar nueva exportación
 *   clearHistory: () => void;                  // Limpiar todo
 *   refreshHistory: () => void;                // Recargar desde localStorage
 * }
 * ```
 *
 * ## Consideraciones Técnicas
 *
 * ### localStorage Limits
 * - **Límite típico**: 5-10 MB por dominio
 * - **Consumo estimado**: ~500 bytes por item × 10 = ~5 KB total
 * - **Overflow handling**: Navegador lanza QuotaExceededError
 * - **Mitigación**: Límite de 10 items previene overflow
 *
 * ### Serialización de Fechas
 * ```typescript
 * // Al guardar: Date → string ISO
 * JSON.stringify(history)  // timestamp: "2025-01-15T14:20:00.000Z"
 *
 * // Al leer: string ISO → Date object
 * timestamp: new Date(item.timestamp)
 * ```
 *
 * ### Sincronización Multi-Tab
 * - **storage event**: Se dispara en otras tabs cuando cambia localStorage
 * - **No en tab actual**: storage event no se dispara en tab que hizo el cambio
 * - **Solución**: Componente debe agregar listener para sync
 * - **refreshHistory**: Función expuesta para re-sincronizar
 *
 * ### Error Handling Strategy
 * - **Try-catch en todas las operaciones**: localStorage puede fallar
 * - **Silent fails**: No console.error para evitar ruido en logs
 * - **Graceful degradation**: Retorna [] o no-op si falla
 * - **No user alerts**: Historial es feature secundaria
 *
 * ## Mejoras Futuras
 *
 * - [ ] Delete individual de items (por id)
 * - [ ] Edit de items (cambiar status o notas)
 * - [ ] Filtrado por formato (solo PDF, solo Excel, etc)
 * - [ ] Ordenamiento configurable (fecha, formato, rowCount)
 * - [ ] Búsqueda por filename
 * - [ ] Exportar/importar historial (backup/restore)
 * - [ ] MAX_HISTORY_ITEMS configurable por usuario
 * - [ ] Compresión con LZString para ahorrar espacio
 * - [ ] IndexedDB para historial ilimitado
 * - [ ] Analytics: track formatos más usados
 *
 * ## Testing
 *
 * ### Casos de Prueba
 * 1. ✅ Hook retorna history, addToHistory, clearHistory, refreshHistory
 * 2. ✅ history inicia como array vacío si no hay localStorage
 * 3. ✅ addToHistory agrega item al inicio del array
 * 4. ✅ addToHistory genera id único (timestamp + random)
 * 5. ✅ addToHistory agrega timestamp Date object
 * 6. ✅ addToHistory trunca a MAX_HISTORY_ITEMS (10)
 * 7. ✅ clearHistory elimina todo y setea []
 * 8. ✅ getHistory deserializa timestamps a Date objects
 * 9. ✅ getHistory retorna [] si localStorage falla
 * 10. ✅ refreshHistory recarga desde localStorage
 * 11. ✅ No memory leaks con useCallback dependencies
 *
 * @module components/analysis/hooks
 * @category Hooks
 * @subcategory Export
 * @requires react
 *
 * @author Accessibility Platform Team
 * @since 1.0.0
 * @lastModified 2025-11-12
 *
 * @see {@link ExportHistoryItem} - Tipo del item de historial
 * @see {@link ExportHistoryModal} - Modal que usa este hook para mostrar historial
 * @see {@link ResultsExportButtons} - Componente que agrega items al historial
 * @see {@link useExportProgress} - Hook complementario para progreso de exportación
 *
 * @example
 * // Uso básico - mostrar historial
 * const { history } = useExportHistory();
 *
 * return (
 *   <ul>
 *     {history.map(item => (
 *       <li key={item.id}>
 *         {item.filename} ({item.format}) - {item.rowCount} filas
 *       </li>
 *     ))}
 *   </ul>
 * );
 *
 * @example
 * // Agregar exportación exitosa
 * const { addToHistory } = useExportHistory();
 *
 * const handleExport = async () => {
 *   try {
 *     await exportToPDF(data, 'analisis.pdf');
 *     addToHistory({
 *       format: 'PDF',
 *       filename: 'analisis.pdf',
 *       rowCount: data.length,
 *       status: 'success'
 *     });
 *   } catch (error) {
 *     addToHistory({
 *       format: 'PDF',
 *       filename: 'analisis.pdf',
 *       rowCount: data.length,
 *       status: 'error'
 *     });
 *   }
 * };
 *
 * @example
 * // Sincronización multi-tab
 * const { refreshHistory } = useExportHistory();
 *
 * useEffect(() => {
 *   const handleStorageChange = (e: StorageEvent) => {
 *     if (e.key === 'accessibility_export_history') {
 *       refreshHistory();
 *     }
 *   };
 *   window.addEventListener('storage', handleStorageChange);
 *   return () => window.removeEventListener('storage', handleStorageChange);
 * }, [refreshHistory]);
 */

import { useState, useEffect, useCallback } from 'react';

import type { ExportHistoryItem } from '../types/export.types';

/**
 * Clave para almacenar el historial de exportaciones en localStorage
 * @constant
 * @type {string}
 * @default 'accessibility_export_history'
 */
const EXPORT_HISTORY_KEY = 'accessibility_export_history';

/**
 * Número máximo de items a mantener en el historial (LIFO)
 * @constant
 * @type {number}
 * @default 10
 */
const MAX_HISTORY_ITEMS = 10;

/**
 * Custom hook para gestionar el historial persistente de exportaciones
 *
 * Proporciona funcionalidad completa para almacenar, recuperar y gestionar
 * un historial de exportaciones usando localStorage con límite de 10 items.
 * Las fechas se deserializan automáticamente a objetos Date para facilitar
 * formateo en la UI.
 *
 * @hook
 * @returns {Object} Objeto con estado y funciones de gestión
 * @returns {ExportHistoryItem[]} history - Array de items del historial (máx 10)
 * @returns {Function} addToHistory - Agrega nueva exportación al historial
 * @returns {Function} clearHistory - Elimina todo el historial
 * @returns {Function} refreshHistory - Recarga historial desde localStorage
 *
 * @example
 * const { history, addToHistory, clearHistory } = useExportHistory();
 *
 * // Agregar después de exportar
 * addToHistory({
 *   format: 'PDF',
 *   filename: 'reporte.pdf',
 *   rowCount: 50,
 *   status: 'success'
 * });
 *
 * // Mostrar en UI
 * history.map(item => <div>{item.filename}</div>);
 *
 * // Limpiar todo
 * clearHistory();
 */
export const useExportHistory = () => {
  const [history, setHistory] = useState<ExportHistoryItem[]>([]);

  /**
   * Obtiene el historial de exportaciones desde localStorage
   *
   * Lee el historial almacenado, lo parsea y deserializa los timestamps
   * de string ISO a objetos Date para facilitar formateo en la UI.
   *
   * @function getHistory
   * @returns {ExportHistoryItem[]} Array de items con timestamps como Date objects
   * @returns {ExportHistoryItem[]} [] - Si no existe historial o falla el parsing
   *
   * @example
   * const currentHistory = getHistory();
   * console.log(currentHistory[0].timestamp); // Date object, no string
   */
  const getHistory = useCallback((): ExportHistoryItem[] => {
    try {
      const stored = localStorage.getItem(EXPORT_HISTORY_KEY);
      if (!stored) return [];

      const parsedHistory = JSON.parse(stored);
      return parsedHistory.map((item: ExportHistoryItem) => ({
        ...item,
        timestamp: new Date(item.timestamp),
      }));
    } catch {
      // Silent fail - historial es feature secundaria
      return [];
    }
  }, []);

  /**
   * Agrega un nuevo item al historial de exportaciones
   *
   * Genera automáticamente un ID único y timestamp, agrega el item al inicio
   * del historial (LIFO), trunca a MAX_HISTORY_ITEMS, y persiste en localStorage.
   *
   * @function addToHistory
   * @param {Object} item - Datos de la exportación (sin id ni timestamp)
   * @param {string} item.format - Formato exportado ('PDF' | 'Excel' | 'CSV')
   * @param {string} item.filename - Nombre del archivo generado
   * @param {number} item.rowCount - Cantidad de filas exportadas
   * @param {'success' | 'error'} item.status - Estado de la exportación
   *
   * @example
   * addToHistory({
   *   format: 'Excel',
   *   filename: 'analisis-accesibilidad.xlsx',
   *   rowCount: 128,
   *   status: 'success'
   * });
   */
  const addToHistory = useCallback(
    (item: Omit<ExportHistoryItem, 'id' | 'timestamp'>) => {
      try {
        const currentHistory = getHistory();
        const newItem: ExportHistoryItem = {
          ...item,
          id: `${Date.now()}-${Math.random().toString(36).substring(7)}`,
          timestamp: new Date(),
        };

        const updatedHistory = [newItem, ...currentHistory].slice(0, MAX_HISTORY_ITEMS);
        localStorage.setItem(EXPORT_HISTORY_KEY, JSON.stringify(updatedHistory));
        setHistory(updatedHistory);
      } catch {
        // Silent fail - no interrumpir flujo de exportación
        // localStorage puede fallar por QuotaExceededError o SecurityError
      }
    },
    [getHistory],
  );

  /**
   * Limpia completamente el historial de exportaciones
   *
   * Elimina la clave de localStorage y resetea el estado local a array vacío.
   * Operación irreversible - considerar agregar confirmación en UI.
   *
   * @function clearHistory
   *
   * @example
   * // Con confirmación en UI
   * const handleClear = () => {
   *   if (window.confirm('¿Eliminar todo el historial?')) {
   *     clearHistory();
   *   }
   * };
   */
  const clearHistory = useCallback(() => {
    try {
      localStorage.removeItem(EXPORT_HISTORY_KEY);
      setHistory([]);
    } catch {
      // Silent fail - no crítico
    }
  }, []);

  /**
   * Efecto para cargar el historial al montar el componente
   *
   * Lee localStorage y rehidrata el estado de React con el historial
   * existente. Se ejecuta una sola vez al montar.
   */
  useEffect(() => {
    setHistory(getHistory());
  }, [getHistory]);

  return {
    history,
    addToHistory,
    clearHistory,
    refreshHistory: () => setHistory(getHistory()),
  };
};
