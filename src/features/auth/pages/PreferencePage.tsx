import SettingsIcon from '@mui/icons-material/Settings';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import { alpha, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { MainLayout } from '@/components/layout/MainLayout';

import { PreferenceForm } from '../components/PreferenceForm';

export const PreferencePage = () => {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <MainLayout>
      <Container
        maxWidth="md"
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
      >
        <Box
          role="main"
          aria-labelledby="preference-title"
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
          minHeight="80vh"
          width="100%"
          sx={{
            py: 4,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.03)} 0%, ${alpha(theme.palette.secondary.main, 0.03)} 100%)`,
          }}
        >
          {/* Ícono de configuración */}
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 3,
              boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.25)}`,
            }}
          >
            <SettingsIcon sx={{ fontSize: 40, color: 'white' }} />
          </Box>

          <Paper
            elevation={8}
            sx={{
              p: { xs: 3, sm: 5 },
              borderRadius: 3,
              width: '100%',
              backdropFilter: 'blur(10px)',
              backgroundColor: alpha(theme.palette.background.paper, 0.9),
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            }}
          >
            <Typography
              id="preference-title"
              variant="h4"
              component="h1"
              gutterBottom
              textAlign="center"
              sx={{
                fontWeight: 700,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {t('preferences.title')}
            </Typography>

            <Typography
              variant="body1"
              textAlign="center"
              sx={{
                color: theme.palette.text.secondary,
                mb: 4,
                opacity: 0.8,
              }}
            >
              {t('preferences.subtitle')}
            </Typography>

            <PreferenceForm />
          </Paper>

          {/* Footer */}
          <Typography
            variant="caption"
            sx={{
              mt: 3,
              textAlign: 'center',
              color: theme.palette.text.secondary,
              opacity: 0.7,
            }}
          >
            {t('preferences.footer')}
          </Typography>
        </Box>
      </Container>
    </MainLayout>
  );
};
