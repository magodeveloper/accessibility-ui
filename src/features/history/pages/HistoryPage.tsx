import { Typography, Container } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { MainLayout } from '../../../components/layout/MainLayout';

export const HistoryPage = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Typography variant="h4" gutterBottom>
          {t('history.title')}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t('history.description')}
        </Typography>
      </Container>
    </MainLayout>
  );
};
