/**
 * @fileoverview AiInterpretationPanel - Panel de Recomendaciones de IA
 *
 * @description
 * Componente que proporciona interpretaciones y recomendaciones de IA en lenguaje natural
 * basadas en los resultados del análisis de accesibilidad. Se integra con el servicio
 * Intelligence API a través del Gateway.
 *
 * @features
 * - Interpretación de resultados en lenguaje natural
 * - Soporte multiidioma (español/inglés)
 * - Niveles de detalle configurables (básico/intermedio/avanzado)
 * - UI colapsable y expandible
 * - Estados de carga y error
 * - Integración con preferencias de usuario
 * - Diseño responsive
 *
 * @module components/analysis/AiInterpretationPanel
 * @version 1.0.0
 */

import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import RefreshIcon from '@mui/icons-material/Refresh';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useState, useCallback, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { useIntelligence } from '@/hooks/useIntelligence';
import { usePreferencesStore } from '@/store/preferencesStore';
import type { GatewayAnalysisResultItem, ProcessedAnalysisData } from '@/types/analysis.types';

import type { InterpretationRequest } from '@/types/intelligence.types';

/**
 * Props del componente AiInterpretationPanel
 */
export interface AiInterpretationPanelProps {
  /** Datos procesados del análisis */
  data: ProcessedAnalysisData;
  /** Indica si el usuario está autenticado */
  isAuthenticated?: boolean;
}

/**
 * Convierte ProcessedAnalysisData a formato compatible con Intelligence API
 */
const convertToIntelligenceFormat = (data: ProcessedAnalysisData): GatewayAnalysisResultItem[] => {
  // Solo enviar violations y incomplete (los que requieren acción)
  const relevantErrors = [...data.errorsByType.violations, ...data.errorsByType.incomplete];

  // Limitar a 50 errores más críticos para evitar payloads muy grandes
  const sortedBySeverity = [...relevantErrors].sort((a, b) => {
    const severityOrder = { critical: 0, serious: 1, moderate: 2, minor: 3 };
    return severityOrder[a.impact] - severityOrder[b.impact];
  });

  return sortedBySeverity.slice(0, 50);
};

/**
 * Panel de Interpretación de IA
 */
