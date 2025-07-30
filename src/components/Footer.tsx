// src/components/layout/Footer.tsx
import { Box, Typography, IconButton, Tooltip } from '@mui/material';
import { GitHub, LinkedIn } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';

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
        <Typography variant="body2">
          {t('appName')} © {new Date().getFullYear()} - {t('devTeam')}
        </Typography>

        {/* Redes sociales */}
        <Box mt={{ xs: 1, sm: 0 }} display="flex" gap={1}>
          <Tooltip title="GitHub" arrow>
            <IconButton
              href="https://github.com/magodeveloper/accessibility-ui.git"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              sx={{
                transition: 'color 0.3s',
                '&:hover': { color: 'primary.main' },
              }}
            >
              <GitHub />
            </IconButton>
          </Tooltip>

          <Tooltip title="LinkedIn" arrow>
            <IconButton
              href="https://www.linkedin.com/in/geovanny-camacho/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              sx={{
                transition: 'color 0.3s',
                '&:hover': { color: '#0A66C2' }, // Color oficial de LinkedIn
              }}
            >
              <LinkedIn />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>
    </Box>
  );
};