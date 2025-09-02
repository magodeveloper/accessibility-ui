import { Typography, Container } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { MainLayout } from '../../../components/layout/MainLayout';

export const SettingsPage = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Typography variant="h4" gutterBottom>
          {t('settings.title')}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t('settings.description')}
        </Typography>
      </Container>
    </MainLayout>
  );
};
