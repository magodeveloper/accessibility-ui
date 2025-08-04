import { Container, Box, Typography, Paper } from '@mui/material';
import { RegisterForm } from '../components/RegisterForm';
import { MainLayout } from '@/components/layout/MainLayout';
import { useTranslation } from 'react-i18next';

export const RegisterPage = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="sm" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <Box
          role="main"
          aria-labelledby="register-title"
          display="flex"
          alignItems="center"
          justifyContent="center"
          minHeight="80vh"
          width="100%"
        >
          <Paper elevation={3} sx={{ p: 4, width: '100%', borderRadius: 4 }}>
            <Typography
              id="register-title"
              variant="h4"
              component="h1"
              gutterBottom
              textAlign="center"
            >
              {t('register.title')}
            </Typography>

            <Typography
              variant="body1"
              textAlign="center"
              color="text.secondary"
              mb={3}
            >
              {t('register.subtitle')}
            </Typography>

            <RegisterForm />
          </Paper>
        </Box>
      </Container>
    </MainLayout>
  );
};