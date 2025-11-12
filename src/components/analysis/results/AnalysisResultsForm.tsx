/**
 * @fileoverview Componente Orquestador de Resultados de Análisis de Accesibilidad
 *
 * @module components/analysis/results/AnalysisResultsForm
 *
 * @description
 * Componente orquestador que gestiona la visualización completa de resultados de análisis.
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
 * **Arquitectura:**
 * ```
 * AnalysisResults.tsx (Vista - data fetching)
 *   └── AnalysisResultsForm.tsx (Orquestador - enriquecimiento + distribución)
 *       ├── ResultsHeader (Header + breadcrumbs)
 *       ├── StatisticsPanel (Métricas generales)
 *       ├── ResultsExportButtons (Exportación)
 *       ├── ResultsSummary (Gráficos)
 *       ├── ResultsFilters (Filtros)
 *       └── ResultsTabs (Tabs + grupos de errores)
 * ```
 *
 * @author Accessibility Team
 * @version 3.0.0
 * @since 2024-11-09
 * @updated 2025-11-11 - Renombrado de ResultsVisualization a AnalysisResultsForm
 */

import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import HomeIcon from '@mui/icons-material/Home';
import RefreshIcon from '@mui/icons-material/Refresh';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  CircularProgress,
  Container,
  Paper,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import { useAnalysisEnrichment } from '@/hooks/useAnalysisEnrichment';
import { ANONYMOUS_RESULTS_KEY } from '@/types/analysis-results.types';
import type { GatewayAnalysisResultItem, ProcessedAnalysisData } from '@/types/analysis.types';

import { ResultsExportButtons } from './ResultsExportButtons';
import type { FiltersState } from './ResultsFilters';
import { ResultsFilters } from './ResultsFilters';
import { ResultsHeader } from './ResultsHeader';
import { ResultsSummary } from './ResultsSummary';
import type { TabType } from './ResultsTabs';
import { ResultsTabs } from './ResultsTabs';
import { StatisticsPanel } from './StatisticsPanel';

/**
 * Props del componente AnalysisResultsForm
 */
export interface AnalysisResultsFormProps {
  /** Datos procesados (opcional, útil para testing) */
  data?: ProcessedAnalysisData;
}

/**
 * Componente orquestador de visualización de resultados
 */
export function AnalysisResultsForm({ data: propData }: Readonly<AnalysisResultsFormProps>) {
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
      <Box
        sx={{
          display: 'flex',
          minHeight: '100vh',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box sx={{ textAlign: 'center' }}>
          <CircularProgress size={48} thickness={4} />
          <Typography variant="body1" fontWeight="medium" sx={{ mt: 2 }}>
            {t('analysis.results.loading.title', 'Cargando resultados...')}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
            {t('analysis.results.loading.subtitle', 'Por favor espera un momento')}
          </Typography>
        </Box>
      </Box>
    );
  }

  // Estado de error
  if (error || !enrichmentResult) {
    return (
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Alert
          severity="error"
          icon={<ErrorOutlineIcon fontSize="inherit" />}
          sx={{
            border: 1,
            borderColor: 'error.main',
            bgcolor: 'error.50',
          }}
        >
          <AlertTitle sx={{ fontWeight: 'semibold' }}>
            {t('analysis.results.error.title', 'Error')}
          </AlertTitle>
          <Typography variant="body2">
            {error || t('analysis.results.error.message', 'No se pudieron cargar los resultados')}
          </Typography>
        </Alert>

        <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
          <Button
            variant="contained"
            startIcon={<HomeIcon />}
            onClick={() => navigate('/analysis')}
          >
            {t('analysis.results.error.backButton', '← Volver a Análisis')}
          </Button>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => globalThis.location.reload()}
          >
            {t('analysis.results.error.retryButton', 'Reintentar')}
          </Button>
        </Box>
      </Container>
    );
  }

  const { enrichedData } = enrichmentResult;

  // Determinar fuente de datos para ResultsHeader
  const dataSource: 'realtime' | 'session' | 'fetch' = isAnonymous ? 'realtime' : 'fetch';

  // Render principal
  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Header con breadcrumbs y metadata */}
      <ResultsHeader
        analysisId={enrichedData.analysisId}
        sourceUrl={enrichedData.metadata.value}
        dateAnalysis={enrichedData.timestamp}
        toolUsed={enrichedData.metadata.tool}
        durationMs={enrichedData.metadata.duration}
        dataSource={dataSource}
        isAnonymous={isAnonymous}
      />

      {/* Panel de estadísticas generales */}
      <Box sx={{ mb: 4 }}>
        <StatisticsPanel
          dateAnalysis={enrichedData.timestamp}
          sourceUrl={enrichedData.metadata.value}
          toolUsed={enrichedData.metadata.tool}
          durationMs={enrichedData.metadata.duration}
          wcagVersion="2.1"
          wcagLevel="AA"
          status="completed"
          summaryResult={`${enrichedData.combinedStats.total.violations} violaciones, ${enrichedData.combinedStats.total.passes} pasados`}
          axeMetrics={{
            violations:
              enrichedData.metadata['axe-core']?.violations ||
              enrichedData.errorsByType.violations.filter(e => e.tool === 'axe-core').length,
            needsReview:
              enrichedData.metadata['axe-core']?.needsReview ||
              enrichedData.errorsByType.incomplete.filter(e => e.tool === 'axe-core').length,
            passes:
              enrichedData.metadata['axe-core']?.passes ||
              enrichedData.errorsByType.passes.filter(e => e.tool === 'axe-core').length,
            incomplete:
              enrichedData.metadata['axe-core']?.incomplete ||
              enrichedData.errorsByType.inapplicable.filter(e => e.tool === 'axe-core').length,
          }}
          eaMetrics={{
            violations:
              enrichedData.metadata['equal-access']?.violations ||
              enrichedData.errorsByType.violations.filter(e => e.tool === 'equal-access').length,
            needsReview:
              enrichedData.metadata['equal-access']?.needsReview ||
              enrichedData.errorsByType.incomplete.filter(e => e.tool === 'equal-access').length,
            passes:
              enrichedData.metadata['equal-access']?.passes ||
              enrichedData.errorsByType.passes.filter(e => e.tool === 'equal-access').length,
            incomplete:
              enrichedData.metadata['equal-access']?.incomplete ||
              enrichedData.errorsByType.inapplicable.filter(e => e.tool === 'equal-access').length,
          }}
        />
      </Box>

      {/* Botones de exportación */}
      <Box sx={{ mb: 4, display: 'flex', justifyContent: 'flex-end' }}>
        <ResultsExportButtons enrichedData={enrichedData} />
      </Box>

      {/* Componentes de visualización */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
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
        <Paper
          component="details"
          elevation={0}
          sx={{
            border: 1,
            borderColor: 'divider',
            bgcolor: 'grey.100',
            p: 2,
          }}
        >
          <Box
            component="summary"
            sx={{
              cursor: 'pointer',
              fontWeight: 'semibold',
            }}
          >
            {t('analysis.results.debug.title', 'Ver datos enriquecidos (Debug)')}
          </Box>
          <Box
            component="pre"
            sx={{
              mt: 2,
              overflow: 'auto',
              fontSize: '0.75rem',
            }}
          >
            {JSON.stringify(enrichedData.metrics, null, 2)}
          </Box>
        </Paper>
      </Box>
    </Container>
  );
}

export default AnalysisResultsForm;
