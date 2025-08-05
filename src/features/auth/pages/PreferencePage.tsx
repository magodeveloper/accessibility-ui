import { Container, Box, Typography, Paper } from '@mui/material';
import { MainLayout } from '@/components/layout/MainLayout';
import { PreferenceForm } from '../components/PreferenceForm';
import { useTranslation } from 'react-i18next';

export const PreferencePage = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
        <Box
          role="main"
          aria-labelledby="preference-title"
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
          minHeight="80vh"
          width="100%"
        >
          <Paper elevation={3} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 4, width: '100%' }}>
            <Typography
              id="preference-title"
              variant="h4"
              component="h1"
              gutterBottom
              textAlign="center"
            >
              {t('preferences.title')}
            </Typography>

            <Typography
              variant="body1"
              textAlign="center"
              color="text.secondary"
              mb={4}
            >
              {t('preferences.subtitle')}
            </Typography>

            <PreferenceForm />
          </Paper>
        </Box>
      </Container>
    </MainLayout>
  );
};