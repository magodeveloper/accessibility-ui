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
      <Header />
      <Box
        component="main"
        flexGrow={1}
        width="100%"
        sx={{ px: 2, pt: 10 }}
      >
        {children}
      </Box>
      <Footer />
    </Box>
  );
};