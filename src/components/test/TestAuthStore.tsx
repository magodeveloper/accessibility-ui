import AccountCircle from '@mui/icons-material/AccountCircle';
import ExitToApp from '@mui/icons-material/ExitToApp';
import Login from '@mui/icons-material/Login';
import Security from '@mui/icons-material/Security';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuthStore } from '@/store/authStore';

interface TestAuthStoreProps {
  /** Mostrar controles de acción para testing */
  showControls?: boolean;
  /** Mostrar información detallada del store */
  showDetails?: boolean;
  /** Modo minimal para integración en otras vistas */
  minimal?: boolean;
}

export const TestAuthStore = React.memo<TestAuthStoreProps>(
  ({ showControls = true, showDetails = true, minimal = false }) => {
    const { t } = useTranslation();
    const { isAuthenticated, user, login, logout } = useAuthStore();

    // Handlers para testing
    const handleTestLogin = useCallback(async () => {
      try {
        await login('test@example.com', 'testpassword');
      } catch (error) {
        console.error('Test login failed:', error);
      }
    }, [login]);

    const handleTestLogout = useCallback(() => {
      logout();
    }, [logout]);

    // Render minimal
    if (minimal) {
      return (
        <Chip
          icon={isAuthenticated ? <AccountCircle /> : <Login />}
          label={isAuthenticated ? t('test.authenticated') : t('test.notAuthenticated')}
          color={isAuthenticated ? 'success' : 'default'}
          variant={isAuthenticated ? 'filled' : 'outlined'}
        />
      );
    }

    return (
      <Card sx={{ maxWidth: 600, margin: 2 }}>
        <CardContent>
          <Typography
            id="auth-test-title"
            variant="h6"
            component="h2"
            gutterBottom
            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <Security />
            {t('test.authStoreTitle', 'Test del Store de Autenticación')}
          </Typography>

          <section aria-labelledby="auth-test-title">
            {/* Estado de autenticación */}
            <Box sx={{ mb: 2 }}>
              <Alert
                severity={isAuthenticated ? 'success' : 'info'}
                sx={{ mb: 1 }}
                icon={isAuthenticated ? <AccountCircle /> : <Login />}
              >
                <Typography variant="body2">
                  <strong>{t('test.status', 'Estado')}:</strong>{' '}
                  {isAuthenticated
                    ? t('test.authenticated', 'Autenticado')
                    : t('test.notAuthenticated', 'No Autenticado')}
                </Typography>
              </Alert>
            </Box>

            {/* Información detallada del usuario */}
            {showDetails && user && (
              <Box sx={{ mb: 2 }}>
                <Typography variant="subtitle2" gutterBottom>
                  {t('test.userInfo', 'Información del Usuario')}:
                </Typography>
                <Box
                  component="pre"
                  sx={{
                    bgcolor: 'grey.100',
                    p: 2,
                    borderRadius: 1,
                    fontSize: '0.75rem',
                    overflow: 'auto',
                    maxHeight: 200,
                  }}
                  aria-label={t('test.userDataLabel', 'Datos del usuario en formato JSON')}
                >
                  {JSON.stringify(user, null, 2)}
                </Box>
              </Box>
            )}

            {/* Controles de testing */}
            {showControls && (
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {!isAuthenticated ? (
                  <Button
                    variant="contained"
                    startIcon={<Login />}
                    onClick={handleTestLogin}
                    aria-label={t('test.testLoginLabel', 'Realizar login de prueba')}
                  >
                    {t('test.testLogin', 'Test Login')}
                  </Button>
                ) : (
                  <Button
                    variant="outlined"
                    startIcon={<ExitToApp />}
                    onClick={handleTestLogout}
                    aria-label={t('test.testLogoutLabel', 'Realizar logout de prueba')}
                  >
                    {t('test.testLogout', 'Test Logout')}
                  </Button>
                )}
              </Box>
            )}

            {/* Información de desarrollo */}
            {import.meta.env.DEV && (
              <Box sx={{ mt: 2, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                <Typography variant="caption" color="text.secondary">
                  {t('test.devInfo', 'Componente de desarrollo - Solo visible en DEV')}
                </Typography>
              </Box>
            )}
          </section>
        </CardContent>
      </Card>
    );
  },
);

TestAuthStore.displayName = 'TestAuthStore';

export default TestAuthStore;
