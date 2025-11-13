/**
 * @fileoverview Hook personalizado useWcagCriteria para gestión avanzada de Criterios WCAG
 * @module hooks/useWcagCriteria
 * @description
 * Hook React personalizado altamente optimizado que proporciona una API completa para
 * gestionar, filtrar, buscar y validar criterios WCAG (Pautas de Accesibilidad para el
 * Contenido Web). Integra React Query para caching inteligente, Zustand para state global,
 * Sonner para notificaciones, y ofrece funcionalidades avanzadas como auditorías de
 * compliance, exportación de reportes, y sistema de validaciones. Diseñado para ser la
 * única fuente de verdad en toda la aplicación para criterios WCAG.
 *
 * @version 2.1.0
 * @since 1.0.0
 *
 * @author Fredy Geovanny Camacho León
 * @email fgiocl@outlook.com
 * @copyright © 2025 AccessibilityApp Team
 * @license MIT - Uso educativo y académico
 *
 * @overview
 * Este hook centraliza toda la lógica relacionada con criterios WCAG, eliminando la
 * necesidad de implementar la misma lógica en múltiples componentes. Proporciona:
 * - Carga y caching automático de criterios desde API
 * - Sincronización bidireccional con Zustand store
 * - Sistema de filtrado avanzado (nivel, principio, guideline, búsqueda)
 * - Sistema de validaciones para auditorías de compliance
 * - Cálculo automático de estadísticas y métricas
 * - Generación de reportes de auditoría exportables
 * - Notificaciones toast integradas
 * - TypeScript estricto para type-safety completo
 *
 * @features
 * **Gestión de Datos:**
 * - ✅ Carga automática desde API con React Query
 * - ✅ Caching inteligente (15 minutos por defecto)
 * - ✅ Sincronización con Zustand store global
 * - ✅ Auto-refresh opcional (30 minutos)
 * - ✅ Refetch manual disponible
 * - ✅ Reset de criterios
 *
 * **Filtrado y Búsqueda:**
 * - ✅ Filtro por nivel WCAG (A, AA, AAA)
 * - ✅ Filtro por principio (Perceptible, Operable, Comprensible, Robusto)
 * - ✅ Filtro por guideline específica
 * - ✅ Búsqueda de texto libre (código, guideline, descripción)
 * - ✅ Filtros combinables con operador AND
 * - ✅ Clear filters función
 *
 * **Sistema de Validaciones:**
 * - ✅ Agregar validaciones por criterio
 * - ✅ Estados: pass, fail, partial, not_tested
 * - ✅ Notas opcionales por validación
 * - ✅ Timestamp automático
 * - ✅ Persistencia en memoria (extensible a API)
 * - ✅ Obtener validación por ID de criterio
 * - ✅ Limpiar todas las validaciones
 *
 * **Auditoría y Compliance:**
 * - ✅ Cálculo de score general de auditoría
 * - ✅ Compliance por nivel (A, AA, AAA)
 * - ✅ Generación de recomendaciones automáticas
 * - ✅ Exportación de reportes en JSON
 * - ✅ Estadísticas completas (total, niveles, principios)
 * - ✅ Rates de compliance y validación
 *
 * **Notificaciones:**
 * - ✅ Toast de éxito/error con Sonner
 * - ✅ Configurable mediante options
 * - ✅ Mensajes traducidos
 *
 * **Performance:**
 * - ✅ useMemo para datos derivados pesados
 * - ✅ useCallback para funciones estables
 * - ✅ React Query stale/cache time optimizado
 * - ✅ Selectores específicos recomendados
 *
 * @architecture
 * ```
 * useWcagCriteria Hook
 * ├── React Query
 * │   ├── criteriaQuery (fetch + cache)
 * │   └── saveValidationMutation
 * ├── Zustand Store
 * │   ├── criteria (state global)
 * │   ├── setCriteria (sync)
 * │   └── resetCriteria
 * ├── Local State
 * │   ├── validations (array)
 * │   └── activeFilters (object)
 * ├── Computed Values (useMemo)
 * │   ├── wcagStats
 * │   └── filteredCriteria
 * └── Functions (useCallback)
 *     ├── getCriterionById
 *     ├── getCriteriaByLevel
 *     ├── getCriteriaByPrinciple
 *     ├── searchCriteria
 *     ├── applyFilters
 *     ├── clearFilters
 *     ├── addValidation
 *     ├── getValidation
 *     ├── calculateAuditScore
 *     ├── exportAuditReport
 *     ├── refreshCriteria
 *     ├── clearAllValidations
 *     └── getCriteriaStats
 * ```
 *
 * @usage
 * **Uso básico - Listar criterios:**
 * ```typescript
 * import { useWcagCriteria } from '@/hooks/useWcagCriteria';
 *
 * function WcagList() {
 *   const { criteria, isLoading, isError } = useWcagCriteria();
 *
 *   if (isLoading) return <Spinner />;
 *   if (isError) return <ErrorMessage />;
 *
 *   return (
 *     <ul>
 *       {criteria.map(c => (
 *         <li key={c.id}>{c.guideline} - {c.level}</li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 *
 * **Uso con filtros:**
 * ```typescript
 * function WcagFiltered() {
 *   const { filteredCriteria, applyFilters, clearFilters } = useWcagCriteria();
 *
 *   return (
 *     <div>
 *       <button onClick={() => applyFilters({ level: 'AA' })}>
 *         Solo nivel AA
 *       </button>
 *       <button onClick={() => applyFilters({ principle: 'operable' })}>
 *         Solo operables
 *       </button>
 *       <button onClick={clearFilters}>Limpiar filtros</button>
 *       <CriteriaTable data={filteredCriteria} />
 *     </div>
 *   );
 * }
 * ```
 *
 * **Uso con validaciones:**
 * ```typescript
 * function WcagAuditor() {
 *   const {
 *     criteria,
 *     addValidation,
 *     getValidation,
 *     calculateAuditScore,
 *     exportAuditReport
 *   } = useWcagCriteria();
 *
 *   const handleValidate = async (criterionId: number) => {
 *     await addValidation(criterionId, 'pass', 'Cumple correctamente');
 *   };
 *
 *   const auditResult = calculateAuditScore();
 *
 *   return (
 *     <div>
 *       <h2>Score: {auditResult.overallScore.toFixed(2)}%</h2>
 *       <button onClick={exportAuditReport}>Exportar Reporte</button>
 *       {criteria.map(c => (
 *         <CriterionRow
 *           key={c.id}
 *           criterion={c}
 *           validation={getValidation(c.id)}
 *           onValidate={() => handleValidate(c.id)}
 *         />
 *       ))}
 *     </div>
 *   );
 * }
 * ```
 *
 * **Uso con opciones personalizadas:**
 * ```typescript
 * function WcagAdvanced() {
 *   const { criteria, wcagStats } = useWcagCriteria({
 *     enableCache: true,
 *     enableNotifications: false,
 *     autoRefresh: true,
 *     cacheTime: 30 * 60 * 1000, // 30 minutos
 *     language: 'es'
 *   });
 *
 *   return (
 *     <div>
 *       <StatsDashboard stats={wcagStats} />
 *       <CriteriaGrid criteria={criteria} />
 *     </div>
 *   );
 * }
 * ```
 *
 * **Uso de estadísticas:**
 * ```typescript
 * function WcagDashboard() {
 *   const { wcagStats, getCriteriaStats } = useWcagCriteria();
 *   const extendedStats = getCriteriaStats();
 *
 *   return (
 *     <div>
 *       <Card>
 *         <h3>Total: {wcagStats.totalCriteria}</h3>
 *         <p>Nivel A: {wcagStats.levelA}</p>
 *         <p>Nivel AA: {wcagStats.levelAA}</p>
 *         <p>Nivel AAA: {wcagStats.levelAAA}</p>
 *       </Card>
 *       <Card>
 *         <h3>Compliance Rate: {extendedStats.complianceRate.toFixed(2)}%</h3>
 *         <h3>Validation Rate: {extendedStats.validationRate.toFixed(2)}%</h3>
 *       </Card>
 *     </div>
 *   );
 * }
 * ```
 *
 * @params WcagHookOptions
 * **enableCache** (boolean, default: true)
 * - Habilita caching de criterios con React Query
 *
 * **enableNotifications** (boolean, default: true)
 * - Muestra toast notifications de éxito/error
 *
 * **autoRefresh** (boolean, default: false)
 * - Refresca automáticamente cada 30 minutos
 *
 * **cacheTime** (number, default: 15 * 60 * 1000)
 * - Tiempo de cache en milisegundos
 *
 * **language** (string, default: 'en' o preferencia de usuario)
 * - Idioma para criterios (si API soporta i18n)
 *
 * @returns Objeto con propiedades y métodos del hook
 *
 * **Datos Principales:**
 * - criteria: WCAGCriterion[] - Todos los criterios cargados
 * - filteredCriteria: WCAGCriterion[] - Criterios después de filtros
 * - wcagStats: WcagStats - Estadísticas calculadas
 * - validations: WcagValidation[] - Validaciones guardadas
 *
 * **Estados de Carga:**
 * - isLoading: boolean - Cargando criterios
 * - isError: boolean - Error en carga
 * - error: Error | null - Objeto de error
 * - isSavingValidation: boolean - Guardando validación
 *
 * **Funciones de Búsqueda y Filtrado:**
 * - getCriterionById(id) - Obtiene criterio por ID
 * - getCriteriaByLevel(level) - Filtra por nivel WCAG
 * - getCriteriaByPrinciple(principle) - Filtra por principio
 * - searchCriteria(searchTerm) - Búsqueda de texto libre
 * - applyFilters(filters) - Aplica filtros combinados
 * - clearFilters() - Limpia todos los filtros
 * - activeFilters: WcagFilters - Filtros actualmente aplicados
 *
 * **Validaciones:**
 * - addValidation(criterionId, level, notes?) - Agrega validación
 * - getValidation(criterionId) - Obtiene validación existente
 * - clearAllValidations() - Elimina todas las validaciones
 *
 * **Auditoría:**
 * - calculateAuditScore() - Calcula score de auditoría completo
 * - exportAuditReport() - Exporta reporte JSON descargable
 * - getCriteriaStats() - Estadísticas extendidas con rates
 *
 * **Utilidades:**
 * - refreshCriteria() - Refresca datos desde API
 * - resetCriteria() - Limpia store de criterios
 * - refetchCriteria() - Alias de refreshCriteria
 * - options: WcagHookOptions - Opciones merged
 *
 * **Constantes Útiles:**
 * - WCAG_LEVELS: ['A', 'AA', 'AAA']
 * - WCAG_PRINCIPLES: { perceptible, operable, comprensible, robusto }
 *
 * @dependencies
 * - @tanstack/react-query: Data fetching y caching
 * - zustand: State management global
 * - sonner: Toast notifications
 * - @/api/wcagCriteriaService: Servicio API
 * - @/hooks/usePreferences: Preferencias de usuario
 *
 * @relatedFiles
 * - api/wcagCriteriaService.ts: API service
 * - store/wcagCriteriaStore.ts: Zustand store
 * - types/wcagCriteria.types.ts: Type definitions
 * - components/WcagCriteriaForm.tsx: Componente consumidor
 * - components/WcagResultsTable.tsx: Otro consumidor
 *
 * @performance
 * - useMemo para wcagStats (evita recálculo en cada render)
 * - useMemo para filteredCriteria (eficiente con filtros complejos)
 * - useCallback para todas las funciones (estabilidad de referencia)
 * - React Query staleTime: 15 min (reduce llamadas API)
 * - React Query cacheTime configurable
 * - Shallow comparison en store sync
 *
 * @testing
 * ```typescript
 * import { renderHook, waitFor } from '@testing-library/react';
 * import { useWcagCriteria } from './useWcagCriteria';
 *
 * describe('useWcagCriteria', () => {
 *   it('should load criteria', async () => {
 *     const { result } = renderHook(() => useWcagCriteria());
 *
 *     await waitFor(() => {
 *       expect(result.current.isLoading).toBe(false);
 *     });
 *
 *     expect(result.current.criteria.length).toBeGreaterThan(0);
 *   });
 *
 *   it('should filter by level', async () => {
 *     const { result } = renderHook(() => useWcagCriteria());
 *
 *     await waitFor(() => {
 *       expect(result.current.isLoading).toBe(false);
 *     });
 *
 *     act(() => {
 *       result.current.applyFilters({ level: 'AA' });
 *     });
 *
 *     expect(
 *       result.current.filteredCriteria.every(c => c.level === 'AA')
 *     ).toBe(true);
 *   });
 * });
 * ```
 *
 * @i18n Internacionalización
 * ✅ Este hook tiene soporte completo de internacionalización (ES/EN).
 * ✅ Las notificaciones toast usan react-i18next con las siguientes keys:
 *
 * **Errores:**
 * - useWcagCriteria.errors.loadCriteria: Error al cargar criterios
 * - useWcagCriteria.errors.saveValidation: Error al guardar validación
 *
 * **Éxito:**
 * - useWcagCriteria.success.validationSaved: Validación guardada
 * - useWcagCriteria.success.reportExported: Reporte exportado
 * - useWcagCriteria.success.validationsCleared: Validaciones eliminadas
 *
 * Las traducciones están ubicadas en:
 * - public/locales/es/translation.json
 * - public/locales/en/translation.json
 *
 * El parámetro `language` en las opciones afecta los datos si la API soporta i18n.
 *
 * @futureEnhancements
 * - Agregar persist middleware para validations (localStorage)
 * - Soportar paginación en criterios grandes
 * - Agregar sorting (por código, nivel, principio)
 * - WebSocket para real-time sync entre usuarios
 * - Exportar reportes en PDF/Excel además de JSON
 * - Agregar undo/redo para validations
 * - Histórico de validaciones con timestamps
 * - Comparación de auditorías entre fechas
 * - Integración con GitHub Issues para tracking
 * - Sugerencias automáticas de mejora con IA
 *
 * @bestPractices
 * - ✅ Un hook por componente (no compartir instancias)
 * - ✅ Usar selectores específicos si solo necesitas parte del return
 * - ✅ Destructurar solo lo que necesitas del return
 * - ✅ Usar opciones para personalizar comportamiento
 * - ✅ Manejar estados isLoading e isError en UI
 * - ✅ Limpiar validations al desmontar si es temporal
 * - ✅ Usar WCAG_LEVELS y WCAG_PRINCIPLES constants exportadas
 * - ✅ Llamar refreshCriteria después de CRUD en API
 *
 * @changelog
 * - v2.1.0: Internacionalización completa (ES/EN) con react-i18next
 * - v2.0.0: JSDoc extensivo, documentación completa del hook
 * - v1.5.0: Sistema de validaciones y auditorías agregado
 * - v1.0.0: Implementación inicial con React Query y Zustand
 *
 * @notes
 * - Hook complejo con muchas responsabilidades (considerar split)
 * - Validations en memoria (no persisten entre sesiones)
 * - Console.log condicionado a DEV para debugging
 * - Auto-refresh deshabilitado por defecto (performance)
 * - React Query cache compartido entre instancias del hook
 * - Store sync automático vía useEffect
 * - Toast notifications con i18n completo (ES/EN)
 * - Export audit descarga archivo JSON automáticamente
 */

