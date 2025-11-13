import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { AppBreadcrumbs } from '@/components/Breadcrumbs';
import { MainLayout } from '@/components/MainLayout';

export const Info = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 3 }}>
          <AppBreadcrumbs />
        </Box>
        <Typography variant="h4" gutterBottom>
          {t('info.title')}
        </Typography>

        <Typography variant="body1" color="text.secondary" mb={4}>
          {t('info.description')}
        </Typography>

        <Box sx={{ mt: 4 }}>
          <Typography variant="h6" gutterBottom>
            {t('appName')} © {new Date().getFullYear()}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('info.details', {
              version: t('appVersion'),
              team: t('devTeam'),
            })}
          </Typography>
        </Box>
      </Container>
    </MainLayout>
  );
};
