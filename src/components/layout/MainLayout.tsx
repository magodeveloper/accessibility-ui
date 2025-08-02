// src/components/layout/MainLayout.tsx
import { Box, Container } from '@mui/material';
import { Header } from '../Header';
import { Footer } from '../Footer';

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <Box
      display="flex"
      flexDirection="column"
      minHeight="100vh"
      width="100vw"
      sx={{
        bgcolor: 'background.default',
        color: 'text.primary',
      }}
    >
      {/* Header fijo */}
      <Header />

      {/* Main landmark para accesibilidad */}
      <Box
        component="main"
        role="main"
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