/**
 * @fileoverview Footer optimizado con i18n, accesibilidad y enlaces sociales
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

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

const GITHUB_URL = import.meta.env.VITE_GITHUB_URL || 'https://github.com';
const LINKEDIN_URL = import.meta.env.VITE_LINKEDIN_URL || 'https://linkedin.com';

interface FooterProps {
  compact?: boolean;
  hideSocialLinks?: boolean;
  copyrightText?: string;
  copyrightYear?: number;
  additionalLinks?: Array<{
    label: string;
    href: string;
    external?: boolean;
  }>;
  children?: ReactNode;
  className?: string;
}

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

    const isValidUrl = useCallback((url: string): boolean => {
      try {
        new URL(url);
        return true;
      } catch {
        return false;
      }
    }, []);

    const currentYear = useMemo(() => copyrightYear || new Date().getFullYear(), [copyrightYear]);

    const copyright = useMemo(
      () => copyrightText || `${t('appName')} © ${currentYear}`,
      [copyrightText, t, currentYear],
    );

    const footerStyles = useMemo(
      () => ({
        width: '100%',
        bgcolor: 'background.paper',
        color: 'text.secondary',
        borderTop: '1px solid',
        borderColor: 'divider',
        py: compact ? 1.5 : 2,
        px: 0,
        mt: 'auto',
      }),
      [compact],
    );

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

    const linkedinStyles = useMemo(
      () => ({
        ...socialIconStyles,
        '&:hover': { color: '#0A66C2', transform: 'translateY(-2px)' },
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
                      onClick={isValidUrl(link.href) ? undefined : e => e.preventDefault()}
                    >
                      {link.label}
                    </Link>
                  ))}
                </Box>
              )}
            </Box>

            {!hideSocialLinks && (
              <Box
                component="ul"
                display="flex"
                gap={compact ? 0.5 : 1}
                alignItems="center"
                aria-label={t('footer.socialLinks', 'Enlaces de redes sociales')}
                sx={{ listStyle: 'none', p: 0, m: 0 }}
              >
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
                      onClick={isValidUrl(GITHUB_URL) ? undefined : e => e.preventDefault()}
                    >
                      <GitHubIcon fontSize={compact ? 'small' : 'medium'} />
                    </IconButton>
                  </Box>
                </Tooltip>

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
                      onClick={isValidUrl(LINKEDIN_URL) ? undefined : e => e.preventDefault()}
                    >
                      <LinkedInIcon fontSize={compact ? 'small' : 'medium'} />
                    </IconButton>
                  </Box>
                </Tooltip>
              </Box>
            )}

            {children}
          </Box>
        </Container>
      </Box>
    );
  },
);

Footer.displayName = 'Footer';

export { Footer };
