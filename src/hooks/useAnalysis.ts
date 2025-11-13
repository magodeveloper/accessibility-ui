/**
 * @fileoverview Custom Hooks para Gestión de Análisis de Accesibilidad
 *
 * @module hooks/useAnalysis
 * @description
 * Este módulo proporciona hooks personalizados para gestionar el ciclo de vida completo
 * de los análisis de accesibilidad web, incluyendo:
 *
 * **Queries (React Query):**
 * - `useAnalyses`: Lista de análisis con filtros y paginación
 * - `useAnalysis`: Obtener un análisis específico por ID
 * - `useAnalysisMetrics`: Métricas y estadísticas de análisis
 *
 * **Mutations (React Query):**
 * - `useCreateAnalysis`: Crear nuevo análisis (legacy - deprecated)
 * - `useUpdateAnalysis`: Actualizar análisis existente
 * - `useDeleteAnalysis`: Eliminar análisis
 *
 * **Hook Principal:**
 * - `useAnalysisSubmit`: Hook principal para enviar análisis al Gateway
 *   - Soporte para análisis anónimos y autenticados
 *   - Procesamiento de respuestas del Gateway
 *   - Agrupación de errores (tipo, impacto, WCAG)
 *   - Navegación automática a resultados
 *   - Notificaciones toast integradas
 *   - Manejo de errores y estados de carga
 *
 * **Características:**
 * - Integración completa con React Query para cache y sincronización
 * - Soporte para internacionalización (i18n)
 * - Type-safe con TypeScript
 * - Manejo robusto de errores
 * - Estados de carga optimizados
 * - Integración con Zustand store
 * - Persistencia segura de tokens (SecureStorage)
 *
 * **Flujo de Análisis:**
 * 1. Usuario completa formulario (AnalysisForm)
 * 2. useAnalysisSubmit detecta si es anónimo o autenticado
 * 3. Envía petición al Gateway correspondiente
 * 4. Procesa respuesta y agrupa errores
 * 5. Muestra notificaciones según resultado
 * 6. Navega automáticamente a vista de resultados
 *
 * **Query Keys:**
 * Sistema estructurado de keys para React Query que permite:
 * - Invalidación selectiva de cache
 * - Filtrado y búsqueda eficiente
 * - Métricas por usuario
 * - Histórico de análisis
 *
 * @author Accessibility Platform Team
 * @version 3.0.0
 * @created 2025-11-09
 * @updated 2025-11-09
 *
 * @see {@link analysisService} - Servicio de comunicación con Gateway
 * @see {@link useAuth} - Hook de autenticación
 * @see {@link useAnalysisStore} - Store de Zustand para análisis
 *
 */

import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { analysisService as analysisGatewayService } from '@/api/services/analysisService';
import { useAuth } from '@/hooks/useAuth';
import i18n from '@/i18n/config';
import { ANONYMOUS_RESULTS_KEY } from '@/types/analysis-results.types';
import { ErrorHandler } from '@/utils/errorHandler';
import { SecureStorage } from '@/utils/secureStorage';
import { getWcagCriterionFromRuleId } from '@/utils/wcag-mapping';

import type {
  AnalysisFilter,
  AnalysisFormData,
  GatewayAnalysisResponse,
  ProcessedAnalysisData,
} from '../types/analysis.types';

// Query Keys
export const analysisKeys = {
  all: ['analyses'] as const,
  lists: () => [...analysisKeys.all, 'list'] as const,
  list: (filters: AnalysisFilter) => [...analysisKeys.lists(), filters] as const,
  details: () => [...analysisKeys.all, 'detail'] as const,
  detail: (id: string) => [...analysisKeys.details(), id] as const,
  metrics: () => [...analysisKeys.all, 'metrics'] as const,
  userMetrics: (userId: string) => [...analysisKeys.metrics(), userId] as const,
  history: (id: string) => [...analysisKeys.all, 'history', id] as const,
  search: (filter: AnalysisFilter) => [...analysisKeys.all, 'search', filter] as const,
  byUser: (userId: string) => [...analysisKeys.all, 'user', userId] as const,
  byStatus: (status: string) => [...analysisKeys.all, 'status', status] as const,
  byTool: (tool: string) => [...analysisKeys.all, 'tool', tool] as const,
  dateRange: (startDate: string, endDate: string) =>
    [...analysisKeys.all, 'dateRange', startDate, endDate] as const,
};

// ===============================
// HOOK DE SUBMIT DE ANÁLISIS
// ===============================

/**
 * Estado del submit de análisis
 */
