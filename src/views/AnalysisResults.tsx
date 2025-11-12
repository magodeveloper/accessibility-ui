/**
 * @fileoverview Vista Principal de Resultados de Análisis de Accesibilidad
 *
 * @description
 * Vista responsable ÚNICAMENTE de la carga de datos de análisis (data fetching).
 * Delega toda la UI y orquestación al componente AnalysisResultsForm.
 *
 * **Responsabilidades:**
 * - 🔄 Detectar origen de datos (realtime/session/fetch)
 * - 📥 Cargar datos desde navigation state, sessionStorage o API
 * - 🔄 Convertir datos a formato ProcessedAnalysisData
 * - ⚠️ Manejar estados de loading y error
 * - ➡️ Delegar rendering a AnalysisResultsForm
 *
 * **Arquitectura (3 capas):**
 * ```
 * AnalysisResults.tsx (Vista - data fetching) ← ESTE ARCHIVO
 *   └── AnalysisResultsForm.tsx (Orquestador - enriquecimiento + distribución)
 *       ├── ResultsHeader
 *       ├── StatisticsPanel
 *       ├── ResultsExportButtons
 *       ├── ResultsSummary
 *       ├── ResultsFilters
 *       └── ResultsTabs
 * ```
 */

// ✅ Imports MUI para data fetching layer
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useMemo } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';

import { AnalysisResultsForm } from '@/components/analysis';
import { MainLayout } from '@/components/MainLayout';
import { useAnalysisById } from '@/hooks/useAnalysis';
import { ANONYMOUS_RESULTS_KEY } from '@/types/analysis-results.types';
import type { ProcessedAnalysisData, CompleteAnalysis } from '@/types/analysis.types';

/**
 * ✨ FUNCIÓN CLAVE: Convierte CompleteAnalysis (historial) a ProcessedAnalysisData
 * para que AnalysisResultsForm pueda manejar todos los flujos homogéneamente
 */
