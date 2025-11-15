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
import AssessmentIcon from '@mui/icons-material/Assessment';
import BarChartIcon from '@mui/icons-material/BarChart';
import HomeIcon from '@mui/icons-material/Home';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useMemo } from 'react';
import { useParams, useLocation } from 'react-router-dom';

import { AnalysisResultsForm } from '@/components/analysis';
import { AppBreadcrumbs } from '@/components/Breadcrumbs';
import { MainLayout } from '@/components/MainLayout';
import { useAnalysisById } from '@/hooks/useAnalysis';
import type { BreadcrumbItem } from '@/hooks/useBreadcrumbs';
import { ANONYMOUS_RESULTS_KEY } from '@/types/analysis-results.types';
import type { ProcessedAnalysisData, CompleteAnalysis } from '@/types/analysis.types';
import { getWcagCriterionFromRuleId } from '@/utils/wcag-mapping';

/**
 * Enriquece los datos con criterios WCAG si faltan
 */
const enrichWcagCriteria = (data: ProcessedAnalysisData): ProcessedAnalysisData => {
  console.log('🔧 Enriqueciendo criterios WCAG en datos del historial...');

  // Enriquecer allErrors
  const enrichedAllErrors = data.allErrors.map(item => {
    if (
      !item.wcag.criterion ||
      item.wcag.criterion === 'N/A' ||
      item.wcag.criterion === 'unknown'
    ) {
      const mappedCriterion = getWcagCriterionFromRuleId(item.id);
      if (mappedCriterion) {
        console.log(`  ✅ Mapeado: ${item.id} → ${mappedCriterion}`);
        return {
          ...item,
          wcag: {
            ...item.wcag,
            criterion: mappedCriterion,
          },
        };
      }
    }
    return item;
  });

  // Re-agrupar errores por criterio WCAG con los datos enriquecidos
  const errorsByWCAG: Record<string, typeof enrichedAllErrors> = {};
  for (const item of enrichedAllErrors) {
    const criterion = item.wcag.criterion ?? 'unknown';
    if (!errorsByWCAG[criterion]) {
      errorsByWCAG[criterion] = [];
    }
    errorsByWCAG[criterion].push(item);
  }

  console.log(
    '✅ Enriquecimiento completado. Criterios WCAG:',
    Object.keys(errorsByWCAG).filter(k => k !== 'unknown').length,
  );

  return {
    ...data,
    allErrors: enrichedAllErrors,
    errorsByWCAG,
    errorsByType: {
      violations: enrichedAllErrors.filter(item => item.type === 'violation'),
      needsReview: enrichedAllErrors.filter(item => item.type === 'needsReview'),
      recommendations: enrichedAllErrors.filter(item => item.type === 'recommendation'),
      passes: enrichedAllErrors.filter(item => item.type === 'pass'),
      incomplete: enrichedAllErrors.filter(item => item.type === 'incomplete'),
      inapplicable: enrichedAllErrors.filter(item => item.type === 'inapplicable'),
    },
    errorsByImpact: {
      critical: enrichedAllErrors.filter(item => item.impact === 'critical'),
      serious: enrichedAllErrors.filter(item => item.impact === 'serious'),
      moderate: enrichedAllErrors.filter(item => item.impact === 'moderate'),
      minor: enrichedAllErrors.filter(item => item.impact === 'minor'),
    },
  };
};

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
      const validation = {
        hasMetadata: !!parsedData.metadata,
        hasCombinedStats: !!parsedData.combinedStats,
        hasErrorsByType: !!parsedData.errorsByType,
        hasAllErrors: !!parsedData.allErrors,
        hasErrorsByImpact: !!parsedData.errorsByImpact,
        hasErrorsByWCAG: !!parsedData.errorsByWCAG,
        hasAnalysisId: !!parsedData.analysisId,
        hasTimestamp: !!parsedData.timestamp,
      };
      console.log('🔍 Validando estructura del processedData parseado:', validation);

      // Validar que tenga TODAS las propiedades requeridas
      const isValidStructure =
        parsedData.metadata &&
        parsedData.combinedStats &&
        parsedData.errorsByType &&
        parsedData.allErrors &&
        parsedData.errorsByImpact &&
        parsedData.errorsByWCAG;

      if (isValidStructure) {
        console.log('✅ resultJson válido con estructura completa - ENRIQUECIENDO Y USANDO DATOS');
        // Asegurar que tenga analysisId y timestamp
        const baseData = {
          ...parsedData,
          analysisId: parsedData.analysisId || analysis.id,
          timestamp: parsedData.timestamp || analysis.dateAnalysis,
          isAnonymous: false,
        };
        // Enriquecer con criterios WCAG
        processedData = enrichWcagCriteria(baseData);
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
  console.log('📊 analysis.results (primeros 3):', analysis.results?.slice(0, 3));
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

  // Función auxiliar para mapear severity de BD a impact del sistema
  const mapSeverityToImpact = (
    severity: string | undefined,
  ): 'critical' | 'serious' | 'moderate' | 'minor' => {
    const severityMap: Record<string, 'critical' | 'serious' | 'moderate' | 'minor'> = {
      CRITICAL: 'critical',
      HIGH: 'serious',
      MEDIUM: 'moderate',
      LOW: 'minor',
      // Mapeo legacy por si acaso
      critical: 'critical',
      serious: 'serious',
      moderate: 'moderate',
      minor: 'minor',
    };
    return severityMap[severity?.toUpperCase() || ''] || 'minor';
  };

  // ✅ NUEVO: Detectar herramienta desde el errorCode
  // IBM Equal Access usa códigos con GUIONES BAJOS: element_tabbable_unobscured, style_color_misuse
  // También: WCAG20_*, RPT_*, IBMA_*, Rpt_*, HAAC_*
  // axe-core usa códigos con GUIONES: aria-input-field-name, color-contrast, html-has-lang
  let detectionCount = 0;
  const detectToolFromErrorCode = (errorCode: string): 'axe-core' | 'equal-access' => {
    // Estrategia: IBM usa guiones bajos (_), axe-core usa guiones (-)
    // Si tiene guiones bajos O empieza con prefijos conocidos de IBM → equal-access
    const ibmPatterns = /^(WCAG\d+_|RPT_|IBMA_|Rpt_|HAAC_)|_/i;
    const detected = ibmPatterns.test(errorCode) ? 'equal-access' : 'axe-core';

    // DEBUG: Log primeros 10 errores para verificar detección
    if (detectionCount < 10) {
      console.log(`  🔍 Detecting [${detectionCount + 1}]: "${errorCode}" → ${detected}`);
      detectionCount++;
    }

    return detected;
  };

  // Reconstruir allErrors desde results (esto es una aproximación)
  // ✅ Manejar caso de results vacío
  const allErrors: ProcessedAnalysisData['allErrors'] = analysis.results?.length
    ? analysis.results.flatMap(result =>
        result.errors.map(error => ({
          id: error.errorCode,
          tool: tool === 'both' ? detectToolFromErrorCode(error.errorCode) : tool,
          type: result.level as
            | 'violation'
            | 'needsReview'
            | 'recommendation'
            | 'pass'
            | 'incomplete'
            | 'inapplicable',
          impact: mapSeverityToImpact(result.severity),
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

  // ✅ DEBUG: Verificar detección de herramientas
  const toolCounts = allErrors.reduce(
    (acc, err) => {
      acc[err.tool] = (acc[err.tool] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );
  console.log('🔧 [TOOL DETECTION] Tool distribution in allErrors:', toolCounts);
  console.log(
    '🔧 [TOOL DETECTION] Sample error codes:',
    allErrors.slice(0, 10).map(e => ({ code: e.id, tool: e.tool })),
  );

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

  console.log('📊 errorsByImpact counts:', {
    critical: errorsByImpact.critical.length,
    serious: errorsByImpact.serious.length,
    moderate: errorsByImpact.moderate.length,
    minor: errorsByImpact.minor.length,
    totalInAllErrors: allErrors.length,
    sampleImpacts: allErrors.slice(0, 5).map(e => e.impact),
  });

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
      console.log('🔧 Aplicando enriquecimiento WCAG al flujo de tiempo real...');
      const enrichedData = enrichWcagCriteria(locationState.analysisData);
      console.log('✅ Enriquecimiento aplicado al flujo de tiempo real');
      return { displayData: enrichedData, dataSource: 'realtime' as const };
    }

    // CASO 2: Flujo tiempo real SIN state (F5 reload) - intentar recuperar de sessionStorage
    if (isRealTimeFlow && !locationState?.analysisData) {
      console.log('⚠️ Flujo TIEMPO REAL sin state - Buscando en sessionStorage');

      const cachedData = sessionStorage.getItem(ANONYMOUS_RESULTS_KEY);
      if (cachedData) {
        try {
          const parsedData = JSON.parse(cachedData) as ProcessedAnalysisData;
          console.log('✅ Recuperado de sessionStorage (anónimo)');
          console.log('🔧 Aplicando enriquecimiento WCAG a datos de sessionStorage...');
          const enrichedData = enrichWcagCriteria(parsedData);
          console.log('✅ Enriquecimiento aplicado a sessionStorage');
          return { displayData: enrichedData, dataSource: 'session' as const };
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

  // Breadcrumbs personalizados para la página de resultados
  const breadcrumbItems: BreadcrumbItem[] = useMemo(() => {
    const items: BreadcrumbItem[] = [
      {
        label: 'Inicio',
        path: '/',
        icon: <HomeIcon />,
      },
      {
        label: 'Análisis',
        path: '/analysis',
        icon: <BarChartIcon />,
      },
      {
        label: 'Resultados del Análisis',
        path: undefined,
        icon: <AssessmentIcon />,
        disabled: true,
      },
    ];

    return items;
  }, []);

  // Loading state
  if (isFetching || (!displayData && dataSource === null)) {
    return (
      <MainLayout>
        <AppBreadcrumbs customItems={breadcrumbItems} />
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
        <AppBreadcrumbs customItems={breadcrumbItems} />
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Alert severity="error" sx={{ mb: 3 }}>
            <Typography>
              {isRealTimeFlow
                ? 'No se encontraron datos del análisis. Por favor, realiza un nuevo análisis.'
                : 'Error al cargar el análisis desde el historial'}
            </Typography>
          </Alert>
        </Container>
      </MainLayout>
    );
  }

  // ✅ Render unificado: SIEMPRE usa AnalysisResultsForm (3 flujos homogéneos)
  return (
    <MainLayout>
      <AppBreadcrumbs customItems={breadcrumbItems} />
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <AnalysisResultsForm data={displayData} />
      </Container>
    </MainLayout>
  );
};

export default AnalysisResults;
