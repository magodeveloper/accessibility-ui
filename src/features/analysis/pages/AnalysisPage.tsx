import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { MainLayout } from '@/components/layout/MainLayout';
import { AnalysisForm } from '@/features/analysis/components/AnalysisForm';

export const AnalysisPage = () => {
  const { t } = useTranslation();

  useEffect(() => {
    console.log('📄 [DEBUG] AnalysisPage montado');
    return () => {
      console.log('📄 [DEBUG] AnalysisPage desmontado');
    };
  }, []);

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 5 }} component="main">
        <Box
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
