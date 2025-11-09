/**
 * @fileoverview Página de inicio de sesión con formulario de autenticación
 * @author AccessibilityApp Team
 * @version 1.0.0
 * @description
 * Vista principal de login que contiene el formulario de autenticación de usuarios.
 * Incluye diseño centrado, animaciones y feedback visual.
 *
 * @features
 * - Formulario de autenticación integrado
 * - Diseño responsive y centrado
 * - Animaciones y transiciones suaves
 * - Tema adaptable (claro/oscuro)
 * - Internacionalización completa (i18n)
 * - Accesibilidad WCAG 2.1 AA
 * - Sin breadcrumbs para experiencia limpia
 */

import LockPerson from '@mui/icons-material/LockPerson';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import { alpha, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import LoginForm from '@/components/LoginForm';
import { MainLayout } from '@/components/MainLayout';

/**
 * Componente de página de login
 * @returns {JSX.Element} Vista completa de inicio de sesión
 */
export const Login = () => {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <MainLayout hideBreadcrumbs maxWidth={false} containerPadding={{ xs: 0, sm: 0 }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100vh - 64px - 80px)',
          pt: 0,
          pb: 2,
        }}
      >
        <Container maxWidth="sm">
          <Box
            component="main"
            aria-labelledby="login-title"
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              width: '100%',
            }}
          >
            {/* Logo/Icon Section */}
            <Box
              sx={{
                mb: 2,
                width: 70,
                height: 70,
                borderRadius: '50%',
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.25)}`,
              }}
            >
              <LockPerson sx={{ fontSize: 36, color: 'white' }} />
            </Box>

            {/* Login Card */}
            <Paper
              elevation={8}
              sx={{
                p: { xs: 3, sm: 4 },
                width: '100%',
                borderRadius: 3,
                boxShadow: `0 8px 32px ${alpha(theme.palette.common.black, 0.12)}`,
                background:
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.background.paper, 0.9)
                    : 'white',
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              }}
            >
              {/* Header */}
              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Typography
                  id="login-title"
                  variant="h4"
                  component="h1"
                  gutterBottom
                  sx={{
                    fontWeight: 700,
                    background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}
                >
                  {t('login.title')}
                </Typography>

                <Typography variant="body1" color="text.secondary" sx={{ mt: 1 }}>
                  {t('login.subtitle')}
                </Typography>
              </Box>

              {/* Login Form */}
              <LoginForm />
            </Paper>
          </Box>
        </Container>
      </Box>
    </MainLayout>
  );
};
