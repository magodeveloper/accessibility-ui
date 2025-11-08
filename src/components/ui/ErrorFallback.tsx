import Home from '@mui/icons-material/Home';
import Refresh from '@mui/icons-material/Refresh';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface ErrorFallbackProps {
  error?: Error;
  resetError?: () => void;
  minimal?: boolean;
  /** Clave de traducción para el título personalizado */
  titleKey?: string;
  /** Clave de traducción para el mensaje personalizado */
  messageKey?: string;
  /** Título personalizado (se usa si no se proporciona titleKey) */
  customTitle?: string;
  /** Mensaje personalizado (se usa si no se proporciona messageKey) */
  customMessage?: string;
}

const ErrorFallback = React.memo<ErrorFallbackProps>(
  ({ error, resetError, minimal = false, titleKey, messageKey, customTitle, customMessage }) => {
    const navigate = useNavigate();
    const { t } = useTranslation();

    const handleGoHome = React.useCallback(() => {
      navigate('/');
      resetError?.();
    }, [navigate, resetError]);

    const handleRetry = React.useCallback(() => {
      resetError?.();
    }, [resetError]);

    // Resolver textos con traducción
    const resolvedTitle = titleKey
      ? t(titleKey)
      : customTitle || t('error.componentError', 'Error al cargar el componente');

    const resolvedMessage = messageKey
      ? t(messageKey)
      : customMessage ||
        error?.message ||
        t(
          'error.unexpectedError',
          'Ha ocurrido un error inesperado. Te recomendamos volver a la página principal.',
        );

    const fullPageTitle = titleKey
      ? t(titleKey)
      : customTitle || t('error.somethingWrong', '¡Ups! Algo no funcionó');

    if (minimal) {
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            p: 2,
            textAlign: 'center',
          }}
          role="alert"
          aria-live="assertive"
        >
          <Typography variant="h6" color="error">
            {resolvedTitle}
          </Typography>
          {resetError && (
            <Button
              size="small"
              onClick={handleRetry}
              startIcon={<Refresh />}
              aria-label={t('error.retry', 'Reintentar')}
            >
              {t('error.retry', 'Reintentar')}
            </Button>
          )}
        </Box>
      );
    }

    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '50vh',
          p: 3,
          textAlign: 'center',
        }}
        role="alert"
        aria-live="assertive"
      >
        <Typography variant="h4" component="h1" gutterBottom color="error">
          {fullPageTitle}
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 500 }}>
          {resolvedMessage}
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button
            variant="contained"
            onClick={handleGoHome}
            startIcon={<Home />}
            aria-label={t('error.goHome', 'Ir a la página de inicio')}
          >
            {t('error.goHome', 'Ir a Inicio')}
          </Button>

          {resetError && (
            <Button
              variant="outlined"
              onClick={handleRetry}
              startIcon={<Refresh />}
              aria-label={t('error.retry', 'Reintentar la acción')}
            >
              {t('error.retry', 'Reintentar')}
            </Button>
          )}
        </Box>
      </Box>
    );
  },
);

ErrorFallback.displayName = 'ErrorFallback';

export default ErrorFallback;
