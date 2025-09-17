import {
  Error as ErrorIcon,
  Warning as WarningIcon,
  Info as InfoIcon,
  CheckCircle as CheckCircleIcon,
} from '@mui/icons-material';
import {
  Container,
  Typography,
  Card,
  CardContent,
  Grid,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  Paper,
} from '@mui/material';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';

// Datos hardcodeados del análisis
const mockAnalysisData = {
  meta: {
    url: 'https://www.elcomercio.com/',
    tool: 'equal-access',
    duration: 20226,
  },
  stats: {
    violations: 104,
    needsReview: 96,
    recommendations: 9,
    passes: 4750,
  },
  items: [
    {
      id: 'style_color_misuse',
      type: 'needsReview',
      impact: 'minor',
      help: 'Verify color is not used as the only visual means of conveying information',
      target: '/document[1]',
    },
    {
      id: 'aria_banner_label_unique',
      type: 'violation',
      impact: 'serious',
      help: 'Multiple elements with "banner" role do not have unique labels',
      target: '/document[1]/banner[1]',
    },
    {
      id: 'element_tabbable_unobscured',
      type: 'needsReview',
      impact: 'minor',
      help: 'Confirm that when the element receives focus, it is not covered',
      target: '/document[1]/banner[1]/button[1]',
    },
    {
      id: 'img_alt_valid',
      type: 'violation',
      impact: 'serious',
      help: 'The image has neither an accessible name nor is marked as decorative',
      target: '/document[1]/navigation[1]/link[1]/img[1]',
    },
    {
      id: 'text_contrast_sufficient',
      type: 'violation',
      impact: 'serious',
      help: 'Text contrast of 3.19 with its background is less than the WCAG AA minimum',
      target: '/document[1]/link[37]',
    },
  ],
};

const AnalysisResultsPage: React.FC = () => {
  const { t } = useTranslation();
  const { _id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const { stats, items, meta } = mockAnalysisData;

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'violation':
        return <ErrorIcon color="error" />;
      case 'needsReview':
        return <WarningIcon color="warning" />;
      case 'recommendation':
        return <InfoIcon color="info" />;
      default:
        return <InfoIcon />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'violation':
        return 'error';
      case 'needsReview':
        return 'warning';
      case 'recommendation':
        return 'info';
      default:
        return 'default';
    }
  };

  const handleNewAnalysis = () => {
    navigate('/analysis');
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      {/* Encabezado */}
      <Box mb={4}>
        <Typography variant="h4" component="h1" gutterBottom>
          Resultados del Análisis de Accesibilidad
        </Typography>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          Análisis de: {meta.url}
        </Typography>
        <Button variant="outlined" onClick={handleNewAnalysis} sx={{ mt: 2 }}>
          Nuevo Análisis
        </Button>
      </Box>

      {/* Métricas principales */}
      <Grid container spacing={3} mb={4}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#ffebee' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" color="error.main">
                    {stats.violations}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Violaciones
                  </Typography>
                </Box>
                <ErrorIcon sx={{ fontSize: 48, color: 'error.main', opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#fff3e0' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" color="warning.main">
                    {stats.needsReview}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Necesita Revisión
                  </Typography>
                </Box>
                <WarningIcon sx={{ fontSize: 48, color: 'warning.main', opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#e3f2fd' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" color="info.main">
                    {stats.recommendations}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Recomendaciones
                  </Typography>
                </Box>
                <InfoIcon sx={{ fontSize: 48, color: 'info.main', opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#e8f5e8' }}>
            <CardContent>
              <Box display="flex" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="h4" color="success.main">
                    {stats.passes}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Elementos Correctos
                  </Typography>
                </Box>
                <CheckCircleIcon sx={{ fontSize: 48, color: 'success.main', opacity: 0.8 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabla de resultados */}
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Detalles del Análisis ({items.length} elementos)
          </Typography>
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Tipo</TableCell>
                  <TableCell>ID</TableCell>
                  <TableCell>Impacto</TableCell>
                  <TableCell>Descripción</TableCell>
                  <TableCell>Elemento</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items
                  .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  .map((item, index) => (
                    <TableRow key={`${item.id}-${index}`}>
                      <TableCell>
                        <Box display="flex" alignItems="center" gap={1}>
                          {getTypeIcon(item.type)}
                          <Chip
                            label={item.type}
                            color={getTypeColor(item.type) as any}
                            size="small"
                          />
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" sx={{ fontFamily: 'monospace' }}>
                          {item.id}
                        </Typography>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={item.impact}
                          color={item.impact === 'serious' ? 'warning' : 'default'}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">{item.help}</Typography>
                      </TableCell>
                      <TableCell>
                        <Typography
                          variant="body2"
                          sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
                        >
                          {item.target}
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={items.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            onRowsPerPageChange={e => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
          />
        </CardContent>
      </Card>
    </Container>
  );
};

export default AnalysisResultsPage;