export interface AnalysisSubmitState {
  isSubmitting: boolean;
  error: string | null;
  analysisData: ProcessedAnalysisData | null;
}

/**
 * Opciones para useAnalysisSubmit
 */
export interface UseAnalysisSubmitOptions {
  onSuccess?: (data: ProcessedAnalysisData) => void;
  onError?: (error: Error) => void;
  autoNavigate?: boolean;
}

/**
 * Procesa la respuesta del Gateway y la convierte en datos listos para visualización
 */
function processGatewayResponse(response: GatewayAnalysisResponse): ProcessedAnalysisData {
  const { data, requestId } = response;

  // Calcular estadísticas combinadas
  const combinedStats = {
    total: {
      violations: 0,
      needsReview: 0,
      recommendations: 0,
      passes: 0,
      incomplete: 0,
      inapplicable: 0,
    },
    byTool: data.meta,
  };

  // Sumar estadísticas de todas las herramientas
  if (data.meta['axe-core']) {
    for (const key of Object.keys(combinedStats.total)) {
      combinedStats.total[key as keyof typeof combinedStats.total] +=
        data.meta['axe-core'][key as keyof (typeof data.meta)['axe-core']] ?? 0;
    }
  }
  if (data.meta['equal-access']) {
    for (const key of Object.keys(combinedStats.total)) {
      combinedStats.total[key as keyof typeof combinedStats.total] +=
        data.meta['equal-access'][key as keyof (typeof data.meta)['equal-access']] ?? 0;
    }
  }

  // Recopilar todos los items de resultados y enriquecer con WCAG criterion si falta
  console.log('🔍 [TIEMPO REAL] Procesando items de resultados...');
  console.log('  - Total de resultados (tools):', data.results.length);
  console.log('  - Herramientas:', data.results.map(r => r.tool).join(', '));

  const allErrors = data.results
    .flatMap(toolResult => {
      console.log(`  - Tool "${toolResult.tool}": ${toolResult.items.length} items`);
      return toolResult.items;
    })
    .map((item, index) => {
      // Si el criterio WCAG está vacío o es null, intentar mapearlo desde el ruleId
      if (!item.wcag.criterion || item.wcag.criterion === 'N/A') {
        const mappedCriterion = getWcagCriterionFromRuleId(item.id);
        if (mappedCriterion) {
          if (index < 5) {
            console.log(`  ✅ Enriquecido [${index}]: ${item.id} → ${mappedCriterion}`);
          }
          return {
            ...item,
            wcag: {
              ...item.wcag,
              criterion: mappedCriterion,
            },
          };
        } else {
          if (index < 5) {
            console.log(`  ⚠️ No mapeado [${index}]: ${item.id} (sin mapping disponible)`);
          }
        }
      } else {
        if (index < 5) {
          console.log(`  ℹ️ Ya tiene criterion [${index}]: ${item.id} → ${item.wcag.criterion}`);
        }
      }
      return item;
    });

  console.log(`✅ Total items procesados: ${allErrors.length}`);
  console.log(
    `  - Con criterio WCAG válido: ${allErrors.filter(e => e.wcag.criterion && e.wcag.criterion !== 'N/A' && e.wcag.criterion !== 'unknown').length}`,
  );

  // Agrupar errores por tipo
  const errorsByType = {
    violations: allErrors.filter(item => item.type === 'violation'),
    needsReview: allErrors.filter(item => item.type === 'needsReview'),
    recommendations: allErrors.filter(item => item.type === 'recommendation'),
    passes: allErrors.filter(item => item.type === 'pass'),
    incomplete: allErrors.filter(item => item.type === 'incomplete'),
    inapplicable: allErrors.filter(item => item.type === 'inapplicable'),
  };

  // Agrupar errores por impacto
  const errorsByImpact = {
    critical: allErrors.filter(item => item.impact === 'critical'),
    serious: allErrors.filter(item => item.impact === 'serious'),
    moderate: allErrors.filter(item => item.impact === 'moderate'),
    minor: allErrors.filter(item => item.impact === 'minor'),
  };

  // Agrupar errores por criterio WCAG
  console.log('📊 Agrupando errores por criterio WCAG...');
  const errorsByWCAG: Record<string, typeof allErrors> = {};
  for (const item of allErrors) {
    const criterion = item.wcag.criterion ?? 'unknown';
    if (!errorsByWCAG[criterion]) {
      errorsByWCAG[criterion] = [];
    }
    errorsByWCAG[criterion].push(item);
  }

  const wcagKeys = Object.keys(errorsByWCAG);
  console.log(`  - Total criterios WCAG: ${wcagKeys.length}`);
  console.log(
    `  - Criterios: ${wcagKeys.slice(0, 10).join(', ')}${wcagKeys.length > 10 ? '...' : ''}`,
  );
  console.log(`  - Errores con "unknown": ${errorsByWCAG['unknown']?.length || 0}`);

  return {
    metadata: data.meta,
    combinedStats,
    errorsByType,
    errorsByImpact,
    errorsByWCAG,
    allErrors,
    analysisId: data.analysisId,
    isAnonymous: data.isAnonymous,
    persistence: data.persistence,
    requestId,
    timestamp: new Date().toISOString(),
  };
}

