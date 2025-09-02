import { Home, Refresh } from '@mui/icons-material';
import { Box, Typography, Button } from '@mui/material';
import React from 'react';
import { useNavigate } from 'react-router-dom';

interface ErrorFallbackProps {
  error?: Error;
  resetError?: () => void;
  minimal?: boolean;
}

const ErrorFallback = React.memo(({ error, resetError, minimal = false }: ErrorFallbackProps) => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
    resetError?.();
  };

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
      >
        <Typography variant="h6" color="error">
          Error al cargar el componente
        </Typography>
        {resetError && (
          <Button size="small" onClick={resetError} startIcon={<Refresh />}>
            Reintentar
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
    >
      <Typography variant="h4" component="h1" gutterBottom color="error">
        ¡Ups! Algo no funcionó
      </Typography>

      <Typography variant="body1" color="text.secondary" sx={{ mb: 3, maxWidth: 500 }}>
        {error?.message ??
          'Ha ocurrido un error inesperado. Te recomendamos volver a la página principal.'}
      </Typography>

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <Button variant="contained" onClick={handleGoHome} startIcon={<Home />}>
          Ir a Inicio
        </Button>

        {resetError && (
          <Button variant="outlined" onClick={resetError} startIcon={<Refresh />}>
            Reintentar
          </Button>
        )}
      </Box>
    </Box>
  );
});

ErrorFallback.displayName = 'ErrorFallback';

export default ErrorFallback;