import { useQuery, useMutation } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { wcagCriteriaService } from '@/api/wcagCriteriaService';
import { useWCAGCriteriaStore } from '@/store/wcagCriteriaStore';
import type { WCAGLevel } from '@/types/common.types';
import type { WCAGCriterion, WCAGPrinciple } from '@/types/wcagCriteria.types';

import { usePreferences } from './usePreferences';

// Tipos optimizados para WCAG
interface WcagHookOptions {
  enableCache?: boolean;
  enableNotifications?: boolean;
  autoRefresh?: boolean;
  cacheTime?: number;
  language?: string;
}

interface WcagFilters {
  level?: WCAGLevel | 'all';
  principle?: WCAGPrinciple | 'all';
  guideline?: string;
  search?: string;
  tags?: string[];
}

interface WcagStats {
  totalCriteria: number;
  levelA: number;
  levelAA: number;
  levelAAA: number;
  principles: {
    perceivable: number;
    operable: number;
    understandable: number;
    robust: number;
  };
  guidelines: Record<string, number>;
}

interface WcagValidation {
  criterionId: number;
  isCompliant: boolean;
  notes?: string;
  timestamp: number;
  level: 'pass' | 'fail' | 'partial' | 'not_tested';
}

interface WcagAuditResult {
  overallScore: number;
  levelACompliance: number;
  levelAACompliance: number;
  levelAAACompliance: number;
  validations: WcagValidation[];
  recommendations: string[];
}

