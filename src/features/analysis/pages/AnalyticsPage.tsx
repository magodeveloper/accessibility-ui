import { Container, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { MainLayout } from '../../../components/layout/MainLayout';

export const AnalyticsPage = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Typography variant="h4" gutterBottom>
          {t('analytics.title')}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t('analytics.description')}
        </Typography>
      </Container>
    </MainLayout>
  );
};