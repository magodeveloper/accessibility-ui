/**
 * @fileoverview Store Zustand para gestión global de Criterios WCAG
 * @module store/wcagCriteriaStore
 * @description
 * Store global de estado para almacenar y gestionar criterios WCAG (Pautas de
 * Accesibilidad para el Contenido Web) en toda la aplicación. Proporciona una
 * única fuente de verdad para los criterios cargados desde la API, evitando
 * múltiples fetches y manteniendo consistencia entre componentes. Implementado
 * con Zustand para un rendimiento óptimo y API minimalista.
 *
 * @version 2.0.0
 * @since 1.0.0
 *
 * @author Fredy Geovanny Camacho León
 * @copyright © 2025 AccessibilityApp Team
 * @license MIT - Uso educativo y académico
 *
 * @overview
 * Este store centraliza la gestión de criterios WCAG en la aplicación, permitiendo
 * que múltiples componentes accedan a los mismos datos sin prop drilling. Los
 * criterios se cargan una vez desde la API y se almacenan aquí para acceso rápido.
 * Zustand fue elegido por su simplicidad, rendimiento y TypeScript support superior.
 *
 * @zustandBenefits ¿Por qué Zustand?
 * - ✅ API minimalista y simple (sin boilerplate)
 * - ✅ No requiere Context Provider wrapper
 * - ✅ TypeScript support nativo excelente
 * - ✅ Performance: solo re-renderiza componentes que usan el state específico
 * - ✅ DevTools integration disponible
 * - ✅ Middleware fácil de agregar (persist, immer, etc.)
 * - ✅ Tamaño pequeño (~1KB gzipped)
 *
 * @architecture Arquitectura del store
 * ```
 * wcagCriteriaStore
 * ├── State
 * │   └── criteria: WCAGCriterion[]
 * └── Actions
 *     ├── setCriteria(data) → Actualiza criterios completos
 *     └── resetCriteria() → Limpia criterios (array vacío)
 * ```
 *
 * @dataFlow Flujo de datos típico
 * ```
 * 1. Componente/Hook → Llama API fetchCriteria()
 * 2. API Response → Recibe WCAGCriterion[]
 * 3. Store Action → setCriteria(data) almacena en store
 * 4. Store State → criteria actualizado
 * 5. Componentes → Re-renderizan con nuevos datos
 * ```
 *
 * @usage
 * **Uso básico - Leer estado:**
 * ```typescript
 * import { useWCAGCriteriaStore } from '@/store/wcagCriteriaStore';
 *
 * function WcagList() {
 *   const criteria = useWCAGCriteriaStore(state => state.criteria);
 *
 *   return (
 *     <ul>
 *       {criteria.map(c => (
 *         <li key={c.id}>{c.guideline}</li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 *
 * **Uso - Múltiples valores:**
 * ```typescript
 * function WcagManager() {
 *   const { criteria, setCriteria, resetCriteria } = useWCAGCriteriaStore();
 *
 *   const loadCriteria = async () => {
 *     const data = await fetchWCAGCriteria();
 *     setCriteria(data);
 *   };
 *
 *   return (
 *     <div>
 *       <button onClick={loadCriteria}>Cargar Criterios</button>
 *       <button onClick={resetCriteria}>Limpiar</button>
 *       <p>Total: {criteria.length}</p>
 *     </div>
 *   );
 * }
 * ```
 *
 * **Uso - Selector específico (optimizado):**
 * ```typescript
 * // Solo re-renderiza si criteria.length cambia
 * function CriteriaCount() {
 *   const count = useWCAGCriteriaStore(state => state.criteria.length);
 *
 *   return <Badge>{count} criterios</Badge>;
 * }
 * ```
 *
 * **Uso - Con useEffect para carga inicial:**
 * ```typescript
 * function App() {
 *   const setCriteria = useWCAGCriteriaStore(state => state.setCriteria);
 *
 *   useEffect(() => {
 *     fetchWCAGCriteria().then(setCriteria);
 *   }, [setCriteria]);
 *
 *   return <AppContent />;
 * }
 * ```
 *
 * **Uso - Filtrado derivado:**
 * ```typescript
 * function OperableCriteria() {
 *   const operableCriteria = useWCAGCriteriaStore(
 *     state => state.criteria.filter(c => c.principle === 'operable')
 *   );
 *
 *   return <CriteriaTable data={operableCriteria} />;
 * }
 * ```
 *
 * **Uso - Acceso fuera de React:**
 * ```typescript
 * // En servicios o utilidades no-React
 * import { useWCAGCriteriaStore } from '@/store/wcagCriteriaStore';
 *
 * function exportAllCriteria() {
 *   const { criteria } = useWCAGCriteriaStore.getState();
 *   return JSON.stringify(criteria);
 * }
 * ```
 *
 * @stateShape Forma del estado
 * **criteria: WCAGCriterion[]**
 * - Array de criterios WCAG completos
 * - Default: [] (vacío hasta que se carga)
 * - Estructura: Ver WCAGCriterion interface en wcagCriteria.types.ts
 *
 * @actions Acciones disponibles
 *
 * **setCriteria(data: WCAGCriterion[])**
 * - Descripción: Actualiza el array completo de criterios
 * - Parámetro: data - Array de criterios desde API
 * - Uso típico: Después de fetch exitoso
 * - Side effects: Ninguno
 * - Ejemplo:
 *   ```typescript
 *   const data = await api.get('/wcag-criteria');
 *   setCriteria(data);
 *   ```
 *
 * **resetCriteria()**
 * - Descripción: Limpia todos los criterios (array vacío)
 * - Parámetros: Ninguno
 * - Uso típico: Logout, limpieza de cache, errores
 * - Side effects: Ninguno
 * - Ejemplo:
 *   ```typescript
 *   const handleLogout = () => {
 *     resetCriteria();
 *     // ... resto del logout
 *   };
 *   ```
 *
 * @performance Optimizaciones de rendimiento
 * - **Selectores específicos**: Usar selectors para evitar re-renders innecesarios
 * - **Shallow equality**: Zustand usa shallow equality por defecto
 * - **Derivaciones memoizadas**: Filtros/maps en selector se recomiendan usar con useMemo
 * - **getState()**: Para acceso fuera de React sin suscripciones
 *
 * @examples
 *
 * **Ejemplo 1: Hook personalizado con el store**
 * ```typescript
 * export function useWcagCriteria() {
 *   const { criteria, setCriteria } = useWCAGCriteriaStore();
 *   const [isLoading, setIsLoading] = useState(false);
 *   const [error, setError] = useState<Error | null>(null);
 *
 *   useEffect(() => {
 *     if (criteria.length > 0) return; // Ya cargado
 *
 *     setIsLoading(true);
 *     fetchWCAGCriteria()
 *       .then(setCriteria)
 *       .catch(setError)
 *       .finally(() => setIsLoading(false));
 *   }, [criteria.length, setCriteria]);
 *
 *   return { criteria, isLoading, error };
 * }
 * ```
 *
 * **Ejemplo 2: Filtrado por nivel WCAG**
 * ```typescript
 * function AALevelCriteria() {
 *   const aaCriteria = useWCAGCriteriaStore(
 *     state => state.criteria.filter(c => c.level === 'AA')
 *   );
 *
 *   return <CriteriaList items={aaCriteria} />;
 * }
 * ```
 *
 * **Ejemplo 3: Búsqueda de criterio específico**
 * ```typescript
 * function CriterionDetail({ code }: { code: string }) {
 *   const criterion = useWCAGCriteriaStore(
 *     state => state.criteria.find(c => c.code === code)
 *   );
 *
 *   if (!criterion) return <NotFound />;
 *
 *   return <CriterionView data={criterion} />;
 * }
 * ```
 *
 * **Ejemplo 4: Estadísticas derivadas**
 * ```typescript
 * function CriteriaStats() {
 *   const stats = useWCAGCriteriaStore(state => ({
 *     total: state.criteria.length,
 *     byLevel: {
 *       A: state.criteria.filter(c => c.level === 'A').length,
 *       AA: state.criteria.filter(c => c.level === 'AA').length,
 *       AAA: state.criteria.filter(c => c.level === 'AAA').length,
 *     },
 *   }));
 *
 *   return <StatsDisplay {...stats} />;
 * }
 * ```
 *
 * @i18n Internacionalización
 * Este store NO contiene traducciones directamente (es lógica pura).
 * Los datos almacenados en `criteria` están en español porque provienen de la
 * base de datos. Para mostrarlos en UI, los componentes deben traducir usando:
 * - `principle`: Mapear a `wcag.principles.{principle}`
 * - `guideline`: Mostrar tal cual o traducir si existe key
 * - `description`: Mostrar tal cual o traducir si existe key
 *
 * @persistence Persistencia (opcional)
 * Para persistir el store en localStorage/sessionStorage:
 * ```typescript
 * import { persist } from 'zustand/middleware';
 *
 * export const useWCAGCriteriaStore = create<WCAGCriteriaState>()(
 *   persist(
 *     (set) => ({
 *       criteria: [],
 *       setCriteria: (data) => set({ criteria: data }),
 *       resetCriteria: () => set({ criteria: [] }),
 *     }),
 *     {
 *       name: 'wcag-criteria-storage',
 *       version: 1,
 *     }
 *   )
 * );
 * ```
 *
 * @devtools DevTools integration
 * Para debugging con Redux DevTools:
 * ```typescript
 * import { devtools } from 'zustand/middleware';
 *
 * export const useWCAGCriteriaStore = create<WCAGCriteriaState>()(
 *   devtools(
 *     (set) => ({ ... }),
 *     { name: 'WCAGCriteriaStore' }
 *   )
 * );
 * ```
 *
 * @testing Testing del store
 * ```typescript
 * import { renderHook, act } from '@testing-library/react';
 * import { useWCAGCriteriaStore } from './wcagCriteriaStore';
 *
 * describe('wcagCriteriaStore', () => {
 *   beforeEach(() => {
 *     // Reset store antes de cada test
 *     useWCAGCriteriaStore.getState().resetCriteria();
 *   });
 *
 *   it('should initialize with empty criteria', () => {
 *     const { result } = renderHook(() => useWCAGCriteriaStore());
 *     expect(result.current.criteria).toEqual([]);
 *   });
 *
 *   it('should set criteria', () => {
 *     const { result } = renderHook(() => useWCAGCriteriaStore());
 *     const mockCriteria = [{ id: '1', code: '1.1.1', ... }];
 *
 *     act(() => {
 *       result.current.setCriteria(mockCriteria);
 *     });
 *
 *     expect(result.current.criteria).toEqual(mockCriteria);
 *   });
 *
 *   it('should reset criteria', () => {
 *     const { result } = renderHook(() => useWCAGCriteriaStore());
 *     const mockCriteria = [{ id: '1', code: '1.1.1', ... }];
 *
 *     act(() => {
 *       result.current.setCriteria(mockCriteria);
 *       result.current.resetCriteria();
 *     });
 *
 *     expect(result.current.criteria).toEqual([]);
 *   });
 * });
 * ```
 *
 * @dependencies
 * - **zustand**: State management library (^4.5.0)
 * - **@/types/wcagCriteria.types**: WCAGCriterion interface
 *
 * @relatedFiles
 * - `types/wcagCriteria.types.ts`: Definiciones de tipos
 * - `hooks/useWcagCriteria.ts`: Hook que usa este store
 * - `components/WcagCriteriaForm.tsx`: Componente consumidor
 * - `services/wcagService.ts`: API service para fetch
 *
 * @bestPractices
 * - ✅ Usar selectores específicos para evitar re-renders
 * - ✅ Mantener el state flat (sin anidación profunda)
 * - ✅ Acciones descriptivas y atómicas
 * - ✅ No mutar el state directamente (Zustand lo hace inmutable)
 * - ✅ Usar TypeScript para type-safety completo
 * - ✅ Exportar interface del state para testing
 * - ✅ Considerar persist middleware para cache
 * - ✅ Usar getState() para acceso fuera de React
 *
 * @futureEnhancements Mejoras futuras potenciales
 * - Agregar persist middleware para cache en localStorage
 * - Agregar devtools middleware para debugging
 * - Agregar acciones para CRUD individual (addCriterion, updateCriterion, deleteCriterion)
 * - Agregar loading/error states en el store mismo
 * - Agregar filtros en el store (filterByPrinciple, filterByLevel)
 * - Agregar sorting (sortBy: 'code' | 'level' | 'version')
 * - Agregar pagination state
 * - Agregar immer middleware para mutaciones seguras
 *
 * @changelog
 * - v2.0.0: JSDoc extensivo agregado, documentación completa del store
 * - v1.0.0: Implementación inicial con Zustand
 *
 * @notes
 * - Store simple sin middleware (puede extenderse según necesidad)
 * - State no se persiste (se recarga en cada sesión)
 * - No incluye loading/error states (manejados en hooks/componentes)
 * - Acciones síncronas (async logic en hooks/servicios)
 * - Shallow equality check por defecto en Zustand
 * - Compatible con React 18+ Concurrent Mode
 * - No requiere Provider wrapper en App
 */

