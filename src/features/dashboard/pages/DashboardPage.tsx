// src/features/dashboard/pages/DashboardPage.tsx
import { Typography, Button, Container } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useAuthStore } from '../../../store/auth';
import { MainLayout } from '../../../components/layout/MainLayout';

export const DashboardPage = () => {
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Typography variant="h4" gutterBottom>
          {t('dashboard.title')}
        </Typography>

        <Typography variant="body1" gutterBottom>
          {user
            ? t('dashboard.welcome', {
                name: user.name,
                role: user.role,
                email: user.email,
              })
            : t('dashboard.guest')}
        </Typography>

        {user && (
          <Button variant="contained" color="primary" onClick={logout}>
            {t('dashboard.logout')}
          </Button>
        )}
      </Container>
    </MainLayout>
  );
};