/**
 * @fileoverview Componente Principal de Visualización de Resultados de Análisis de Accesibilidad
 *
 * @module components/analysis/results/ResultsVisualization
 *
 * @description
 * Container principal que orquesta la visualización completa de resultados de análisis de accesibilidad web.
 * Este componente es responsable de:
 *
 * **Funcionalidades principales:**
 * - 🔄 Carga de datos de análisis (anónimos desde navigation state o autenticados desde API/historial)
 * - 🎨 Renderizado del dashboard completo con métricas, gráficos y tabs
 * - 🔍 Sistema de filtrado por impacto, herramienta y búsqueda de texto
 * - 📊 Integración con hook de enriquecimiento para calcular métricas avanzadas
 * - 📤 Exportación de resultados en múltiples formatos
 * - ♿ Cumplimiento total con estándares WCAG 2.1 AA
 *
 * **Tipos de análisis soportados:**
 * 1. **Anónimo**: Resultados temporales solo en memoria (no persisten al recargar)
 * 2. **Autenticado**: Resultados guardados en base de datos accesibles vía API (requiere ID)
 *
 * **Escenarios de carga (prioridad en orden):**
 * ```
 * ESCENARIO 1: Análisis anónimo o autenticado (desde formulario)
 *   └─ Fuente primaria: sessionStorage (persiste en sesión del navegador)
 *   └─ Fuente secundaria: location.state.analysisData (navigation state)
 *   └─ Persistencia: sessionStorage + navigation state
 *   └─ Ruta: /analysis/results/anonymous o /analysis/results/:id
 *   └─ Ventaja: Sobrevive a recargas de página sin llamadas API
 *
 * ESCENARIO 2: Análisis autenticado (desde historial/URL directa)
 *   └─ Fuente: sessionStorage únicamente
 *   └─ Persistencia: sessionStorage del navegador
 *   └─ Ruta: /analysis/results/:id
 *   └─ Nota: Si sessionStorage está vacío, se mostrará error indicando
 *            que los resultados no están disponibles
 * ```
 *
 * **Arquitectura del componente:**
 * ```
 * ResultsVisualization (Container)
 * ├── ResultsSummary (Métricas generales + gráficos)
 * ├── ResultsFilters (Controles de filtrado)
 * ├── ResultsTabs (Navegación por categorías)
 * │   └── ErrorGroupCard[] (Grupos de errores agrupados por ruleId)
 * └── ResultsExportButtons (Exportación multi-formato)
 * ```
 *
 * **Flujo de datos:**
 * 1. Carga inicial: useEffect detecta tipo de análisis (anónimo vs autenticado)
 * 2. Enriquecimiento: useAnalysisEnrichment procesa datos raw y calcula métricas
 * 3. Filtrado: useMemo aplica filtros activos según tab y criterios del usuario
 * 4. Renderizado: Pasa datos filtrados a componentes hijos
 *
 * @example
 * // Ruta para análisis anónimo (desde navigation state)
 * ```tsx
 * <Route path="/analysis/results/anonymous" element={<ResultsVisualization />} />
 * ```
 *
 * @example
 * // Ruta para análisis autenticado (desde API por ID)
 * ```tsx
 * <Route path="/analysis/results/:id" element={<ResultsVisualization />} />
 * ```
 *
 * @example
 * // Uso con datos precargados (útil para testing)
 * ```tsx
 * <ResultsVisualization data={mockProcessedData} />
 * ```
 *
 * @see {@link useAnalysisEnrichment} Hook para enriquecimiento de datos
 * @see {@link ResultsSummary} Componente de resumen y métricas
 * @see {@link ResultsTabs} Componente de navegación por categorías
 * @see {@link ResultsFilters} Componente de filtros avanzados
 *
 * @author Accessibility Team
 * @version 2.0.0
 * @since 2024-11-09
 * @updated 2024-11-09 - Renombrado de AnalysisResults a ResultsVisualization para evitar conflicto con vista
 */

import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import { useAnalysisEnrichment } from '@/hooks/useAnalysisEnrichment';
import { ANONYMOUS_RESULTS_KEY } from '@/types/analysis-results.types';
import type { GatewayAnalysisResultItem, ProcessedAnalysisData } from '@/types/analysis.types';

import { ResultsExportButtons } from './ResultsExportButtons';
import type { FiltersState } from './ResultsFilters';
import { ResultsFilters } from './ResultsFilters';
import { ResultsSummary } from './ResultsSummary';
import type { TabType } from './ResultsTabs';
import { ResultsTabs } from './ResultsTabs';

/**
 * Props del componente ResultsVisualization
 */
export interface ResultsVisualizationProps {
  /** Datos procesados (opcional, útil para testing) */
  data?: ProcessedAnalysisData;
}

/**
 * Componente principal de visualización de resultados
 */
