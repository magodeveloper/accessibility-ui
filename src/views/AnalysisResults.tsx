/**
 * @fileoverview Vista Legacy de Resultados de Análisis
 *
 * @module views/AnalysisResults
 *
 * @description
 * Componente de vista simple para resultados de análisis.
 * Esta es una página placeholder que será reemplazada por el componente completo
 * ubicado en `components/analysis/results/AnalysisResults.tsx`.
 *
 * **Estado actual:** En desarrollo
 * **Ruta:** /analysis/results (sin ID ni anonymous)
 *
 * @deprecated Este componente será removido cuando se complete la integración
 *             del componente principal de resultados.
 *
 * @see {@link components/analysis/results/AnalysisResults} Componente completo de resultados
 *
 * @author Accessibility Team
 * @version 0.1.0
 * @since 2024-11-09
 */

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { MainLayout } from '@/components/MainLayout';

/**
 * Página placeholder de resultados de análisis de accesibilidad
 *
 * @returns {JSX.Element} Vista temporal en desarrollo
 */
const AnalysisResults = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Box>
          <Paper elevation={3} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom textAlign="center">
              {t('analysis.results.title', 'Resultados del Análisis')}
            </Typography>

            <Typography variant="body1" textAlign="center" color="text.secondary" mb={4}>
              {t(
                'analysis.results.placeholder.subtitle',
                'Aquí se mostrarán los resultados del análisis',
              )}
            </Typography>

            {/* TODO: Implementar visualización de resultados */}
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body2" color="text.secondary">
                {t('analysis.results.placeholder.status', 'En desarrollo...')}
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Container>
    </MainLayout>
  );
};

export default AnalysisResults;
