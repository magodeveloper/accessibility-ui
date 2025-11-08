import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { PageMetaTags } from '@/components/seo/PageMetaTags';

import { MainLayout } from '../../../components/layout/MainLayout';

export const HomePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <MainLayout>
      {/* Meta tags SEO para la página de inicio */}
      <PageMetaTags
        pageKey="homePage"
        title={t('home.title')}
        description={t('home.description')}
        keywords={['accesibilidad', 'análisis web', 'WCAG', 'inclusión digital']}
      />

      <Container maxWidth="md" sx={{ py: 8 }}>
        <Box textAlign="center">
          <Typography variant="h3" gutterBottom>
            {t('home.title')}
          </Typography>

          <Typography variant="h6" color="text.secondary">
            {t('home.description')}
          </Typography>

          <Box mt={4} display="flex" justifyContent="center" gap={2} flexWrap="wrap">
            <Button
              variant="contained"
              color="primary"
              size="large"
              onClick={() => navigate('/login')}
            >
              {t('home.cta_login')}
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              size="large"
              onClick={() => navigate('/dashboard')}
            >
              {t('home.cta_explore')}
            </Button>
          </Box>
        </Box>
      </Container>
    </MainLayout>
  );
};
