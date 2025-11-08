import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { MainLayout } from '@/components/layout/MainLayout';

/**
 * Página de resultados de análisis de accesibilidad
 */
const AnalysisResultsPage = () => {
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
              {t('analysis.results.subtitle', 'Aquí se mostrarán los resultados del análisis')}
            </Typography>

            {/* TODO: Implementar visualización de resultados */}
            <Box sx={{ textAlign: 'center', py: 4 }}>
              <Typography variant="body2" color="text.secondary">
                En desarrollo...
              </Typography>
            </Box>
          </Paper>
        </Box>
      </Container>
    </MainLayout>
  );
};

export default AnalysisResultsPage;