export function ResultsVisualization({ data: propData }: Readonly<ResultsVisualizationProps>) {
  const { t } = useTranslation();
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const [processedData, setProcessedData] = useState<ProcessedAnalysisData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Estado para tabs y filtros
  const [activeTab, setActiveTab] = useState<TabType>('violations');
  const [filters, setFilters] = useState<FiltersState>({
    impacts: [],
    tools: [],
    searchText: '',
  });

  // Determinar si es análisis anónimo o autenticado
  const isAnonymous = location.pathname.includes('/anonymous');

  // Cargar datos según el tipo de análisis
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        // Si se pasaron datos por props (útil para testing)
        if (propData) {
          setProcessedData(propData);
          setIsLoading(false);
          return;
        }

        // 🔄 PRIORIDAD 1: Intentar cargar desde sessionStorage (sobrevive a recargas)
        const sessionStorageKey = isAnonymous
          ? ANONYMOUS_RESULTS_KEY
          : `accessibility_results_${id}`;

        const cachedData = sessionStorage.getItem(sessionStorageKey);
        if (cachedData) {
          try {
            const parsed = JSON.parse(cachedData) as ProcessedAnalysisData;
            console.log(
              '✅ Datos cargados desde sessionStorage:',
              isAnonymous ? 'anónimo' : `ID ${id}`,
            );
            setProcessedData(parsed);
            setIsLoading(false);
            return;
          } catch {
            console.warn('⚠️ Error al parsear sessionStorage, continuando con otras fuentes...');
            sessionStorage.removeItem(sessionStorageKey);
          }
        }

        // 🔄 PRIORIDAD 2: Datos desde navigation state (análisis recién completado)
        const navigationData = location.state?.analysisData as ProcessedAnalysisData | undefined;
        if (navigationData) {
          console.log(
            '✅ Datos cargados desde navigation state:',
            isAnonymous ? 'anónimo' : `ID ${id}`,
          );
          setProcessedData(navigationData);

          // Guardar en sessionStorage para futuras recargas
          sessionStorage.setItem(sessionStorageKey, JSON.stringify(navigationData));
          setIsLoading(false);
          return;
        }

        // Análisis anónimo sin datos disponibles
        if (isAnonymous) {
          setError(
            t(
              'analysis.results.errors.noAnonymousResults',
              'Los resultados de análisis anónimos no están disponibles. Por favor, ejecuta un nuevo análisis.',
            ),
          );
          setIsLoading(false);
          return;
        }

        // Sin datos en ninguna fuente
        setError(
          t('analysis.results.errors.noData', 'No se encontraron datos de análisis disponibles'),
        );
        setIsLoading(false);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : t('analysis.results.errors.loadFailed', 'Error al cargar los resultados'),
        );
        setIsLoading(false);
      }
    };

    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isAnonymous, location.state, propData]);
  // Nota: 't' de useTranslation es estable y no requiere estar en las dependencias

  // Enriquecer datos
  const enrichmentResult = useAnalysisEnrichment(processedData);

  // Log del resultado final para debugging
  useEffect(() => {
    if (enrichmentResult) {
      console.log('🟡 ===== ResultsVisualization - Enrichment Result =====');
      console.log('✅ enrichedData disponible:', !!enrichmentResult.enrichedData);
      console.log('✅ impactChartData disponible:', !!enrichmentResult.impactChartData);
      console.log('✅ topIssuesChartData disponible:', !!enrichmentResult.topIssuesChartData);
      console.log('✅ hasData:', enrichmentResult.hasData);
      console.log('✅ hasMultipleTools:', enrichmentResult.hasMultipleTools);
      console.log('🟡 ===== Fin ResultsVisualization Log =====');
    }
  }, [enrichmentResult]);

  // Aplicar filtros a los errores según el tab activo
  const filteredErrors = useMemo(() => {
    if (!enrichmentResult?.enrichedData) return [];

    // Obtener errores del tab activo
    let errors: GatewayAnalysisResultItem[] = [];
    switch (activeTab) {
      case 'violations':
        errors = enrichmentResult.enrichedData.errorsByType.violations;
        break;
      case 'incomplete':
        errors = enrichmentResult.enrichedData.errorsByType.incomplete;
        break;
      case 'passes':
        errors = enrichmentResult.enrichedData.errorsByType.passes;
        break;
      case 'inapplicable':
        errors = enrichmentResult.enrichedData.errorsByType.inapplicable;
        break;
      default:
        errors = enrichmentResult.enrichedData.allErrors;
    }

    // Aplicar filtros
    let filtered = errors;

    // Filtro por impacto
    if (filters.impacts.length > 0) {
      filtered = filtered.filter(error => filters.impacts.includes(error.impact));
    }

    // Filtro por herramienta
    if (filters.tools.length > 0) {
      filtered = filtered.filter(error => filters.tools.includes(error.tool));
    }

    // Filtro por búsqueda de texto
    if (filters.searchText.trim()) {
      const searchLower = filters.searchText.toLowerCase();
      filtered = filtered.filter(
        error =>
          error.help.toLowerCase().includes(searchLower) ||
          error.id.toLowerCase().includes(searchLower),
      );
    }

    return filtered;
  }, [enrichmentResult, activeTab, filters]);

  // Estado de carga
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="mt-4 text-lg font-medium">
            {t('analysis.results.loading.title', 'Cargando resultados...')}
          </p>
          <p className="mt-2 text-sm text-gray-600">
            {t('analysis.results.loading.subtitle', 'Por favor espera un momento')}
          </p>
        </div>
      </div>
    );
  }

  // Estado de error
  if (error || !enrichmentResult) {
    return (
      <div className="container mx-auto py-8">
        <div className="rounded-lg border border-red-200 bg-red-50 p-6">
          <div className="flex gap-3">
            <svg
              className="h-6 w-6 flex-shrink-0 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <h3 className="font-semibold text-red-900">
                {t('analysis.results.error.title', 'Error')}
              </h3>
              <p className="mt-1 text-sm text-red-700">
                {error ||
                  t('analysis.results.error.message', 'No se pudieron cargar los resultados')}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6 flex gap-4">
          <button
            onClick={() => navigate('/analysis')}
            className="rounded-md bg-primary px-4 py-2 text-white hover:bg-primary/90"
          >
            {t('analysis.results.error.backButton', '← Volver a Análisis')}
          </button>
          <button
            onClick={() => globalThis.location.reload()}
            className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-50"
          >
            {t('analysis.results.error.retryButton', 'Reintentar')}
          </button>
        </div>
      </div>
    );
  }

  const { enrichedData } = enrichmentResult;

  // Render principal
  return (
    <div className="container mx-auto py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {t('analysis.results.title', 'Resultados del Análisis')}
            </h1>
            <p className="mt-2 text-gray-600">
              {isAnonymous
                ? t('analysis.results.subtitle.anonymous', 'Análisis anónimo (temporal)')
                : t('analysis.results.subtitle.authenticated', 'Análisis #{{id}}', {
                    id: enrichedData.analysisId,
                  })}
            </p>
          </div>
          <div className="flex items-center gap-4">
            {/* Botones de exportación */}
            <ResultsExportButtons enrichedData={enrichedData} />

            {/* Botón volver */}
            <button
              onClick={() => navigate('/analysis')}
              className="rounded-md border border-gray-300 px-4 py-2 hover:bg-gray-50"
              aria-label={t('analysis.results.backButton.aria', 'Volver a la página de análisis')}
            >
              <svg
                className="mr-2 inline-block h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </svg>
              {t('analysis.results.backButton.text', 'Volver')}
            </button>
          </div>
        </div>
      </div>

      {/* Metadata */}
      <div className="mb-8 rounded-lg border bg-card p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              {t('analysis.results.metadata.inputType', 'Tipo de entrada')}
            </p>
            <p className="mt-1 text-lg font-semibold capitalize">
              {t(
                `analysis.results.inputTypes.${enrichedData.metadata.inputType}`,
                enrichedData.metadata.inputType,
              )}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              {t('analysis.results.metadata.tool', 'Herramienta')}
            </p>
            <p className="mt-1 text-lg font-semibold capitalize">
              {enrichedData.metadata.tool === 'both'
                ? t('analysis.results.tools.both', 'Ambas')
                : t(
                    `analysis.results.tools.${enrichedData.metadata.tool}`,
                    enrichedData.metadata.tool,
                  )}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              {t('analysis.results.metadata.duration', 'Duración')}
            </p>
            <p className="mt-1 text-lg font-semibold">
              {t('analysis.results.metadata.durationValue', '{{duration}}ms', {
                duration: enrichedData.metadata.duration,
              })}
            </p>
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">
              {t('analysis.results.metadata.score', 'Score')}
            </p>
            <p className="mt-1 text-lg font-semibold">
              {t('analysis.results.metadata.scoreValue', '{{score}}/100', {
                score: enrichedData.metrics.accessibilityScore,
              })}
            </p>
          </div>
        </div>
      </div>

      {/* Componentes de visualización */}
      <div className="space-y-8">
        {/* Resumen con gráficos */}
        <ResultsSummary
          enrichedData={enrichedData}
          impactChartData={enrichmentResult.impactChartData}
          topIssuesChartData={enrichmentResult.topIssuesChartData}
          hasMultipleTools={enrichmentResult.hasMultipleTools}
        />

        {/* Filtros */}
        <ResultsFilters
          onFilterChange={setFilters}
          totalItems={enrichedData.errorsByType[activeTab].length}
          filteredItems={filteredErrors.length}
        />

        {/* Tabs con errores agrupados */}
        <ResultsTabs
          violations={
            filters.impacts.length > 0 || filters.tools.length > 0 || filters.searchText
              ? filteredErrors
              : enrichedData.errorsByType.violations
          }
          incomplete={enrichedData.errorsByType.incomplete}
          passes={enrichedData.errorsByType.passes}
          inapplicable={enrichedData.errorsByType.inapplicable}
          defaultTab="violations"
          onTabChange={setActiveTab}
        />

        {/* Debug info (temporal) */}
        <details className="rounded-lg border bg-gray-100 p-4">
          <summary className="cursor-pointer font-semibold">
            {t('analysis.results.debug.title', 'Ver datos enriquecidos (Debug)')}
          </summary>
          <pre className="mt-4 overflow-auto text-xs">
            {JSON.stringify(enrichedData.metrics, null, 2)}
          </pre>
        </details>
      </div>
    </div>
  );
}

export default ResultsVisualization;
