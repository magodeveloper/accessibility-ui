// src/components/layout/Footer.tsx
import { Box, Typography, IconButton, Tooltip } from '@mui/material';
import { GitHub, LinkedIn } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

const GITHUB_URL = import.meta.env.VITE_GITHUB_URL;
const LINKEDIN_URL = import.meta.env.VITE_LINKEDIN_URL;

export const Footer = () => {
  const { t } = useTranslation();

  return (
    <Box
      component="footer"
      sx={{
        width: '100%',
        bgcolor: 'background.paper',
        color: 'text.secondary',
        borderTop: '1px solid',
        borderColor: 'divider',
        py: 2,
        px: { xs: 2, sm: 4 },
      }}
    >
      <Box
        maxWidth="xl"
        mx="auto"
        display="flex"
        flexDirection={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems="center"
        textAlign={{ xs: 'center', sm: 'left' }}
      >
       <Typography
          variant="body1"
          fontWeight="bold"
          textAlign="center"
          id="footer-info"
        >
          {t('appName')} © {new Date().getFullYear()}
        </Typography>

        <Box mt={{ xs: 1, sm: 0 }} display="flex" gap={1}>
          {/* GitHub */}
          <Tooltip title={t('footer.github')} arrow>
            <IconButton
              href={GITHUB_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('footer.githubAria')}
              aria-describedby="footer-info"
              sx={{
                transition: 'color 0.3s',
                '&:hover': { color: 'primary.main' },
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: 'primary.main',
                  outlineOffset: 2,
                },
              }}
            >
              <GitHub />
              <span className="sr-only">{t('footer.opensNewTab')}</span>
            </IconButton>
          </Tooltip>

          {/* LinkedIn */}
          <Tooltip title={t('footer.linkedin')} arrow>
            <IconButton
              href={LINKEDIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t('footer.linkedinAria')}
              aria-describedby="footer-info"
              sx={{
                transition: 'color 0.3s',
                '&:hover': { color: '#0A66C2' },
                '&:focus-visible': {
                  outline: '2px solid',
                  outlineColor: '#0A66C2',
                  outlineOffset: 2,
                },
              }}
            >
              <LinkedIn />
              <span className="sr-only">{t('footer.opensNewTab')}</span>
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
};