// Constantes WCAG
const DEFAULT_OPTIONS: Required<WcagHookOptions> = {
  enableCache: true,
  enableNotifications: true,
  autoRefresh: false,
  cacheTime: 15 * 60 * 1000, // 15 minutos
  language: 'en',
};

const QUERY_KEYS = {
  criteria: (lang: string) => ['wcag_criteria', lang],
  criterion: (id: number, lang: string) => ['wcag_criterion', id, lang],
  auditResults: (projectId?: string) => ['wcag_audit', projectId],
  validations: (projectId?: string) => ['wcag_validations', projectId],
} as const;

const WCAG_LEVELS: WCAGLevel[] = ['A', 'AA', 'AAA'] as const;

const isDev = import.meta.env.DEV;

// Utilidades WCAG
const parseWcagCode = (criterionCode: string) => {
  const regex = /^(\d)\.(\d+)\.(\d+)$/;
  const match = regex.exec(criterionCode);
  if (!match) return null;

  const [, principle, guideline] = match;
  return {
    principle: principle,
    guideline: `${principle}.${guideline}`,
    code: criterionCode,
  };
};

const calculateWcagStats = (criteria: WCAGCriterion[]): WcagStats => {
  const stats: WcagStats = {
    totalCriteria: criteria.length,
    levelA: 0,
    levelAA: 0,
    levelAAA: 0,
    principles: {
      perceivable: 0,
      operable: 0,
      understandable: 0,
      robust: 0,
    },
    guidelines: {},
  };

  for (const criterion of criteria) {
    // Contar por niveles
    switch (criterion.level) {
      case 'A':
        stats.levelA++;
        break;
      case 'AA':
        stats.levelAA++;
        break;
      case 'AAA':
        stats.levelAAA++;
        break;
    }

    // Contar por principios
    switch (criterion.principle) {
      case 'perceivable':
        stats.principles.perceivable++;
        break;
      case 'operable':
        stats.principles.operable++;
        break;
      case 'understandable':
        stats.principles.understandable++;
        break;
      case 'robust':
        stats.principles.robust++;
        break;
    }

    // Contar por guidelines
    const parsed = parseWcagCode(criterion.code);
    if (parsed) {
      stats.guidelines[parsed.guideline] = (stats.guidelines[parsed.guideline] || 0) + 1;
    }
  }

  return stats;
};