export function AiInterpretationPanel({
  data,
  isAuthenticated = false,
}: Readonly<AiInterpretationPanelProps>) {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);
  const [hasRequestedInterpretation, setHasRequestedInterpretation] = useState(false);

  // Obtener preferencias de usuario
  const userPreferences = usePreferencesStore(state => state.userPreferences);

  // Hook de Intelligence API
  const { analyzeWithAI, isAnalyzing, analysisData, analysisError, resetAnalysis } =
    useIntelligence();

  // Mapear aiResponseLevel de preferencias a detailLevel de API
  const mapDetailLevel = (level: string): 'basic' | 'intermediate' | 'detailed' => {
    const mapping: Record<string, 'basic' | 'intermediate' | 'detailed'> = {
      basic: 'basic',
      intermediate: 'intermediate',
      advanced: 'detailed',
    };
    return mapping[level] || 'intermediate';
  };

  // Mapear language de preferencias (es/en)
  const mapLanguage = (lang: string): 'es' | 'en' => {
    return lang === 'en' ? 'en' : 'es';
  };

  /**
   * Solicitar interpretación de IA
   */
  const handleRequestInterpretation = useCallback(() => {
    const analysisResults = convertToIntelligenceFormat(data);

    const request: InterpretationRequest = {
      analysisData: analysisResults,
      language: mapLanguage(userPreferences.language),
      level: mapDetailLevel(userPreferences.aiResponseLevel),
    };

    console.log('🤖 [AI Panel] Requesting interpretation:', {
      totalIssues: data.errorsByType.violations.length + data.errorsByType.incomplete.length,
      filteredIssues: analysisResults.length,
      language: request.language,
      detailLevel: request.level,
      sampleIssues: analysisResults.slice(0, 3).map(item => ({
        id: item.id,
        impact: item.impact,
        help: item.help?.substring(0, 50),
      })),
    });

    analyzeWithAI(request);
    setHasRequestedInterpretation(true);
    setIsExpanded(true);
  }, [data, userPreferences, analyzeWithAI]);

  /**
   * Reintentar interpretación
   */
  const handleRetry = useCallback(() => {
    resetAnalysis();
    handleRequestInterpretation();
  }, [resetAnalysis, handleRequestInterpretation]);

  /**
   * Toggle expansión del panel
   */
  const handleToggleExpand = useCallback(() => {
    setIsExpanded(prev => !prev);
  }, []);

  // Auto-expandir cuando llegan los datos
  useEffect(() => {
    if (analysisData && !isExpanded) {
      setIsExpanded(true);
    }
  }, [analysisData, isExpanded]);

  // Log de errores
  useEffect(() => {
    if (analysisError) {
      console.error('❌ [AI Panel] Error from Intelligence API:', analysisError);
    }
  }, [analysisError]);

  // Si no hay suficientes datos para análisis
  const totalIssues = data.errorsByType.violations.length + data.errorsByType.incomplete.length;
  if (totalIssues === 0) {
    return null;
  }

  // UI: Botón principal cuando no se ha solicitado interpretación
  if (!hasRequestedInterpretation && !analysisData) {
    return (
      <Paper
        elevation={2}
        sx={{
          p: 3,
          mb: 3,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AutoAwesomeIcon sx={{ fontSize: 40 }} />
            <Box>
              <Typography variant="h6" fontWeight="bold">
                {t('analysis.ai.title', 'Interpretación con IA')}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.9 }}>
                {t(
                  'analysis.ai.description',
                  'Obtén recomendaciones en lenguaje natural sobre los problemas encontrados',
                )}
              </Typography>
            </Box>
          </Box>
          <Button
            variant="contained"
            size="large"
            onClick={handleRequestInterpretation}
            disabled={!isAuthenticated}
            sx={{
              bgcolor: 'white',
              color: 'primary.main',
              fontWeight: 'bold',
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.9)',
              },
            }}
            startIcon={<AutoAwesomeIcon />}
          >
            {t('analysis.ai.button', 'Generar Recomendaciones')}
          </Button>
        </Box>
        {!isAuthenticated && (
          <Alert severity="info" sx={{ mt: 2, bgcolor: 'rgba(255,255,255,0.2)' }}>
            <Typography variant="body2" sx={{ color: 'white' }}>
              {t(
                'analysis.ai.authRequired',
                'Debes iniciar sesión para usar las recomendaciones de IA',
              )}
            </Typography>
          </Alert>
        )}
      </Paper>
    );
  }

  // UI: Panel colapsable con resultados
  return (
    <Card elevation={3} sx={{ mb: 3, border: '2px solid', borderColor: 'primary.main' }}>
      {/* Header colapsable */}
      <CardContent
        sx={{
          bgcolor: 'primary.main',
          color: 'white',
          cursor: 'pointer',
          '&:hover': { bgcolor: 'primary.dark' },
        }}
        onClick={handleToggleExpand}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <AutoAwesomeIcon />
            <Typography variant="h6" fontWeight="bold">
              {t('analysis.ai.resultsTitle', 'Recomendaciones de IA')}
            </Typography>
          </Box>
          <IconButton sx={{ color: 'white' }}>
            {isExpanded ? <ExpandLessIcon /> : <ExpandMoreIcon />}
          </IconButton>
        </Box>
      </CardContent>

      {/* Contenido colapsable */}
      <Collapse in={isExpanded}>
        <Divider />
        <CardContent sx={{ p: 3 }}>
          {/* Estado: Cargando */}
          {isAnalyzing && (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', py: 4 }}>
              <CircularProgress size={48} />
              <Typography variant="body1" sx={{ mt: 2 }}>
                {t('analysis.ai.loading', 'Generando interpretación...')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                {t('analysis.ai.loadingHint', 'Esto puede tardar unos segundos')}
              </Typography>
            </Box>
          )}

          {/* Estado: Error */}
          {analysisError && !isAnalyzing && (
            <Alert
              severity="error"
              action={
                <Button
                  color="inherit"
                  size="small"
                  startIcon={<RefreshIcon />}
                  onClick={handleRetry}
                >
                  {t('common.retry', 'Reintentar')}
                </Button>
              }
            >
              <Typography variant="body2">
                {t(
                  'analysis.ai.error',
                  'Error al generar la interpretación. Por favor, intenta nuevamente.',
                )}
              </Typography>
            </Alert>
          )}

          {/* Estado: Éxito */}
          {analysisData && analysisData.ok && analysisData.data && !isAnalyzing && (
            <Box>
              {/* Metadata */}
              <Box sx={{ display: 'flex', gap: 2, mb: 3, flexWrap: 'wrap' }}>
                <Paper variant="outlined" sx={{ px: 2, py: 1, bgcolor: 'grey.50' }}>
                  <Typography variant="caption" color="text.secondary">
                    {t('analysis.ai.language', 'Idioma')}
                  </Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {analysisData.data.interpretation?.language === 'es' ? 'Español' : 'English'}
                  </Typography>
                </Paper>
                <Paper variant="outlined" sx={{ px: 2, py: 1, bgcolor: 'grey.50' }}>
                  <Typography variant="caption" color="text.secondary">
                    {t('analysis.ai.detailLevel', 'Nivel de detalle')}
                  </Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {analysisData.data.interpretation?.level === 'basic' &&
                      t('analysis.ai.levels.basic', 'Básico')}
                    {analysisData.data.interpretation?.level === 'intermediate' &&
                      t('analysis.ai.levels.intermediate', 'Intermedio')}
                    {analysisData.data.interpretation?.level === 'detailed' &&
                      t('analysis.ai.levels.detailed', 'Detallado')}
                  </Typography>
                </Paper>
                <Paper variant="outlined" sx={{ px: 2, py: 1, bgcolor: 'grey.50' }}>
                  <Typography variant="caption" color="text.secondary">
                    {t('analysis.ai.issuesAnalyzed', 'Problemas analizados')}
                  </Typography>
                  <Typography variant="body2" fontWeight="bold">
                    {convertToIntelligenceFormat(data).length}
                  </Typography>
                </Paper>
              </Box>

              <Divider sx={{ mb: 3 }} />

              {/* Interpretación */}
              <Box>
                <Typography
                  variant="body1"
                  sx={{
                    whiteSpace: 'pre-wrap',
                    lineHeight: 1.8,
                    fontSize: '1rem',
                  }}
                >
                  {analysisData.data.interpretation?.summary?.quickSummary ||
                    'Sin interpretación disponible'}
                </Typography>
              </Box>

              {/* Botón para regenerar */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                <Button
                  variant="outlined"
                  startIcon={<RefreshIcon />}
                  onClick={handleRequestInterpretation}
                  disabled={isAnalyzing}
                >
                  {t('analysis.ai.regenerate', 'Regenerar')}
                </Button>
              </Box>
            </Box>
          )}
        </CardContent>
      </Collapse>
    </Card>
  );
}

export default AiInterpretationPanel;