import { create } from 'zustand';

import type { WCAGCriterion } from '@/types/wcagCriteria.types';

/**
 * Estado y acciones del store de Criterios WCAG
 * @interface WCAGCriteriaState
 * @property {WCAGCriterion[]} criteria - Array de criterios WCAG almacenados
 * @property {Function} setCriteria - Actualiza el array completo de criterios
 * @property {Function} resetCriteria - Limpia todos los criterios (array vacío)
 */
export interface WCAGCriteriaState {
  criteria: WCAGCriterion[];
  setCriteria: (_data: WCAGCriterion[]) => void;
  resetCriteria: () => void;
}

/**
 * Hook de Zustand para acceder al store de Criterios WCAG
 * @function useWCAGCriteriaStore
 * @returns {WCAGCriteriaState} Estado y acciones del store
 * @example
 * // Uso básico
 * const { criteria, setCriteria, resetCriteria } = useWCAGCriteriaStore();
 *
 * @example
 * // Uso con selector (optimizado)
 * const criteria = useWCAGCriteriaStore(state => state.criteria);
 *
 * @example
 * // Acceso fuera de React
 * const currentCriteria = useWCAGCriteriaStore.getState().criteria;
 */
export const useWCAGCriteriaStore = create<WCAGCriteriaState>()(set => ({
  criteria: [],

  setCriteria: _data => {
    set({ criteria: _data });
  },

  resetCriteria: () => {
    set({ criteria: [] });
  },
}));
