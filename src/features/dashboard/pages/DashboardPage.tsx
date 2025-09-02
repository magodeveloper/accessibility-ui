import { Typography, Button, Container } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { MainLayout } from '@/components/layout/MainLayout';
import { PageMetaTags } from '@/components/seo/PageMetaTags';
import { useUsers } from '@/hooks/useUsers';

export const DashboardPage = () => {
  const { t } = useTranslation();

  // Hook moderno con estado global y sesión mock o real
  const { currentUser, logout, isAuthenticated } = useUsers();

  return (
    <MainLayout>
      {/* Meta tags SEO para el dashboard */}
      <PageMetaTags
        pageKey="homePage"
        title={t('dashboard.title')}
        description={
          isAuthenticated
            ? t('dashboard.description_authenticated', { name: currentUser?.name })
            : t('dashboard.description_guest')
        }
        keywords={['dashboard', 'panel control', 'accesibilidad', 'análisis']}
      />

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