/**
 * Hook para gestionar el submit de análisis de accesibilidad
 *
 * @param options - Opciones de configuración
 * @returns Estado y función de submit
 *
 * @example
 * ```tsx
 * function AnalysisForm() {
 *   const { state, submitAnalysis } = useAnalysisSubmit({
 *     onSuccess: (data) => console.log('Completado:', data)
 *   });
 *
 *   const handleSubmit = async (formData: AnalysisFormData) => {
 *     await submitAnalysis(formData);
 *   };
 *
 *   return (
 *     <form>
 *       {state.isSubmitting && <Loading />}
 *       {state.error && <Error message={state.error} />}
 *     </form>
 *   );
 * }
 * ```
 */
export function useAnalysisSubmit(options: UseAnalysisSubmitOptions = {}) {
  const { onSuccess, onError, autoNavigate = true } = options;
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();

  const [state, setState] = useState<AnalysisSubmitState>({
    isSubmitting: false,
    error: null,
    analysisData: null,
  });

  const reset = () => {
    setState({
      isSubmitting: false,
      error: null,
      analysisData: null,
    });
  };

  const submitAnalysis = async (formData: AnalysisFormData): Promise<void> => {
    setState({
      isSubmitting: true,
      error: null,
      analysisData: null,
    });

    try {
      let response: GatewayAnalysisResponse;

      if (isAuthenticated && user?.id) {
        // Usuario autenticado
        const token = SecureStorage.getToken();
        if (!token) {
          throw new Error(i18n.t('analysis.errors.no_token', 'Token no disponible'));
        }

        // ❌ TOAST ELIMINADO - El overlay visual es suficiente durante análisis
        // toast.loading(...) ya no es necesario

        response = await analysisGatewayService.analyzeAuthenticated(formData, user.id, token);

        // Verificar errores de persistencia
        if (response.data.persistence) {
          const hasErrors =
            response.data.persistence.analysis.error > 0 ||
            response.data.persistence.results.error > 0 ||
            response.data.persistence.errors.error > 0;

          if (hasErrors) {
            toast.warning(i18n.t('analysis.warning.partial_save', 'Guardado parcial'), {
              description: i18n.t(
                'analysis.warning.partial_save_desc',
                'El análisis se completó pero algunos datos no se guardaron correctamente',
              ),
            });
          } else {
            toast.success(i18n.t('analysis.success.authenticated', 'Análisis completado'), {
              description: i18n.t('analysis.success.saved', {
                defaultValue: 'Análisis guardado exitosamente (ID: {{analysisId}})',
                analysisId: response.data.analysisId,
              }),
            });
          }
        }
      } else {
        // Usuario anónimo
        // ❌ TOAST ELIMINADO - El overlay visual es suficiente durante análisis
        // toast.loading(...) ya no es necesario

        response = await analysisGatewayService.analyzeAnonymous(formData);

        toast.success(i18n.t('analysis.success.anonymous', 'Análisis completado'), {
          description: i18n.t('analysis.success.temporary', 'Resultados temporales (no guardados)'),
        });
      }

      console.log('🟢 ===== INICIO processGatewayResponse =====');
      console.log('📥 Gateway Response:', JSON.stringify(response, null, 2));

      const processedData = processGatewayResponse(response);

      console.log('📤 ProcessedAnalysisData:', JSON.stringify(processedData, null, 2));
      console.log('🟢 ===== FIN processGatewayResponse =====');

      setState({
        isSubmitting: false,
        error: null,
        analysisData: processedData,
      });

      if (onSuccess) {
        onSuccess(processedData);
      }

      // ✅ Invalidar cache del historial DESPUÉS de la navegación (no bloquear el render)
      // Esto fuerza a refetch cuando naveguen a /history
      if (isAuthenticated && user?.id && processedData.analysisId) {
        console.log('🔄 Invalidando cache de historial para usuario:', user.id);
        // Ejecutar invalidación en background (no await aquí para no bloquear)
        void queryClient.invalidateQueries({
          queryKey: analysisKeys.byUser(user.id.toString()),
        });
        // También invalidar todas las queries de análisis
        void queryClient.invalidateQueries({
          queryKey: analysisKeys.all,
        });
      }

      if (autoNavigate) {
        if (processedData.isAnonymous) {
          // Usuario anónimo: Guardar en sessionStorage (backup para F5)
          sessionStorage.setItem(ANONYMOUS_RESULTS_KEY, JSON.stringify(processedData));

          // Navegar con state directo + sessionStorage backup
          navigate('/analysis/results/new', {
            state: {
              analysisData: processedData,
              fromRealTime: true,
              isAnonymous: true,
            },
          });
        } else if (processedData.analysisId) {
          // Usuario autenticado: NO usar sessionStorage, solo state
          // Los datos ya están en BD, se pueden recuperar con useAnalysisById si hace falta
          navigate('/analysis/results/new', {
            state: {
              analysisData: processedData,
              fromRealTime: true,
              isAnonymous: false,
              analysisId: processedData.analysisId,
            },
          });
        }
      }
    } catch (error) {
      // Extraer mensaje de error del backend usando el handler
      const errorMessage = ErrorHandler.extractErrorMessage(
        error,
        i18n.t('analysis.errors.unknown', 'Error desconocido'),
      );

      setState({
        isSubmitting: false,
        error: errorMessage,
        analysisData: null,
      });

      toast.error(i18n.t('analysis.errors.failed', 'Error en análisis'), {
        description: errorMessage,
      });

      if (onError) {
        onError(error instanceof Error ? error : new Error(errorMessage));
      }
    }
  };

  return {
    state,
    submitAnalysis,
    reset,
  };
}