const filterWcagCriteria = (criteria: WCAGCriterion[], filters: WcagFilters): WCAGCriterion[] => {
  let filtered = [...criteria];

  // Filtrar por nivel
  if (filters.level && filters.level !== 'all') {
    filtered = filtered.filter(criterion => criterion.level === filters.level);
  }

  // Filtrar por principio (case-insensitive y normalizado)
  if (filters.principle && filters.principle !== 'all') {
    const normalizedFilter = filters.principle.toLowerCase();
    filtered = filtered.filter(criterion => criterion.principle.toLowerCase() === normalizedFilter);
  }

  // Filtrar por guideline (case-insensitive en guideline code)
  if (filters.guideline) {
    const normalizedGuideline = filters.guideline.toLowerCase();
    filtered = filtered.filter(criterion => {
      const parsed = parseWcagCode(criterion.code);
      return parsed?.guideline.toLowerCase() === normalizedGuideline;
    });
  }

  // Filtrar por búsqueda (ya era case-insensitive, mantenemos igual)
  if (filters.search) {
    const search = filters.search.toLowerCase();
    filtered = filtered.filter(
      criterion =>
        criterion.description.toLowerCase().includes(search) ||
        criterion.guideline.toLowerCase().includes(search) ||
        criterion.code.toLowerCase().includes(search),
    );
  }

  return filtered;
};

