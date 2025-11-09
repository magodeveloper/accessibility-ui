/**
 * @fileoverview Layout principal con Header, Footer, Breadcrumbs y estructura semántica
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import { memo, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { AppBreadcrumbs } from '@/components/Breadcrumbs';

import { Footer } from './Footer';
import { Header } from './Header';

interface MainLayoutProps {
  children: ReactNode;
  hideBreadcrumbs?: boolean;
  maxWidth?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | false;
  containerPadding?: {
    xs?: number;
    sm?: number;
    md?: number;
    lg?: number;
    xl?: number;
  };
  className?: string;
}

const MainLayout = memo<MainLayoutProps>(
  ({ children, hideBreadcrumbs = false, maxWidth = 'xl', containerPadding, className }) => {
    const { t } = useTranslation();

    const mainBoxStyles = useMemo(
      () => ({
        display: 'flex',
        flexDirection: 'column' as const,
        minHeight: '100vh',
        maxWidth: '100%',
        bgcolor: 'background.default',
        color: 'text.primary',
        overflow: 'hidden' as const,
        ...(className && { className }),
      }),
      [className],
    );

    const mainContentStyles = useMemo(
      () => ({
        pt: { xs: '56px', sm: '64px' },
        pb: 2,
      }),
      [],
    );

    const containerStyles = useMemo(
      () => ({
        px: containerPadding ?? { xs: 2, sm: 4 },
        py: 0,
        mt: 0,
      }),
      [containerPadding],
    );

    return (
      <Box sx={mainBoxStyles}>
        <Header />

        {!hideBreadcrumbs && <AppBreadcrumbs />}

        <Box
          component="main"
          id="main-content"
          flex="1"
          width="100%"
          sx={mainContentStyles}
          aria-label={t('layout.mainContent', 'Contenido principal')}
        >
          <Box id="skip-target" tabIndex={-1} sx={{ outline: 'none' }} aria-hidden="true" />

          <Container maxWidth={maxWidth} sx={containerStyles}>
            {children}
          </Container>
        </Box>

        <Footer />
      </Box>
    );
  },
);

MainLayout.displayName = 'MainLayout';

export { MainLayout };
