// src/components/layout/MainLayout.tsx
import { Box } from '@mui/material';
import { Header } from '../Header';
import { Footer } from '../Footer';

export const MainLayout = ({ children }: { children: React.ReactNode }) => {
  return (
    <Box
      display="flex"
      flexDirection="column"
      minHeight="100vh"
      width="100vw"
      sx={{ bgcolor: 'background.default', color: 'text.primary' }}
    >
      {/* Header fijo */}
      <Header />

      {/* Contenido principal */}
      <Box
        component="main"
        flex="1"
        width="100%"
        sx={{
          pt: { xs: '64px', sm: '64px' }, // compensación del header fijo
          px: { xs: 2, sm: 4 },
        }}
      >
        {children}
      </Box>

      {/* Footer */}
      <Footer />
    </Box>
  );
};