const convertCompleteToProcessed = (analysis: CompleteAnalysis): ProcessedAnalysisData | null => {
  // Validación básica
  if (!analysis) {
    console.error('❌ convertCompleteToProcessed: analysis es null o undefined');
    return null;
  }

  let processedData: ProcessedAnalysisData | null = null;

  // CASO 1: Si existe resultJson, parsearlo y validar estructura completa
  if (analysis.resultJson) {
    try {
      const parsedData = JSON.parse(analysis.resultJson) as ProcessedAnalysisData;

      console.log('✅ resultJson parseado exitosamente');
      console.log('🔍 Validando estructura del processedData parseado:', {
        hasMetadata: !!parsedData.metadata,
        hasCombinedStats: !!parsedData.combinedStats,
        hasErrorsByType: !!parsedData.errorsByType,
        hasAllErrors: !!parsedData.allErrors,
        hasAnalysisId: !!parsedData.analysisId,
        hasTimestamp: !!parsedData.timestamp,
      });

      // Validar que tenga TODAS las propiedades requeridas
      const isValidStructure =
        parsedData.metadata &&
        parsedData.combinedStats &&
        parsedData.errorsByType &&
        parsedData.allErrors &&
        parsedData.errorsByImpact &&
        parsedData.errorsByWCAG;

      if (isValidStructure) {
        console.log('✅ resultJson válido con estructura completa');
        // Asegurar que tenga analysisId y timestamp
        processedData = {
          ...parsedData,
          analysisId: parsedData.analysisId || analysis.id,
          timestamp: parsedData.timestamp || analysis.dateAnalysis,
          isAnonymous: false,
        };
        return processedData;
      } else {
        console.warn('⚠️ resultJson no tiene estructura completa, reconstruyendo desde results');
      }
    } catch (error) {
      console.warn('⚠️ Error al parsear resultJson, reconstruyendo desde results:', error);
    }
  }

  // CASO 2: Reconstruir ProcessedAnalysisData desde CompleteAnalysis.results
  console.log('🔄 Reconstruyendo ProcessedAnalysisData desde CompleteAnalysis');
  console.log('📊 analysis.results?.length:', analysis.results?.length);
  console.log('📊 analysis.toolUsed:', analysis.toolUsed);
  console.log('📊 analysis.axeViolations:', analysis.axeViolations);
  console.log('📊 analysis.eaViolations:', analysis.eaViolations);

  // Convertir tool string a formato gateway
  const toolMap: Record<string, 'axe-core' | 'equal-access' | 'both'> = {
    axecore: 'axe-core',
    'axe-core': 'axe-core',
    equalaccess: 'equal-access',
    'equal-access': 'equal-access',
    both: 'both',
  };

  const tool = toolMap[analysis.toolUsed] || 'axe-core';

  // Reconstruir metadata desde los datos del análisis
  const metadata: ProcessedAnalysisData['metadata'] = {
    inputType: analysis.contentType === 'url' ? 'url' : 'html',
    value: analysis.sourceUrl || analysis.contentInput || '',
    tool,
    duration: analysis.durationMs || 0,
  };

  // ✅ CRÍTICO: Agregar stats de herramientas SIEMPRE basándonos en tool usado
  // Esto asegura que todos los componentes tengan los datos necesarios
  if (tool === 'axe-core' || tool === 'both') {
    metadata['axe-core'] = {
      violations: analysis.axeViolations ?? 0,
      needsReview: analysis.axeNeedsReview ?? 0,
      recommendations: analysis.axeRecommendations ?? 0,
      passes: analysis.axePasses ?? 0,
      incomplete: analysis.axeIncomplete ?? 0,
      inapplicable: analysis.axeInapplicable ?? 0,
    };
    console.log('✅ metadata["axe-core"] agregado:', metadata['axe-core']);
  }

  if (tool === 'equal-access' || tool === 'both') {
    metadata['equal-access'] = {
      violations: analysis.eaViolations ?? 0,
      needsReview: analysis.eaNeedsReview ?? 0,
      recommendations: analysis.eaRecommendations ?? 0,
      passes: analysis.eaPasses ?? 0,
      incomplete: analysis.eaIncomplete ?? 0,
      inapplicable: analysis.eaInapplicable ?? 0,
    };
    console.log('✅ metadata["equal-access"] agregado:', metadata['equal-access']);
  }

  // Reconstruir allErrors desde results (esto es una aproximación)
  // ✅ Manejar caso de results vacío
  const allErrors: ProcessedAnalysisData['allErrors'] = analysis.results?.length
    ? analysis.results.flatMap(result =>
        result.errors.map(error => ({
          id: error.errorCode,
          tool: tool === 'both' ? 'axe-core' : tool,
          type: result.level as
            | 'violation'
            | 'needsReview'
            | 'recommendation'
            | 'pass'
            | 'incomplete'
            | 'inapplicable',
          impact: result.severity as 'critical' | 'serious' | 'moderate' | 'minor',
          help: result.description,
          helpUrl: '',
          nodes: [
            {
              target: [error.location],
              html: error.location,
              failureSummary: error.description,
            },
          ],
          wcag: {
            version: analysis.wcagVersion as '2.0' | '2.1' | '2.2',
            level: analysis.wcagLevel as 'A' | 'AA' | 'AAA',
            criterion: result.wcagCriterion,
          },
        })),
      )
    : []; // Array vacío si no hay results

  // Agrupar errores por tipo
  const errorsByType: ProcessedAnalysisData['errorsByType'] = {
    violations: allErrors.filter(e => e.type === 'violation'),
    needsReview: allErrors.filter(e => e.type === 'needsReview'),
    recommendations: allErrors.filter(e => e.type === 'recommendation'),
    passes: allErrors.filter(e => e.type === 'pass'),
    incomplete: allErrors.filter(e => e.type === 'incomplete'),
    inapplicable: allErrors.filter(e => e.type === 'inapplicable'),
  };

  // Agrupar por impacto
  const errorsByImpact: ProcessedAnalysisData['errorsByImpact'] = {
    critical: allErrors.filter(e => e.impact === 'critical'),
    serious: allErrors.filter(e => e.impact === 'serious'),
    moderate: allErrors.filter(e => e.impact === 'moderate'),
    minor: allErrors.filter(e => e.impact === 'minor'),
  };

  // Agrupar por WCAG (agrupar errores por criterio WCAG)
  const errorsByWCAG: ProcessedAnalysisData['errorsByWCAG'] = {};
  for (const error of allErrors) {
    const criterion = error.wcag?.criterion || 'unknown';
    if (!errorsByWCAG[criterion]) {
      errorsByWCAG[criterion] = [];
    }
    errorsByWCAG[criterion].push(error);
  }

  // Stats combinadas
  const combinedStats = {
    total: {
      violations: errorsByType.violations.length,
      needsReview: errorsByType.needsReview.length,
      recommendations: errorsByType.recommendations.length,
      passes: errorsByType.passes.length,
      incomplete: errorsByType.incomplete.length,
      inapplicable: errorsByType.inapplicable.length,
    },
    byTool: {
      'axe-core': metadata['axe-core'] || undefined,
      'equal-access': metadata['equal-access'] || undefined,
    },
  };

  console.log('✅ ProcessedAnalysisData construido:', {
    hasMetadata: !!metadata,
    hasCombinedStats: !!combinedStats,
    hasErrorsByType: !!errorsByType,
    hasErrorsByImpact: !!errorsByImpact,
    hasErrorsByWCAG: !!errorsByWCAG,
    allErrorsCount: allErrors.length,
    hasAxeMetadata: !!metadata['axe-core'],
    hasIbmMetadata: !!metadata['equal-access'],
    toolUsed: metadata.tool,
  });

  const finalData: ProcessedAnalysisData = {
    metadata,
    combinedStats,
    errorsByType,
    errorsByImpact,
    errorsByWCAG,
    allErrors,
    analysisId: analysis.id,
    isAnonymous: false,
    persistence: null,
    requestId: `hist-${analysis.id}`,
    timestamp: analysis.dateAnalysis,
  };

  console.log('📦 Estructura final de ProcessedAnalysisData para historial:', {
    metadata: finalData.metadata,
    'metadata[axe-core]': finalData.metadata['axe-core'],
    'metadata[equal-access]': finalData.metadata['equal-access'],
    combinedStatsTotal: finalData.combinedStats.total,
    combinedStatsByTool: finalData.combinedStats.byTool,
    errorsByTypeKeys: Object.keys(finalData.errorsByType),
    violationsCount: finalData.errorsByType.violations.length,
    incompleteCount: finalData.errorsByType.incomplete.length,
    passesCount: finalData.errorsByType.passes.length,
    inapplicableCount: finalData.errorsByType.inapplicable.length,
  });

  return finalData;
};

