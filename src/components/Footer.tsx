// src/components/layout/Footer.tsx
import { Box, Typography, Link } from '@mui/material';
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
          {t('appName')} © {new Date().getFullYear()} — {t('devTeam')}
        </Typography>

        <Box mt={{ xs: 1, sm: 0 }}>
          <Link href="/info" underline="hover" sx={{ mx: 1 }}>
            {t('menu.info')}
          </Link>
          <Link href="/ayuda" underline="hover" sx={{ mx: 1 }}>
            {t('menu.help')}
          </Link>
        </Box>
      </Box>
    </Box>
  );
};