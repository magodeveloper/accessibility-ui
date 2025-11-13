/**
 * @fileoverview useIntelligence Hook - Hook de React Query para Intelligence API
 * @module hooks/useIntelligence
 * @version 1.0.0
 * @author Accessibility Platform Team
 * @created 2025-11-13
 *
 * @description
 * Custom React Hook que proporciona acceso al servicio Intelligence API
 * utilizando TanStack Query (React Query) para gestión de estado del servidor.
 *
 * @features
 * - ✅ Query para obtener idiomas disponibles (con cache)
 * - ✅ Query para obtener niveles de detalle (con cache)
 * - ✅ Mutation para analizar con IA (con estados de carga/error/success)
 * - ✅ Query para health check del servicio
 * - ✅ Manejo automático de errores
 * - ✅ Estados de carga y reintento automático
 * - ✅ Invalidación de cache manual
 *
 * @example
 * ```typescript
 * // En un componente:
 * const { languages, isLoadingLanguages } = useIntelligence();
 * const { levels, isLoadingLevels } = useIntelligence();
 * const { analyzeWithAI, isAnalyzing } = useIntelligence();
 *
 * // Analizar resultados:
 * const handleAnalyze = async () => {
 *   const result = await analyzeWithAI({
 *     analysisResults: data,
 *     language: 'es',
 *     detailLevel: 'intermediate'
 *   });
 *   console.log(result.interpretation);
 * };
 * ```
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

import intelligenceService from '@/api/services/intelligenceService';

import type {
  InterpretationRequest,
  InterpretationResponse,
  LanguagesResponse,
  LevelsResponse,
  InterpretationHealthResponse,
} from '@/types/intelligence.types';

// ===============================
// QUERY KEYS
// ===============================

/**
 * Query keys para React Query
 * Permite invalidación precisa del cache
 */
export const intelligenceKeys = {
  all: ['intelligence'] as const,
  languages: () => [...intelligenceKeys.all, 'languages'] as const,
  levels: () => [...intelligenceKeys.all, 'levels'] as const,
  health: () => [...intelligenceKeys.all, 'health'] as const,
} as const;

// ===============================
// HOOKS
// ===============================

/**
 * Hook para obtener los idiomas disponibles
 *
 * @returns Query con lista de idiomas soportados
 *
 * @example
 * ```typescript
 * const { data: languages, isLoading, error } = useLanguages();
 * if (isLoading) return <Spinner />;
 * if (error) return <Error message={error.message} />;
 * return <LanguageSelector languages={languages.languages} />;
 * ```
 */
export const useLanguages = () => {
  return useQuery({
    queryKey: intelligenceKeys.languages(),
    queryFn: intelligenceService.getLanguages,
    staleTime: 1000 * 60 * 60, // 1 hora (los idiomas no cambian frecuentemente)
    gcTime: 1000 * 60 * 60 * 24, // 24 horas
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

/**
 * Hook para obtener los niveles de detalle disponibles
 *
 * @returns Query con lista de niveles de detalle
 *
 * @example
 * ```typescript
 * const { data: levels, isLoading } = useLevels();
 * return <LevelSelector levels={levels?.levels} />;
 * ```
 */
export const useLevels = () => {
  return useQuery({
    queryKey: intelligenceKeys.levels(),
    queryFn: intelligenceService.getLevels,
    staleTime: 1000 * 60 * 60, // 1 hora (los niveles no cambian frecuentemente)
    gcTime: 1000 * 60 * 60 * 24, // 24 horas
    retry: 3,
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
};

/**
 * Hook para analizar resultados con IA
 *
 * @returns Mutation para enviar análisis
 *
 * @example
 * ```typescript
 * const { mutate: analyze, isPending, isError, data } = useAnalyzeWithAI();
 *
 * const handleSubmit = () => {
 *   analyze({
 *     analysisResults: results,
 *     language: 'es',
 *     detailLevel: 'intermediate'
 *   }, {
 *     onSuccess: (data) => {
 *       console.log('Interpretación:', data.interpretation);
 *     },
 *     onError: (error) => {
 *       console.error('Error:', error);
 *     }
 *   });
 * };
 * ```
 */
export const useAnalyzeWithAI = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: InterpretationRequest) => intelligenceService.analyzeWithAI(request),
    onSuccess: () => {
      // Opcional: invalidar algún cache si es necesario
      // queryClient.invalidateQueries({ queryKey: intelligenceKeys.all });
    },
    retry: 2, // Reintentar 2 veces en caso de fallo
    retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 10000),
  });
};

/**
 * Hook para verificar el estado del servicio Intelligence
 *
 * @returns Query con estado del servicio
 *
 * @example
 * ```typescript
 * const { data: health, isLoading } = useIntelligenceHealth();
 * return <ServiceStatus status={health?.status} />;
 * ```
 */
export const useIntelligenceHealth = () => {
  return useQuery({
    queryKey: intelligenceKeys.health(),
    queryFn: intelligenceService.getHealth,
    staleTime: 1000 * 60 * 5, // 5 minutos
    gcTime: 1000 * 60 * 10, // 10 minutos
    retry: 1,
    enabled: false, // No ejecutar automáticamente, solo cuando se necesite
  });
};

// ===============================
// HOOK PRINCIPAL COMPUESTO
// ===============================

/**
 * Hook principal que combina todos los hooks del servicio Intelligence
 *
 * @returns Objeto con todos los hooks y funciones disponibles
 *
 * @example
 * ```typescript
 * const {
 *   languages,
 *   levels,
 *   analyzeWithAI,
 *   isLoadingLanguages,
 *   isLoadingLevels,
 *   isAnalyzing,
 *   error
 * } = useIntelligence();
 * ```
 */
export const useIntelligence = () => {
  const languagesQuery = useLanguages();
  const levelsQuery = useLevels();
  const analyzeMutation = useAnalyzeWithAI();
  const healthQuery = useIntelligenceHealth();

  return {
    // Languages
    languages: languagesQuery.data,
    isLoadingLanguages: languagesQuery.isLoading,
    languagesError: languagesQuery.error,
    refetchLanguages: languagesQuery.refetch,

    // Levels
    levels: levelsQuery.data,
    isLoadingLevels: levelsQuery.isLoading,
    levelsError: levelsQuery.error,
    refetchLevels: levelsQuery.refetch,

    // Analyze
    analyzeWithAI: analyzeMutation.mutate,
    analyzeWithAIAsync: analyzeMutation.mutateAsync,
    isAnalyzing: analyzeMutation.isPending,
    analysisData: analyzeMutation.data,
    analysisError: analyzeMutation.error,
    analysisSuccess: analyzeMutation.isSuccess,
    resetAnalysis: analyzeMutation.reset,

    // Health
    health: healthQuery.data,
    isCheckingHealth: healthQuery.isLoading,
    healthError: healthQuery.error,
    checkHealth: healthQuery.refetch,

    // General
    isLoading: languagesQuery.isLoading || levelsQuery.isLoading,
    error: languagesQuery.error || levelsQuery.error || analyzeMutation.error || healthQuery.error,
  };
};

export default useIntelligence;