// Hook principal optimizado
export function useWcagCriteria(options: WcagHookOptions = {}) {
  const { t } = useTranslation();
  const { preferences } = usePreferences();
  const mergedOptions = useMemo(
    () => ({
      ...DEFAULT_OPTIONS,
      ...options,
      language: options.language || preferences?.language || 'en',
    }),
    [options, preferences?.language],
  );

  const { criteria, setCriteria, resetCriteria } = useWCAGCriteriaStore();

  /**
   * Principios WCAG traducidos dinámicamente según idioma actual
   * @const WCAG_PRINCIPLES
   */
  const WCAG_PRINCIPLES = useMemo(
    () => ({
      perceivable: t('wcag.principles.perceivable'),
      operable: t('wcag.principles.operable'),
      understandable: t('wcag.principles.understandable'),
      robust: t('wcag.principles.robust'),
    }),
    [t],
  );

  const [validations, setValidations] = useState<WcagValidation[]>([]);
  const [activeFilters, setActiveFilters] = useState<WcagFilters>({});

  // Query para obtener criterios WCAG
  const criteriaQuery = useQuery({
    queryKey: QUERY_KEYS.criteria(mergedOptions.language),
    queryFn: async () => {
      try {
        const data = await wcagCriteriaService.getAll();
        if (isDev) {
          console.log(
            `✅ WCAG Criteria loaded: ${data?.length} criteria in ${mergedOptions.language}`,
          );
        }
        return data;
      } catch (error) {
        if (mergedOptions.enableNotifications) {
          toast.error(t('useWcagCriteria.errors.loadCriteria'));
        }
        throw error;
      }
    },
    enabled: true,
    staleTime: mergedOptions.cacheTime,
    refetchOnWindowFocus: false,
    refetchOnReconnect: true,
    refetchInterval: mergedOptions.autoRefresh ? 30 * 60 * 1000 : false, // 30 min
  });

  // Sincronizar con store
  useEffect(() => {
    if (criteriaQuery.data) {
      setCriteria(criteriaQuery.data);
    }
  }, [criteriaQuery.data, setCriteria]);

  // Estadísticas calculadas
  const wcagStats = useMemo(() => calculateWcagStats(criteria), [criteria]);

  // Criterios filtrados
  const filteredCriteria = useMemo(
    () => filterWcagCriteria(criteria, activeFilters),
    [criteria, activeFilters],
  );

  // Mutación para guardar validaciones
  const saveValidationMutation = useMutation({
    mutationFn: async (validation: Omit<WcagValidation, 'timestamp'>) => {
      const fullValidation: WcagValidation = {
        ...validation,
        timestamp: Date.now(),
      };

      // Simular guardado (reemplazar con API real)
      await new Promise(resolve => setTimeout(resolve, 500));
      return fullValidation;
    },
    onSuccess: validation => {
      setValidations(prev => {
        const filtered = prev.filter(v => v.criterionId !== validation.criterionId);
        return [...filtered, validation];
      });

      if (mergedOptions.enableNotifications) {
        toast.success(t('useWcagCriteria.success.validationSaved'));
      }
    },
    onError: () => {
      if (mergedOptions.enableNotifications) {
        toast.error(t('useWcagCriteria.errors.saveValidation'));
      }
    },
  });

  // Funciones de utilidad
  const getCriterionById = useCallback(
    (id: number) => {
      return criteria.find(criterion => criterion.id === id);
    },
    [criteria],
  );

  const getCriteriaByLevel = useCallback(
    (level: WCAGLevel) => {
      return criteria.filter(criterion => criterion.level === level);
    },
    [criteria],
  );

  const getCriteriaByPrinciple = useCallback(
    (principle: WCAGPrinciple) => {
      return criteria.filter(criterion => criterion.principle === principle);
    },
    [criteria],
  );

  const searchCriteria = useCallback(
    (searchTerm: string) => {
      if (!searchTerm.trim()) return criteria;

      const search = searchTerm.toLowerCase();
      return criteria.filter(
        criterion =>
          criterion.description.toLowerCase().includes(search) ||
          criterion.guideline.toLowerCase().includes(search) ||
          criterion.code.includes(search),
      );
    },
    [criteria],
  );

  const applyFilters = useCallback((filters: WcagFilters) => {
    setActiveFilters(filters);
  }, []);

  const clearFilters = useCallback(() => {
    setActiveFilters({});
  }, []);

  const addValidation = useCallback(
    async (criterionId: number, level: WcagValidation['level'], notes?: string) => {
      const criterion = getCriterionById(criterionId);
      if (!criterion) {
        throw new Error('Criterio no encontrado');
      }

      return await saveValidationMutation.mutateAsync({
        criterionId,
        isCompliant: level === 'pass',
        level,
        notes,
      });
    },
    [getCriterionById, saveValidationMutation],
  );

  const getValidation = useCallback(
    (criterionId: number) => {
      return validations.find(v => v.criterionId === criterionId);
    },
    [validations],
  );

  const calculateAuditScore = useCallback((): WcagAuditResult => {
    const totalCriteria = criteria.length;
    const validatedCriteria = validations.length;
    const passedValidations = validations.filter(v => v.level === 'pass').length;

    const overallScore = totalCriteria > 0 ? (passedValidations / totalCriteria) * 100 : 0;

    // Calcular compliance por nivel
    const levelACriteria = getCriteriaByLevel('A');
    const levelAACriteria = getCriteriaByLevel('AA');
    const levelAAACriteria = getCriteriaByLevel('AAA');

    const levelAValidations = validations.filter(v => {
      const criterion = getCriterionById(v.criterionId);
      return criterion?.level === 'A' && v.level === 'pass';
    }).length;

    const levelAAValidations = validations.filter(v => {
      const criterion = getCriterionById(v.criterionId);
      return criterion?.level === 'AA' && v.level === 'pass';
    }).length;

    const levelAAAValidations = validations.filter(v => {
      const criterion = getCriterionById(v.criterionId);
      return criterion?.level === 'AAA' && v.level === 'pass';
    }).length;

    const levelACompliance =
      levelACriteria.length > 0 ? (levelAValidations / levelACriteria.length) * 100 : 0;
    const levelAACompliance =
      levelAACriteria.length > 0 ? (levelAAValidations / levelAACriteria.length) * 100 : 0;
    const levelAAACompliance =
      levelAAACriteria.length > 0 ? (levelAAAValidations / levelAAACriteria.length) * 100 : 0;

    // Generar recomendaciones
    const recommendations: string[] = [];
    const failedValidations = validations.filter(v => v.level === 'fail');

    if (levelACompliance < 100) {
      recommendations.push('Priorizar criterios de Nivel A para cumplimiento básico');
    }
    if (levelAACompliance < 80) {
      recommendations.push('Mejorar criterios de Nivel AA para mejor accesibilidad');
    }
    if (failedValidations.length > 0) {
      recommendations.push(
        `Revisar ${failedValidations.length} criterios que no están siendo cumplidos`,
      );
    }
    if (validatedCriteria < totalCriteria * 0.5) {
      recommendations.push('Completar más validaciones para una evaluación más precisa');
    }

    return {
      overallScore,
      levelACompliance,
      levelAACompliance,
      levelAAACompliance,
      validations,
      recommendations,
    };
  }, [criteria, validations, getCriteriaByLevel, getCriterionById]);

  const exportAuditReport = useCallback(() => {
    const auditResult = calculateAuditScore();
    const report = {
      timestamp: new Date().toISOString(),
      language: mergedOptions.language,
      totalCriteria: criteria.length,
      validatedCriteria: validations.length,
      ...auditResult,
      criteria: criteria.map(criterion => ({
        ...criterion,
        validation: getValidation(criterion.id),
      })),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json',
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wcag-audit-report-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);

    if (mergedOptions.enableNotifications) {
      toast.success(t('useWcagCriteria.success.reportExported'));
    }
  }, [
    calculateAuditScore,
    mergedOptions.language,
    criteria,
    validations,
    getValidation,
    mergedOptions.enableNotifications,
    t,
  ]);

  const refreshCriteria = useCallback(async () => {
    return await criteriaQuery.refetch();
  }, [criteriaQuery]);

  const clearAllValidations = useCallback(() => {
    setValidations([]);
    if (mergedOptions.enableNotifications) {
      toast.success(t('useWcagCriteria.success.validationsCleared'));
    }
  }, [mergedOptions.enableNotifications, t]);

  const getCriteriaStats = useCallback(() => {
    return {
      ...wcagStats,
      complianceRate:
        validations.length > 0
          ? (validations.filter(v => v.level === 'pass').length / validations.length) * 100
          : 0,
      validationRate: criteria.length > 0 ? (validations.length / criteria.length) * 100 : 0,
    };
  }, [wcagStats, validations, criteria.length]);

  return {
    // === DATOS PRINCIPALES ===
    criteria,
    filteredCriteria,
    wcagStats,
    validations,

    // === ESTADOS DE CARGA ===
    isLoading: criteriaQuery.isLoading,
    isError: criteriaQuery.isError,
    error: criteriaQuery.error,
    isSavingValidation: saveValidationMutation.isPending,

    // === FUNCIONES DE BÚSQUEDA Y FILTRADO ===
    getCriterionById,
    getCriteriaByLevel,
    getCriteriaByPrinciple,
    searchCriteria,
    applyFilters,
    clearFilters,
    activeFilters,

    // === VALIDACIONES ===
    addValidation,
    getValidation,
    clearAllValidations,

    // === AUDITORÍA ===
    calculateAuditScore,
    exportAuditReport,
    getCriteriaStats,

    // === UTILIDADES ===
    refreshCriteria,
    resetCriteria,
    refetchCriteria: criteriaQuery.refetch,

    // === CONFIGURACIÓN ===
    options: mergedOptions,

    // === CONSTANTES ÚTILES ===
    WCAG_LEVELS,
    WCAG_PRINCIPLES,
  };
}
