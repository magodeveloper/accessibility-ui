/**
 * @fileoverview Componente de error fallback para errores críticos de inicialización
 * @description Muestra una UI amigable cuando la aplicación no puede inicializarse
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Box, Button, Container, Typography } from '@mui/material';
import type React from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Componente que se muestra cuando hay un error crítico al inicializar la app
 * Incluye soporte de internacionalización (i18n)
 */
export function ErrorFallback(): React.ReactElement {
  const { t } = useTranslation();

  const handleReload = (): void => {
    globalThis.location.reload();
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          textAlign: 'center',
          gap: 3,
        }}
      >
        <ErrorOutlineIcon
          sx={{
            fontSize: 80,
            color: 'error.main',
          }}
          aria-hidden="true"
        />

        <Typography variant="h4" component="h1" color="error" gutterBottom>
          {t('errorBoundary.title')}
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 400 }}>
          {t('errorBoundary.message')}
        </Typography>

        <Button
          variant="contained"
          size="large"
          startIcon={<RefreshIcon />}
          onClick={handleReload}
          aria-label={t('errorBoundary.reloadLabel')}
          sx={{ mt: 2 }}
        >
          {t('errorBoundary.reload')}
        </Button>
      </Box>
    </Container>
  );
}
