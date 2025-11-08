import Home from '@mui/icons-material/Home';
import Search from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = React.memo(() => {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleGoHome = () => {
    navigate('/');
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  return (
    <Container maxWidth="md">
      <Box
        component="main"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '70vh',
          textAlign: 'center',
          py: 4,
        }}
        aria-labelledby="not-found-title"
      >
        <Search
          sx={{
            fontSize: 120,
            color: 'primary.main',
            mb: 3,
            opacity: 0.7,
          }}
          aria-hidden="true"
        />

        <Typography id="not-found-title" variant="h3" component="h1" gutterBottom color="primary">
          {t('pages.notFound.title')}
        </Typography>

        <Typography variant="h6" color="text.secondary" sx={{ mb: 1, maxWidth: 600 }}>
          {t('pages.notFound.description')}
        </Typography>

        <Typography variant="body1" color="text.secondary" sx={{ mb: 4, maxWidth: 600 }}>
          {t('pages.notFound.suggestion')}
        </Typography>

        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
          <Button variant="contained" onClick={handleGoHome} startIcon={<Home />} size="large">
            {t('pages.notFound.buttons.goHome')}
          </Button>

          <Button variant="outlined" onClick={handleGoBack} size="large">
            {t('pages.notFound.buttons.goBack')}
          </Button>
        </Box>
      </Box>
    </Container>
  );
});

NotFoundPage.displayName = 'NotFoundPage';

export default NotFoundPage;
