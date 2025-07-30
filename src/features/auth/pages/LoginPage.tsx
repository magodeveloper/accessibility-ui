import { Container, Box, Typography, Paper } from '@mui/material';
import { LoginForm } from '../components/LoginForm';
import { MainLayout } from '../../../components/layout/MainLayout';
import { useTranslation } from 'react-i18next';

export const LoginPage = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container
        maxWidth="sm"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Box
          display="flex"
          minHeight="80vh"
          alignItems="center"
          justifyContent="center"
        >
          <Paper elevation={3} sx={{ p: 4, width: '100%' }}>
            <Typography
              variant="h4"
              component="h4"
              gutterBottom
              textAlign="center"
            >
              {t('login.title')}
            </Typography>

            <Typography
              variant="body1"
              textAlign="center"
              color="text.secondary"
              mb={3}
            >
              {t('login.subtitle')}
            </Typography>

            <LoginForm />
          </Paper>
        </Box>
      </Container>
    </MainLayout>
  );
};