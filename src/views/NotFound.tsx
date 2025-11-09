/**
 * @fileoverview Página de error 404 - Página no encontrada
 * @description Muestra un mensaje amigable cuando el usuario intenta acceder
 * a una ruta que no existe, con opciones para volver o ir al inicio.
 *
 * @features
 * - Navegación para volver o ir al inicio
 * - Totalmente internacionalizada (es/en)
 * - Diseño centrado y responsivo
 * - Accesibilidad completa con ARIA labels
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import Home from '@mui/icons-material/Home';
import SearchOff from '@mui/icons-material/SearchOff';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { MainLayout } from '@/components/MainLayout';

// ===============================
// COMPONENTE PRINCIPAL
// ===============================

/**
 * Página 404 - No encontrada
 * Muestra un mensaje amigable con opciones de navegación
 *
 * @returns Página de error 404 completamente internacionalizada
 */
const NotFound = memo(() => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="md">
        <Box
          component="main"
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '70vh',
            textAlign: 'center',
            py: 4,
            gap: 2,
          }}
          aria-labelledby="not-found-title"
          aria-describedby="not-found-description"
        >
          {/* Icono decorativo */}
          <SearchOff
            sx={{
              fontSize: { xs: 80, sm: 100, md: 120 },
              color: 'primary.main',
              opacity: 0.7,
              mb: 2,
            }}
            aria-hidden="true"
          />

          {/* Código de error */}
          <Typography
            variant="h2"
            component="div"
            sx={{
              fontSize: { xs: '3rem', sm: '4rem', md: '5rem' },
              fontWeight: 700,
              color: 'primary.main',
              opacity: 0.3,
              lineHeight: 1,
            }}
            aria-label={t('pages.notFound.errorCode', '404')}
          >
            404
          </Typography>

          {/* Título */}
          <Typography
            id="not-found-title"
            variant="h3"
            component="h1"
            gutterBottom
            color="primary"
            sx={{
              fontSize: { xs: '1.75rem', sm: '2.5rem', md: '3rem' },
              fontWeight: 600,
            }}
          >
            {t('pages.notFound.title')}
          </Typography>

          {/* Descripción */}
          <Typography
            id="not-found-description"
            variant="h6"
            color="text.secondary"
            sx={{
              mb: 1,
              maxWidth: 600,
              fontSize: { xs: '1rem', sm: '1.25rem' },
            }}
          >
            {t('pages.notFound.description')}
          </Typography>

          {/* Sugerencia */}
          <Typography
            variant="body1"
            color="text.secondary"
            sx={{
              mb: 4,
              maxWidth: 600,
              fontSize: { xs: '0.875rem', sm: '1rem' },
            }}
          >
            {t('pages.notFound.suggestion')}
          </Typography>

          {/* Enlaces de acción */}
          <Box
            sx={{
              display: 'flex',
              gap: 2,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <Link
              to="/dashboard"
              style={{
                textDecoration: 'none',
                color: 'inherit',
              }}
              aria-label={t('pages.notFound.buttons.goHome')}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 3,
                  py: 1.5,
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  borderRadius: 1,
                  fontSize: '1rem',
                  fontWeight: 500,
                  transition: 'all 0.2s',
                  '&:hover': {
                    bgcolor: 'primary.dark',
                    transform: 'translateY(-2px)',
                    boxShadow: 2,
                  },
                }}
              >
                <Home />
                {t('pages.notFound.buttons.goHome')}
              </Box>
            </Link>
          </Box>
        </Box>
      </Container>
    </MainLayout>
  );
});

NotFound.displayName = 'NotFound';

export default NotFound;
