import { useUsers } from '@/hooks/useUsers';
import { useTranslation } from 'react-i18next';
import { MainLayout } from '@/components/layout/MainLayout';
import { Typography, Button, Container } from '@mui/material';

export const DashboardPage = () => {
  const { t } = useTranslation();

  // Hook moderno con estado global y sesión mock o real
  const { currentUser, logout, isAuthenticated } = useUsers();

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Typography variant="h4" gutterBottom>
          {t('dashboard.title')}
        </Typography>

        <Typography variant="body1" gutterBottom>
          {isAuthenticated
            ? t('dashboard.welcome', {
                name: currentUser?.name,
                role: currentUser?.role,
                email: currentUser?.email,
              })
            : t('dashboard.guest')}
        </Typography>

        {isAuthenticated && (
          <Button variant="contained" color="primary" onClick={logout}>
            {t('dashboard.logout')}
          </Button>
        )}
      </Container>
    </MainLayout>
  );
};