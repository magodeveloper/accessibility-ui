import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { memo, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { Footer } from '../Footer';
import { Header } from '../Header';
import { AppBreadcrumbs } from '../navigation/Breadcrumbs';

interface MainLayoutProps {
  /**
   * Contenido principal del layout
   */
  children: ReactNode;
  /**
   * Desactivar breadcrumbs en páginas específicas
   * @default false
   */
  hideBreadcrumbs?: boolean;
  /**
   * Tamaño máximo del contenedor
   * @default 'xl'
   */
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
  /**
   * Padding personalizado del contenedor
   */
  containerPadding?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  /**
   * Clase CSS personalizada
   */
  className?: string;
}

/**
 * Layout principal optimizado de la aplicación
 * Proporciona estructura semántica, accesibilidad y diseño responsive
 */
const MainLayout = memo<MainLayoutProps>(
  ({ children, hideBreadcrumbs = false, maxWidth = 'xl', containerPadding, className }) => {
    const { t } = useTranslation();

    // Estilos memoizados del contenedor principal
    const mainBoxStyles = useMemo(
      () => ({
        display: 'flex',
        flexDirection: 'column' as const,
        minHeight: '100vh',
        maxWidth: '100%',
        bgcolor: 'background.default',
        color: 'text.primary',
        overflow: 'hidden' as const, // Prevenir scroll horizontal
        ...(className && { className }),
      }),
      [className],
    );

    // Estilos memoizados del contenido principal
    const mainContentStyles = useMemo(
      () => ({
        pt: { xs: '64px', sm: '64px' }, // Compensación del header fijo
      }),
      [],
    );

    // Estilos memoizados del contenedor
    const containerStyles = useMemo(
      () => ({
        px: containerPadding ?? { xs: 2, sm: 4 },
        py: 2,
      }),
      [containerPadding],
    );

    return (
      <Box sx={mainBoxStyles}>
        {/* Header fijo */}
        <Header />

        {/* Breadcrumbs de navegación condicionales */}
        {!hideBreadcrumbs && <AppBreadcrumbs />}

        {/* Main landmark para accesibilidad */}
        <Box
          component="main"
          id="main-content"
          flex="1"
          width="100%"
          sx={mainContentStyles}
          aria-label={t('layout.mainContent', 'Contenido principal')}
        >
          {/* Skip link target para accesibilidad */}
          <Box id="skip-target" tabIndex={-1} sx={{ outline: 'none' }} aria-hidden="true" />

          {/* Wrapper de contenido con padding controlado */}
          <Container maxWidth={maxWidth} sx={containerStyles}>
            {children}
          </Container>
        </Box>

        {/* Footer */}
        <Footer />
      </Box>
    );
  },
);

MainLayout.displayName = 'MainLayout';

export { MainLayout };
