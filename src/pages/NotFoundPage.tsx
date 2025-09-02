import { Home, Search } from '@mui/icons-material';
import { Box, Typography, Button, Container } from '@mui/material';
import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = React.memo(() => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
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
        }}
        aria-labelledby="not-found-title"
      >
        <Search
          sx={{
            fontSize: 120,
            color: 'primary.main',
            mb: 3,
            opacity: 0.7,
          }}
          aria-hidden="true"
        />

        <Typography id="not-found-title" variant="h3" component="h1" gutterBottom color="primary">
          Página no encontrada
        </Typography>

        <Typography variant="h6" color="text.secondary" sx={{ mb: 1, maxWidth: 600 }}>
          La página que buscas no existe o ha sido movida.
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600 }}>
          Verifica la URL o navega a una de nuestras páginas principales.
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={handleGoHome} startIcon={<Home />} size="large">
            Ir a Inicio
          </Button>

          <Button variant="outlined" onClick={handleGoBack} size="large">
            Volver Atrás
          </Button>
        </Box>
      </Box>
    </Container>
  );
});

NotFoundPage.displayName = 'NotFoundPage';

export default NotFoundPage;
