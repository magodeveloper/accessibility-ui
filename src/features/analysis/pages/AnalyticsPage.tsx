import { Container, Box, Typography, Paper } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { MainLayout } from '@/components/layout/MainLayout';
import { PageMetaTags } from '@/components/seo/PageMetaTags';
import { AnalysisForm } from '@/features/analysis/components/AnalysisForm';

export const AnalysisPage = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      {/* Meta tags SEO para análisis */}
      <PageMetaTags
        pageKey="analysisPage"
        title={t('analysis.title')}
        description={t('analysis.subtitle')}
        keywords={['análisis accesibilidad', 'WCAG evaluation', 'web accessibility audit']}
      />

      <Container maxWidth="md" sx={{ py: 5 }}>
        <Box
          role="main"
          aria-labelledby="analysis-title"
          display="flex"
          flexDirection="column"
          alignItems="center"
        >
          <Paper elevation={3} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 4, width: '100%' }}>
            <Typography
              id="analysis-title"
              variant="h4"
              component="h1"
              gutterBottom
              textAlign="center"
            >
              {t('analysis.title')}
            </Typography>

            <Typography variant="body1" textAlign="center" color="text.secondary" mb={4}>
              {t('analysis.subtitle')}
            </Typography>

            <AnalysisForm />
          </Paper>
        </Box>
      </Container>
    </MainLayout>
  );
};
