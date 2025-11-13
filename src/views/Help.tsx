// src/views/Help.tsx
import ExpandMore from '@mui/icons-material/ExpandMore';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { AppBreadcrumbs } from '@/components/Breadcrumbs';
import { MainLayout } from '@/components/MainLayout';

export const Help = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 6 }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 3 }}>
          <AppBreadcrumbs />
        </Box>
        <Typography variant="h4" gutterBottom>
          {t('help.title')}
        </Typography>

        <Typography variant="body1" color="text.secondary" mb={4}>
          {t('help.description')}
        </Typography>

        <Box>
          {[1, 2, 3].map(faq => (
            <Accordion key={faq}>
              <AccordionSummary expandIcon={<ExpandMore />}>
                <Typography variant="subtitle1">{t(`help.faq.q${faq}`)}</Typography>
              </AccordionSummary>
              <AccordionDetails>
                <Typography>{t(`help.faq.a${faq}`)}</Typography>
              </AccordionDetails>
            </Accordion>
          ))}
        </Box>
      </Container>
    </MainLayout>
  );
};
