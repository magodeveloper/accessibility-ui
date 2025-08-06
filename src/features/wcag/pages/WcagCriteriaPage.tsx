import { useTranslation } from 'react-i18next';
import { MainLayout } from '@/components/layout/MainLayout';
import { Container, Box, Typography, Paper } from '@mui/material';
import { WcagCriteriaForm } from '../components/WcagCriteriaForm';

export const WcagCriteriaPage = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <Box
          role="main"
          aria-labelledby="wcag-title"
          display="flex"
          flexDirection="column"
          alignItems="center"
        >
          <Paper elevation={3} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 4, width: '100%' }}>
            <Typography
              id="wcag-title"
              variant="h4"
              component="h1"
              gutterBottom
              textAlign="center"
            >
              {t('wcag.title')}
            </Typography>

            <Typography variant="body1" textAlign="center" color="text.secondary" mb={4}>
              {t('wcag.subtitle')}
            </Typography>

            <WcagCriteriaForm />
          </Paper>
        </Box>
      </Container>
    </MainLayout>
  );
};