const AnalysisResults = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Detectar origen de los datos
  const isRealTimeFlow = id === 'new';
  const locationState = location.state as {
    analysisData?: ProcessedAnalysisData;
    fromRealTime?: boolean;
    isAnonymous?: boolean;
    analysisId?: number;
  } | null;

  // Hook para fetch (solo si NO es flujo tiempo real)
  const {
    data: fetchedData,
    isLoading: isFetching,
    error: fetchError,
  } = useAnalysisById(isRealTimeFlow ? null : Number(id), !isRealTimeFlow);

  // useMemo para procesar datos según origen (evita cascading renders)
  const { displayData, dataSource } = useMemo(() => {
    // CASO 1: Flujo tiempo real con state (autenticado o anónimo)
    if (isRealTimeFlow && locationState?.analysisData) {
      console.log('🟢 Flujo TIEMPO REAL - Usando state de navegación');
      return { displayData: locationState.analysisData, dataSource: 'realtime' as const };
    }

    // CASO 2: Flujo tiempo real SIN state (F5 reload) - intentar recuperar de sessionStorage
    if (isRealTimeFlow && !locationState?.analysisData) {
      console.log('⚠️ Flujo TIEMPO REAL sin state - Buscando en sessionStorage');

      const cachedData = sessionStorage.getItem(ANONYMOUS_RESULTS_KEY);
      if (cachedData) {
        try {
          const parsedData = JSON.parse(cachedData) as ProcessedAnalysisData;
          console.log('✅ Recuperado de sessionStorage (anónimo)');
          return { displayData: parsedData, dataSource: 'session' as const };
        } catch (error) {
          console.error('❌ Error al parsear sessionStorage:', error);
        }
      }

      console.log('❌ No hay datos en state ni en sessionStorage');
      return { displayData: null, dataSource: null };
    }

    // CASO 3: Flujo historial - convertir CompleteAnalysis a ProcessedAnalysisData
    if (!isRealTimeFlow && fetchedData?.analysis) {
      console.log('🔵 Flujo HISTORIAL - Convirtiendo CompleteAnalysis a ProcessedAnalysisData');
      const processedData = convertCompleteToProcessed(fetchedData.analysis);

      console.log('🔍 processedData después de conversión:', {
        isNull: processedData === null,
        hasMetadata: processedData?.metadata !== undefined,
        hasAxeMetadata: processedData?.metadata?.['axe-core'] !== undefined,
        hasIbmMetadata: processedData?.metadata?.['equal-access'] !== undefined,
        hasCombinedStats: processedData?.combinedStats !== undefined,
        hasErrorsByType: processedData?.errorsByType !== undefined,
        toolUsed: processedData?.metadata?.tool,
        metadata: processedData?.metadata,
        'metadata[axe-core]': processedData?.metadata?.['axe-core'],
        'metadata[equal-access]': processedData?.metadata?.['equal-access'],
      });

      if (processedData) {
        console.log('✅ Conversión exitosa - Datos completos para AnalysisResultsForm');
        return { displayData: processedData, dataSource: 'fetch' as const };
      } else {
        console.error('❌ Error al convertir CompleteAnalysis');
        return { displayData: null, dataSource: null };
      }
    }

    return { displayData: null, dataSource: null };
  }, [isRealTimeFlow, locationState, fetchedData]);

  // Loading state
  if (isFetching || (!displayData && dataSource === null)) {
    return (
      <MainLayout>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
            <CircularProgress size={60} />
          </Box>
        </Container>
      </MainLayout>
    );
  }

  // Error state
  if ((fetchError && !isRealTimeFlow) || !displayData) {
    return (
      <MainLayout>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Alert severity="error" sx={{ mb: 3 }}>
            <Typography>
              {isRealTimeFlow
                ? 'No se encontraron datos del análisis. Por favor, realiza un nuevo análisis.'
                : 'Error al cargar el análisis desde el historial'}
            </Typography>
          </Alert>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate(isRealTimeFlow ? '/analysis' : '/history')}
          >
            {isRealTimeFlow ? 'Volver a Análisis' : 'Volver al Historial'}
          </Button>
        </Container>
      </MainLayout>
    );
  }

  // ✅ Render unificado: SIEMPRE usa AnalysisResultsForm (3 flujos homogéneos)
  return (
    <MainLayout>
      <AnalysisResultsForm data={displayData} />
    </MainLayout>
  );
};

export default AnalysisResults;
