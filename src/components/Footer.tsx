import GitHubIcon from '@mui/icons-material/GitHub';
import LinkedInIcon from '@mui/icons-material/LinkedIn';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import IconButton from '@mui/material/IconButton';
import Link from '@mui/material/Link';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { memo, useCallback, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

// Environment variables with better fallbacks
const GITHUB_URL = import.meta.env.VITE_GITHUB_URL || 'https://github.com';
const LINKEDIN_URL = import.meta.env.VITE_LINKEDIN_URL || 'https://linkedin.com';

interface FooterProps {
  /**
   * Mostrar en modo compacto
   * @default false
   */
  compact?: boolean;
  /**
   * Ocultar enlaces sociales
   * @default false
   */
  hideSocialLinks?: boolean;
  /**
   * Texto de copyright personalizado
   */
  copyrightText?: string;
  /**
   * Año personalizado para copyright
   */
  copyrightYear?: number;
  /**
   * Enlaces adicionales a mostrar
   */
  additionalLinks?: Array<{
    label: string;
    href: string;
    external?: boolean;
  }>;
  /**
   * Contenido adicional a mostrar
   */
  children?: ReactNode;
  /**
   * Clase CSS personalizada
   */
  className?: string;
}

/**
 * Footer optimizado de la aplicación
 * Proporciona información de copyright, enlaces sociales y navegación adicional
 */
const Footer = memo<FooterProps>(
  ({
    compact = false,
    hideSocialLinks = false,
    copyrightText,
    copyrightYear,
    additionalLinks,
    children,
    className,
  }) => {
    const { t } = useTranslation();

    // Callback memoizado para validar URLs
    const isValidUrl = useCallback((url: string): boolean => {
      try {
        new URL(url);
        return true;
      } catch {
        return false;
      }
    }, []);

    // Año actual memoizado
    const currentYear = useMemo(() => {
      return copyrightYear || new Date().getFullYear();
    }, [copyrightYear]);

    // Texto de copyright memoizado
    const copyright = useMemo(() => {
      return copyrightText || `${t('appName')} © ${currentYear}`;
    }, [copyrightText, t, currentYear]);

    // Estilos memoizados del footer
    const footerStyles = useMemo(
      () => ({
        width: '100%',
        bgcolor: 'background.paper',
        color: 'text.secondary',
        borderTop: '1px solid',
        borderColor: 'divider',
        py: compact ? 1.5 : 2,
        px: 0,
        mt: 'auto', // Push footer to bottom
      }),
      [compact],
    );

    // Estilos memoizados del contenedor principal
    const containerStyles = useMemo(
      () => ({
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' } as const,
        justifyContent: 'space-between',
        alignItems: 'center',
        textAlign: { xs: 'center', sm: 'left' } as const,
        gap: compact ? 1 : 2,
      }),
      [compact],
    );

    // Estilos memoizados para iconos sociales
    const socialIconStyles = useMemo(
      () => ({
        transition: 'all 0.3s ease-in-out',
        '&:hover': {
          color: 'primary.main',
          transform: 'translateY(-2px)',
        },
        '&:focus-visible': {
          outline: '2px solid',
          outlineColor: 'primary.main',
          outlineOffset: 2,
        },
        ...(compact && { p: 0.5 }),
      }),
      [compact],
    );

    // Estilos específicos para LinkedIn
    const linkedinStyles = useMemo(
      () => ({
        ...socialIconStyles,
        '&:hover': {
          color: '#0A66C2',
          transform: 'translateY(-2px)',
        },
        '&:focus-visible': {
          outline: '2px solid',
          outlineColor: '#0A66C2',
          outlineOffset: 2,
        },
      }),
      [socialIconStyles],
    );

    return (
      <Box component="footer" sx={footerStyles} className={className}>
        <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 4 } }}>
          <Box sx={containerStyles}>
            {/* Copyright Section */}
            <Box
              display="flex"
              flexDirection="column"
              alignItems={{ xs: 'center', sm: 'flex-start' }}
            >
              <Typography
                variant={compact ? 'body2' : 'body1'}
                fontWeight="bold"
                id="footer-copyright"
                aria-label={t('footer.copyrightLabel', 'Información de copyright')}
              >
                {copyright}
              </Typography>

              {/* Additional Links */}
              {additionalLinks && additionalLinks.length > 0 && (
                <Box
                  display="flex"
                  gap={2}
                  mt={compact ? 0.5 : 1}
                  flexWrap="wrap"
                  justifyContent={{ xs: 'center', sm: 'flex-start' }}
                >
                  {additionalLinks.map(link => (
                    <Link
                      key={`${link.label}-${link.href}`}
                      href={isValidUrl(link.href) ? link.href : '#'}
                      variant="caption"
                      color="text.secondary"
                      underline="hover"
                      target={link.external ? '_blank' : '_self'}
                      rel={link.external ? 'noopener noreferrer' : undefined}
                      aria-label={
                        link.external
                          ? `${link.label} (${t('footer.opensNewTab', 'abre en nueva pestaña')})`
                          : link.label
                      }
                      onClick={!isValidUrl(link.href) ? e => e.preventDefault() : undefined}
                    >
                      {link.label}
                    </Link>
                  ))}
                </Box>
              )}
            </Box>

            {/* Social Links Section */}
            {!hideSocialLinks && (
              <Box
                component="ul"
                display="flex"
                gap={compact ? 0.5 : 1}
                alignItems="center"
                aria-label={t('footer.socialLinks', 'Enlaces de redes sociales')}
                sx={{ listStyle: 'none', p: 0, m: 0 }}
              >
                {/* GitHub */}
                <Tooltip title={t('footer.github', 'Ver en GitHub')} arrow placement="top">
                  <Box component="li" sx={{ display: 'flex' }}>
                    <IconButton
                      component="a"
                      href={isValidUrl(GITHUB_URL) ? GITHUB_URL : '#'}
                      target={isValidUrl(GITHUB_URL) ? '_blank' : '_self'}
                      rel={isValidUrl(GITHUB_URL) ? 'noopener noreferrer' : undefined}
                      aria-label={`${t('footer.githubAria', 'Visitar repositorio de GitHub')} (${t('footer.opensNewTab', 'abre en nueva pestaña')})`}
                      aria-describedby="footer-copyright"
                      sx={socialIconStyles}
                      onClick={!isValidUrl(GITHUB_URL) ? e => e.preventDefault() : undefined}
                    >
                      <GitHubIcon fontSize={compact ? 'small' : 'medium'} />
                    </IconButton>
                  </Box>
                </Tooltip>

                {/* LinkedIn */}
                <Tooltip title={t('footer.linkedin', 'Ver en LinkedIn')} arrow placement="top">
                  <Box component="li" sx={{ display: 'flex' }}>
                    <IconButton
                      component="a"
                      href={isValidUrl(LINKEDIN_URL) ? LINKEDIN_URL : '#'}
                      target={isValidUrl(LINKEDIN_URL) ? '_blank' : '_self'}
                      rel={isValidUrl(LINKEDIN_URL) ? 'noopener noreferrer' : undefined}
                      aria-label={`${t('footer.linkedinAria', 'Visitar perfil de LinkedIn')} (${t('footer.opensNewTab', 'abre en nueva pestaña')})`}
                      aria-describedby="footer-copyright"
                      sx={linkedinStyles}
                      onClick={!isValidUrl(LINKEDIN_URL) ? e => e.preventDefault() : undefined}
                    >
                      <LinkedInIcon fontSize={compact ? 'small' : 'medium'} />
                    </IconButton>
                  </Box>
                </Tooltip>
              </Box>
            )}

            {/* Additional Content */}
            {children}
          </Box>
        </Container>
      </Box>
    );
  },
);

Footer.displayName = 'Footer';

export { Footer };
