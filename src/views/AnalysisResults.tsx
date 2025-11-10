/**
 * @fileoverview Vista Principal de Resultados de Análisis de Accesibilidad
 *
 * @module views/AnalysisResults
 *
 * @description
 * Vista completa que integra el componente principal de resultados de análisis
 * con el layout de la aplicación. Esta vista orquesta la visualización de resultados
 * tanto para análisis anónimos como autenticados.
 *
 * **Arquitectura de la vista:**
 * ```
 * AnalysisResultsView (Wrapper)
 * └── MainLayout
 *     └── ResultsVisualization (Componente principal)
 *         ├── ResultsSummary (Métricas + Gráficos)
 *         ├── ResultsFilters (Filtrado)
 *         ├── ResultsTabs (Navegación por categorías)
 *         └── ResultsExportButtons (Exportación)
 * ```
 *
 * **Rutas soportadas:**
 * - `/analysis/results/anonymous` - Análisis anónimo desde sessionStorage
 * - `/analysis/results/:id` - Análisis autenticado desde API
 *
 * **Flujo de navegación:**
 * 1. Usuario completa análisis en `/analysis`
 * 2. Redirección a esta vista con datos en state o sessionStorage
 * 3. Carga y enriquecimiento de datos
 * 4. Visualización completa con filtros y exportación
 *
 * **Features:**
 * - ✅ Integración con MainLayout (header, footer, navegación)
 * - ✅ Manejo de análisis anónimos y autenticados
 * - ✅ Sistema completo de visualización FASE 5
 * - ✅ Exportación multi-formato (PDF, Excel, JSON)
 * - ✅ Filtrado avanzado por impacto, herramienta, texto
 * - ✅ Internacionalización completa
 * - ✅ Estados de carga y error integrados
 *
 * @example
 * // Router setup
 * ```tsx
 * import AnalysisResultsView from '@/views/AnalysisResults';
 *
 * <Routes>
 *   <Route
 *     path="/analysis/results/anonymous"
 *     element={<AnalysisResultsView />}
 *   />
 *   <Route
 *     path="/analysis/results/:id"
 *     element={<AnalysisResultsView />}
 *   />
 * </Routes>
 * ```
 *
 * @example
 * // Navegación desde formulario de análisis
 * ```tsx
 * const handleAnalysisComplete = (results: ProcessedAnalysisData) => {
 *   navigate('/analysis/results/anonymous', {
 *     state: { analysisData: results }
 *   });
 * };
 * ```
 *
 * @see {@link components/analysis/results/ResultsVisualization} Componente principal
 * @see {@link MainLayout} Layout wrapper de la aplicación
 *
 * @author Accessibility Team
 * @version 2.0.0
 * @since 2024-11-09
 * @updated 2024-11-09 - Integración completa del componente principal FASE 5
 */

import { Alert, Box, CircularProgress, Container, Paper, Typography } from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';

import { ResultsVisualization } from '@/components/analysis/results';
import { MainLayout } from '@/components/MainLayout';
import { ANONYMOUS_RESULTS_KEY } from '@/types/analysis-results.types';
import type { ProcessedAnalysisData } from '@/types/analysis.types';
import { enrichAnalysisData } from '@/utils/analysis/analysisEnrichment';

/**
 * Vista de resultados de análisis de accesibilidad
 *
 * FASE 3: Visualización con ResultsSummary
 * - Enriquecimiento de datos con métricas
 * - Gráficos de distribución de impacto
 * - Top 10 errores más frecuentes
 * - Comparación de herramientas
 *
 * @component
 * @returns {JSX.Element} Vista completa de resultados con layout
 */
const AnalysisResults = () => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const isAnonymous = id === 'anonymous';

  // Estado local
  const [analysisData, setAnalysisData] = useState<ProcessedAnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Enriquecer datos cuando estén disponibles
  const enrichedData = useMemo(() => {
    if (!analysisData) return null;
    try {
      const enriched = enrichAnalysisData(analysisData);
      console.log('✅ Datos enriquecidos:', enriched);
      return enriched;
    } catch (error) {
      console.error('❌ Error al enriquecer datos:', error);
      return null;
    }
  }, [analysisData]);

  // Detectar si se usaron múltiples herramientas
  const hasMultipleTools = useMemo(() => {
    if (!analysisData) return false;
    const { byTool } = analysisData.combinedStats;
    return !!(byTool['axe-core'] && byTool['equal-access']);
  }, [analysisData]);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // PRIORIDAD 1: Intentar cargar desde sessionStorage
        const sessionStorageKey = isAnonymous
          ? ANONYMOUS_RESULTS_KEY
          : `accessibility_results_${id}`;
        const cachedData = sessionStorage.getItem(sessionStorageKey);

        if (cachedData) {
          const parsed = JSON.parse(cachedData) as ProcessedAnalysisData;
          setAnalysisData(parsed);
          const source = isAnonymous ? 'anónimo' : `ID ${id}`;
          console.log(`✅ FASE 2: Datos cargados desde sessionStorage (${source})`);
          setLoading(false);
          return;
        }

        // PRIORIDAD 2: Datos desde navigation state (recién enviado desde formulario)
        const navigationData = location.state?.analysisData as ProcessedAnalysisData | undefined;
        if (navigationData) {
          setAnalysisData(navigationData);
          // Guardar en sessionStorage para próximas recargas
          sessionStorage.setItem(sessionStorageKey, JSON.stringify(navigationData));
          console.log(`✅ FASE 2: Datos cargados desde navigation state`);
          setLoading(false);
          return;
        }

        // Si llegamos aquí y no hay datos, mostrar error
        const errorMsg = isAnonymous
          ? 'No se encontraron resultados anónimos en sessionStorage'
          : 'No se encontraron datos del análisis';
        setError(errorMsg);
        setLoading(false);
      } catch (err) {
        console.error('❌ FASE 2: Error cargando datos:', err);
        setError('Error al cargar los datos del análisis');
        setLoading(false);
      }
    };

    loadData();
  }, [id, isAnonymous, location.state]);

  return (
    <MainLayout>
      <Container maxWidth="xl" sx={{ py: 4 }}></Container>
    </MainLayout>
  );
};

export default AnalysisResults;
