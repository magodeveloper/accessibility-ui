import { Container, Box, Typography, Paper } from '@mui/material';
import { ForgotPasswordForm } from '../components/ForgotPasswordForm';
import { MainLayout } from '@/components/layout/MainLayout';
import { useTranslation } from 'react-i18next';

export const ForgotPasswordPage = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="sm" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box
          role="main"
          aria-labelledby="forgot-title"
          display="flex"
          alignItems="center"
          justifyContent="center"
          minHeight="80vh"
          width="100%"
        >
          <Paper elevation={3} sx={{ p: 4, width: '100%', borderRadius: 4 }}>
            <Typography
              id="forgot-title"
              variant="h4"
              component="h1"
              gutterBottom
              textAlign="center"
            >
              {t('forgot.title')}
            </Typography>

            <Typography
              variant="body1"
              textAlign="center"
              color="text.secondary"
              mb={3}
            >
              {t('forgot.subtitle')}
            </Typography>

            <ForgotPasswordForm />
          </Paper>
        </Box>
      </Container>
    </MainLayout>
  );
};