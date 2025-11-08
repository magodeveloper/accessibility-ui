import AssessmentIcon from '@mui/icons-material/Assessment';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import BarChartIcon from '@mui/icons-material/BarChart';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import DescriptionIcon from '@mui/icons-material/Description';
import InsightsIcon from '@mui/icons-material/Insights';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import PsychologyIcon from '@mui/icons-material/Psychology';
import RocketLaunchIcon from '@mui/icons-material/RocketLaunch';
import SecurityIcon from '@mui/icons-material/Security';
import SpeedIcon from '@mui/icons-material/Speed';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import { alpha, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { MainLayout } from '@/components/layout/MainLayout';
import { useAuth } from '@/hooks/useAuth';

const MotionBox = motion(Box);
const MotionCard = motion(Card);

export const DashboardPage = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { isAuthenticated } = useAuth();

  const features = [
    {
      icon: <AssessmentIcon sx={{ fontSize: 40 }} />,
      title: t('dashboard.landing.features.wcagAnalysis.title'),
      description: t('dashboard.landing.features.wcagAnalysis.description'),
      gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
    {
      icon: <BarChartIcon sx={{ fontSize: 40 }} />,
      title: t('dashboard.landing.features.graphicalReports.title'),
      description: t('dashboard.landing.features.graphicalReports.description'),
      gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    },
    {
      icon: <PsychologyIcon sx={{ fontSize: 40 }} />,
      title: t('dashboard.landing.features.intelligentAI.title'),
      description: t('dashboard.landing.features.intelligentAI.description'),
      gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    },
    {
      icon: <DescriptionIcon sx={{ fontSize: 40 }} />,
      title: t('dashboard.landing.features.multipleFormats.title'),
      description: t('dashboard.landing.features.multipleFormats.description'),
      gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    },
    {
      icon: <SpeedIcon sx={{ fontSize: 40 }} />,
      title: t('dashboard.landing.features.fastAnalysis.title'),
      description: t('dashboard.landing.features.fastAnalysis.description'),
      gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    },
    {
      icon: <SecurityIcon sx={{ fontSize: 40 }} />,
      title: t('dashboard.landing.features.guaranteedCompliance.title'),
      description: t('dashboard.landing.features.guaranteedCompliance.description'),
      gradient: 'linear-gradient(135deg, #30cfd0 0%, #330867 100%)',
    },
  ];

  const wcagLevels = [
    { level: 'A', color: '#43e97b', description: t('dashboard.landing.wcagLevels.basic') },
    { level: 'AA', color: '#4facfe', description: t('dashboard.landing.wcagLevels.medium') },
    { level: 'AAA', color: '#667eea', description: t('dashboard.landing.wcagLevels.advanced') },
  ];

  const stats = [
    { value: '3', label: t('dashboard.landing.stats.wcagVersions'), icon: <VerifiedUserIcon /> },
    {
      value: '86',
      label: t('dashboard.landing.stats.criteriaEvaluated'),
      icon: <CheckCircleIcon />,
    },
    { value: '5+', label: t('dashboard.landing.stats.reportFormats'), icon: <DescriptionIcon /> },
    {
      value: 'IA',
      label: t('dashboard.landing.stats.intelligentAnalysis'),
      icon: <AutoAwesomeIcon />,
    },
  ];

  return (
    <MainLayout maxWidth={false} containerPadding={{ xs: 0, sm: 0 }}>
      {/* Hero Section */}
      <Box
        sx={{
          position: 'relative',
          overflow: 'hidden',
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)} 0%, ${alpha(theme.palette.secondary.main, 0.05)} 100%)`,
          pt: { xs: 8, md: 12 },
          pb: { xs: 8, md: 12 },
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background:
              'radial-gradient(circle at 20% 50%, rgba(102, 126, 234, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(245, 87, 108, 0.1) 0%, transparent 50%)',
            pointerEvents: 'none',
          },
        }}
      >
        <Container maxWidth="lg">
          <MotionBox
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            sx={{ textAlign: 'center', position: 'relative', zIndex: 1 }}
          >
            {/* Badge */}
            <MotionBox
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              sx={{ mb: 3, display: 'flex', justifyContent: 'center' }}
            >
              <Box
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 1,
                  px: 2.5,
                  py: 1,
                  borderRadius: '50px',
                  border: `2px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                  bgcolor: alpha(theme.palette.primary.main, 0.05),
                  backdropFilter: 'blur(10px)',
                }}
              >
                <RocketLaunchIcon
                  sx={{
                    fontSize: 20,
                    color: theme.palette.primary.main,
                  }}
                />
                <Typography
                  sx={{
                    fontSize: '0.875rem',
                    fontWeight: 600,
                    color: theme.palette.primary.main,
                    letterSpacing: '0.5px',
                  }}
                >
                  {t('dashboard.landing.badge')}
                </Typography>
              </Box>
            </MotionBox>

            {/* Main Title */}
            <Typography
              variant="h1"
              sx={{
                fontSize: { xs: '2.5rem', sm: '3.5rem', md: '4.5rem' },
                fontWeight: 800,
                mb: 3,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                lineHeight: 1.2,
              }}
            >
              Accesibilidad Web
              <br />
              <Box component="span" sx={{ fontWeight: 600, fontSize: '0.85em' }}>
                Inteligente y Poderosa
              </Box>
            </Typography>

            {/* Subtitle */}
            <Typography
              variant="h5"
              sx={{
                mb: 4,
                color: 'text.secondary',
                maxWidth: '800px',
                mx: 'auto',
                fontSize: { xs: '1.1rem', md: '1.4rem' },
                fontWeight: 400,
                lineHeight: 1.6,
              }}
            >
              {t('dashboard.landing.hero.description')}{' '}
              <Box component="span" sx={{ color: 'primary.main', fontWeight: 600 }}>
                {t('dashboard.landing.hero.aiHighlight')}
              </Box>
              ,{' '}
              <Box component="span" sx={{ color: 'secondary.main', fontWeight: 600 }}>
                {t('dashboard.landing.hero.reportsHighlight')}
              </Box>{' '}
              {t('dashboard.landing.hero.complianceText')}{' '}
              <Box component="span" sx={{ color: 'primary.main', fontWeight: 600 }}>
                {t('dashboard.landing.hero.wcagText')}
              </Box>
              .
            </Typography>

            {/* CTA Buttons */}
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                size="large"
                endIcon={<SpeedIcon />}
                onClick={() => {
                  console.log('🚀 [DEBUG] Botón "Análisis Rápido" clickeado');
                  console.log('🚀 [DEBUG] isAuthenticated:', isAuthenticated);
                  console.log('🚀 [DEBUG] Navegando a /analysis...');
                  navigate('/analysis');
                }}
                sx={{
                  py: 1.8,
                  px: 4,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  borderRadius: 3,
                  textTransform: 'none',
                  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
                  boxShadow: `0 8px 32px ${alpha(theme.palette.primary.main, 0.4)}`,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: `0 12px 40px ${alpha(theme.palette.primary.main, 0.5)}`,
                  },
                }}
              >
                {t('dashboard.landing.cta.quickAnalysis')}
              </Button>
              <Button
                variant="contained"
                size="large"
                endIcon={<LockOpenIcon />}
                onClick={() => {
                  if (isAuthenticated) {
                    navigate('/analysis');
                  } else {
                    navigate('/login');
                  }
                }}
                sx={{
                  py: 1.8,
                  px: 4,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  borderRadius: 3,
                  textTransform: 'none',
                  background: `linear-gradient(135deg, ${theme.palette.secondary.main} 0%, ${theme.palette.secondary.dark} 100%)`,
                  boxShadow: `0 8px 32px ${alpha(theme.palette.secondary.main, 0.4)}`,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-2px)',
                    boxShadow: `0 12px 40px ${alpha(theme.palette.secondary.main, 0.5)}`,
                  },
                }}
              >
                {t('dashboard.landing.cta.advancedAnalysis')}
              </Button>
              <Button
                variant="outlined"
                size="large"
                endIcon={<InsightsIcon />}
                onClick={() => {
                  console.log('📊 [DEBUG] Botón "Ver Criterios WCAG" clickeado');
                  console.log('📊 [DEBUG] isAuthenticated:', isAuthenticated);
                  console.log('📊 [DEBUG] Navegando a /wcag...');
                  navigate('/wcag');
                }}
                sx={{
                  py: 1.8,
                  px: 4,
                  fontSize: '1.1rem',
                  fontWeight: 600,
                  borderRadius: 3,
                  textTransform: 'none',
                  borderWidth: 2,
                  borderColor: theme.palette.primary.main,
                  color: theme.palette.primary.main,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    borderWidth: 2,
                    transform: 'translateY(-2px)',
                    bgcolor: alpha(theme.palette.primary.main, 0.05),
                  },
                }}
              >
                {t('dashboard.landing.cta.viewCriteria')}
              </Button>
            </Box>

            {/* WCAG Levels */}
            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', mt: 4 }}>
              {wcagLevels.map((item, idx) => (
                <MotionBox
                  key={item.level}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + idx * 0.1, type: 'spring' }}
                >
                  <Chip
                    label={`WCAG ${item.level} - ${item.description}`}
                    sx={{
                      py: 2,
                      px: 1,
                      fontWeight: 600,
                      bgcolor: alpha(item.color, 0.1),
                      color: item.color,
                      border: `2px solid ${alpha(item.color, 0.3)}`,
                    }}
                  />
                </MotionBox>
              ))}
            </Box>
          </MotionBox>
        </Container>
      </Box>

      {/* Stats Section */}
      <Container maxWidth="lg" sx={{ mt: -6, mb: 8, position: 'relative', zIndex: 2 }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' },
            gap: 3,
          }}
        >
          {stats.map((stat, idx) => (
            <MotionCard
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + idx * 0.1 }}
              elevation={8}
              sx={{
                textAlign: 'center',
                py: 3,
                background:
                  theme.palette.mode === 'dark'
                    ? alpha(theme.palette.background.paper, 0.9)
                    : 'white',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  transform: 'translateY(-8px)',
                  boxShadow: `0 12px 40px ${alpha(theme.palette.primary.main, 0.2)}`,
                },
              }}
            >
              <Box sx={{ color: 'primary.main', mb: 1 }}>{stat.icon}</Box>
              <Typography variant="h3" sx={{ fontWeight: 800, mb: 0.5 }}>
                {stat.value}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>
                {stat.label}
              </Typography>
            </MotionCard>
          ))}
        </Box>
      </Container>

      {/* Features Section */}
      <Container maxWidth="lg" sx={{ py: 8 }}>
        <MotionBox
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          sx={{ textAlign: 'center', mb: 6 }}
        >
          <Typography
            variant="h2"
            sx={{
              fontSize: { xs: '2rem', md: '3rem' },
              fontWeight: 800,
              mb: 2,
            }}
          >
            {t('dashboard.landing.features.title')}{' '}
            <Box
              component="span"
              sx={{
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {t('dashboard.landing.features.titleHighlight')}
            </Box>
          </Typography>
          <Typography variant="h6" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
            {t('dashboard.landing.features.subtitle')}
          </Typography>
        </MotionBox>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', md: 'repeat(3, 1fr)' },
            gap: 4,
          }}
        >
          {features.map((feature, idx) => (
            <MotionCard
              key={feature.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.1, duration: 0.5 }}
              elevation={4}
              sx={{
                height: '100%',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.4s ease',
                '&:hover': {
                  transform: 'translateY(-12px)',
                  boxShadow: `0 16px 48px ${alpha(theme.palette.primary.main, 0.2)}`,
                },
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: '4px',
                  background: feature.gradient,
                },
              }}
            >
              <CardContent sx={{ p: 4 }}>
                <Box
                  sx={{
                    width: 70,
                    height: 70,
                    borderRadius: 3,
                    background: feature.gradient,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    mb: 2,
                    boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.3)}`,
                  }}
                >
                  {feature.icon}
                </Box>
                <Typography variant="h5" sx={{ fontWeight: 700, mb: 1.5 }}>
                  {feature.title}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.7 }}>
                  {feature.description}
                </Typography>
              </CardContent>
            </MotionCard>
          ))}
        </Box>
      </Container>

      {/* CTA Section */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
          py: 10,
          mt: 8,
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background:
              'radial-gradient(circle at 20% 50%, rgba(255, 255, 255, 0.1) 0%, transparent 50%)',
            pointerEvents: 'none',
          },
        }}
      >
        <Container maxWidth="md">
          <MotionBox
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            sx={{ textAlign: 'center', position: 'relative', zIndex: 1 }}
          >
            <Typography
              variant="h2"
              sx={{
                fontSize: { xs: '2rem', md: '3rem' },
                fontWeight: 800,
                color: 'white',
                mb: 2,
              }}
            >
              {t('dashboard.landing.finalCta.title')}
            </Typography>
            <Typography
              variant="h6"
              sx={{
                color: alpha('#fff', 0.9),
                mb: 4,
                fontSize: { xs: '1.1rem', md: '1.3rem' },
              }}
            >
              {t('dashboard.landing.finalCta.description')}
            </Typography>
            <Button
              variant="contained"
              size="large"
              endIcon={<RocketLaunchIcon />}
              onClick={() => navigate('/analysis')}
              sx={{
                py: 2,
                px: 5,
                fontSize: '1.2rem',
                fontWeight: 700,
                borderRadius: 3,
                textTransform: 'none',
                bgcolor: 'white',
                color: 'primary.main',
                boxShadow: `0 8px 32px ${alpha('#000', 0.3)}`,
                transition: 'all 0.3s ease',
                '&:hover': {
                  bgcolor: 'white',
                  transform: 'translateY(-4px) scale(1.05)',
                  boxShadow: `0 12px 48px ${alpha('#000', 0.4)}`,
                },
              }}
            >
              {t('dashboard.landing.cta.getStarted')}
            </Button>
          </MotionBox>
        </Container>
      </Box>
    </MainLayout>
  );
};
