import { Typography, Button, Container, Box, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { MainLayout } from '@/components/layout/MainLayout';
import { PageMetaTags } from '@/components/seo/PageMetaTags';
import { useUsers } from '@/hooks/useUsers';
import { usePreferencesStore } from '@/store/preferencesStore';

export const DashboardPage = () => {
  const { t } = useTranslation();

  // Hook moderno con estado global y sesión mock o real
  const { currentUser, logout, isAuthenticated } = useUsers();

  // Hook para cambios rápidos de tema y fuente (solo para pruebas)
  const { updateMultiplePreferences, userPreferences } = usePreferencesStore();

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
          <Stack direction="row" spacing={2} sx={{ mt: 3 }}>
            <Button
              variant="contained"
              color="primary"
              onClick={() => logout(currentUser?.email || '')}
            >
              {t('dashboard.logout')}
            </Button>
          </Stack>
        )}

        {/* Controles de prueba para tema y fuente */}
        <Box sx={{ mt: 4, p: 3, border: '1px dashed #ccc', borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom>
            🧪 Controles de Prueba (Desarrollo)
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Tema actual: {userPreferences.visualTheme || 'light'} | Fuente:{' '}
            {userPreferences.fontSize || 14}px
          </Typography>

          <Stack direction="row" spacing={1} sx={{ mb: 2, flexWrap: 'wrap', gap: 1 }}>
            <Button
              size="small"
              variant="outlined"
              onClick={() => updateMultiplePreferences({ visualTheme: 'light' })}
            >
              🌞 Tema Claro
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => updateMultiplePreferences({ visualTheme: 'dark' })}
            >
              🌙 Tema Oscuro
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => updateMultiplePreferences({ fontSize: 12 })}
            >
              🔤 Fuente 12px
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => updateMultiplePreferences({ fontSize: 16 })}
            >
              🔤 Fuente 16px
            </Button>
            <Button
              size="small"
              variant="outlined"
              onClick={() => updateMultiplePreferences({ fontSize: 20 })}
            >
              🔤 Fuente 20px
            </Button>
          </Stack>
        </Box>
      </Container>
    </MainLayout>
  );
};