/**
 * Hook para obtener la lista de análisis completos de un usuario
 *
 * @param userId - ID del usuario (opcional, usa el usuario actual si no se proporciona)
 * @param enabled - Si la consulta debe ejecutarse automáticamente
 * @returns Query con la lista de análisis del usuario
 *
 * @example
 * ```tsx
 * function UserAnalysisHistory() {
 *   const { user } = useAuth();
 *   const { data, isLoading, error } = useAnalysesByUser(user?.id);
 *
 *   if (isLoading) return <Loading />;
 *   if (error) return <Error />;
 *
 *   return (
 *     <ul>
 *       {data?.analyses.map(analysis => (
 *         <li key={analysis.id}>{analysis.summaryResult}</li>
 *       ))}
 *     </ul>
 *   );
 * }
 * ```
 */
export function useAnalysesByUser(userId?: number, enabled = true) {
  const { user } = useAuth();
  const effectiveUserId = userId ?? user?.id;

  return useQuery({
    queryKey: analysisKeys.byUser(effectiveUserId?.toString() ?? ''),
    queryFn: async () => {
      if (!effectiveUserId) {
        throw new Error('User ID is required');
      }

      const token = SecureStorage.getToken();
      if (!token) {
        throw new Error('Authentication token is required');
      }

      return await analysisGatewayService.getAnalysesByUser(effectiveUserId, token);
    },
    enabled: enabled && !!effectiveUserId,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

/**
 * Hook para obtener un análisis completo por ID
 *
 * @param analysisId - ID del análisis a obtener
 * @param enabled - Si la consulta debe ejecutarse automáticamente
 * @returns Query con el análisis completo
 *
 * @example
 * ```tsx
 * function AnalysisDetails() {
 *   const { id } = useParams();
 *   const { data, isLoading, error } = useAnalysisById(Number(id));
 *
 *   if (isLoading) return <Loading />;
 *   if (error) return <Error />;
 *
 *   return (
 *     <div>
 *       <h1>{data?.analysis.summaryResult}</h1>
 *       <ResultsList results={data?.analysis.results} />
 *     </div>
 *   );
 * }
 * ```
 */
export function useAnalysisById(analysisId: number | null, enabled = true) {
  return useQuery({
    queryKey: analysisKeys.detail(analysisId?.toString() ?? ''),
    queryFn: async () => {
      if (!analysisId) {
        throw new Error('Analysis ID is required');
      }

      const token = SecureStorage.getToken();
      if (!token) {
        throw new Error('Authentication token is required');
      }

      return await analysisGatewayService.getAnalysisById(analysisId, token);
    },
    enabled: enabled && !!analysisId,
    staleTime: 5 * 60 * 1000, // 5 minutos
  });
}

export default {
  useAnalysisSubmit,
  useAnalysisById,
  useAnalysesByUser,
};
