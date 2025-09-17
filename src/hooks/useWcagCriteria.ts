import { useQuery, useMutation } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useState } from 'react';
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
    perceptible: number;
    operable: number;
    comprensible: number;
    robusto: number;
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

const WCAG_PRINCIPLES: Record<WCAGPrinciple, string> = {
  perceptible: 'Perceptible',
  operable: 'Operable',
  comprensible: 'Comprensible',
  robusto: 'Robusto',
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
      perceptible: 0,
      operable: 0,
      comprensible: 0,
      robusto: 0,
    },
    guidelines: {},
  };

  criteria.forEach(criterion => {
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
      case 'perceptible':
        stats.principles.perceptible++;
        break;
      case 'operable':
        stats.principles.operable++;
        break;
      case 'comprensible':
        stats.principles.comprensible++;
        break;
      case 'robusto':
        stats.principles.robusto++;
        break;
    }

    // Contar por guidelines
    const parsed = parseWcagCode(criterion.code);
    if (parsed) {
      stats.guidelines[parsed.guideline] = (stats.guidelines[parsed.guideline] || 0) + 1;
    }
  });

  return stats;
};

const filterWcagCriteria = (criteria: WCAGCriterion[], filters: WcagFilters): WCAGCriterion[] => {
  let filtered = [...criteria];

  // Filtrar por nivel
  if (filters.level && filters.level !== 'all') {
    filtered = filtered.filter(criterion => criterion.level === filters.level);
  }

  // Filtrar por principio
  if (filters.principle && filters.principle !== 'all') {
    filtered = filtered.filter(criterion => criterion.principle === filters.principle);
  }

  // Filtrar por guideline
  if (filters.guideline) {
    filtered = filtered.filter(criterion => {
      const parsed = parseWcagCode(criterion.code);
      return parsed?.guideline === filters.guideline;
    });
  }

  // Filtrar por búsqueda
  if (filters.search) {
    const search = filters.search.toLowerCase();
    filtered = filtered.filter(
      criterion =>
        criterion.description.toLowerCase().includes(search) ||
        criterion.guideline.toLowerCase().includes(search) ||
        criterion.code.includes(search),
    );
  }

  return filtered;
};

// Hook principal optimizado
export function useWcagCriteria(options: WcagHookOptions = {}) {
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
            `WCAG Criteria loaded: ${data?.length} criteria in ${mergedOptions.language}`,
          );
        }
        return data;
      } catch (error) {
        if (mergedOptions.enableNotifications) {
          toast.error('Error al cargar criterios WCAG');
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
        toast.success('Validación guardada correctamente');
      }
    },
    onError: () => {
      if (mergedOptions.enableNotifications) {
        toast.error('Error al guardar validación');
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
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    if (mergedOptions.enableNotifications) {
      toast.success('Reporte de auditoría exportado exitosamente');
    }
  }, [
    calculateAuditScore,
    mergedOptions.language,
    criteria,
    validations,
    getValidation,
    mergedOptions.enableNotifications,
  ]);

  const refreshCriteria = useCallback(async () => {
    return await criteriaQuery.refetch();
  }, [criteriaQuery]);

  const clearAllValidations = useCallback(() => {
    setValidations([]);
    if (mergedOptions.enableNotifications) {
      toast.success('Validaciones eliminadas');
    }
  }, [mergedOptions.enableNotifications]);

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
