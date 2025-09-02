import { Box, Container } from '@mui/material';
import React from 'react';

import { Footer } from '../Footer';
import { Header } from '../Header';
import { AppBreadcrumbs } from '../navigation/Breadcrumbs';

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <Box
      display="flex"
      flexDirection="column"
      minHeight="100vh"
      maxWidth="100%"
      sx={{
        bgcolor: 'background.default',
        color: 'text.primary',
        overflow: 'hidden', // Prevenir scroll horizontal
      }}
    >
      {/* Header fijo */}
      <Header />

      {/* Breadcrumbs de navegación */}
      <AppBreadcrumbs />

      {/* Main landmark para accesibilidad */}
      <Box
        component="main"
        id="main-content"
        flex="1"
        width="100%"
        sx={{
          pt: { xs: '64px', sm: '64px' }, // compensación del header fijo
        }}
      >
        {/* Wrapper de contenido con padding controlado */}
        <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 4 }, py: 2 }}>
          {children}
        </Container>
      </Box>

      {/* Footer */}
      <Footer />
    </Box>
  );
};
