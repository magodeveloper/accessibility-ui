import CheckCircle from '@mui/icons-material/CheckCircle';
import Error from '@mui/icons-material/Error';
import SearchIcon from '@mui/icons-material/Search';
import Visibility from '@mui/icons-material/Visibility';
import Warning from '@mui/icons-material/Warning';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Container from '@mui/material/Container';
import InputAdornment from '@mui/material/InputAdornment';
import Paper from '@mui/material/Paper';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PageMetaTags } from '@/components/seo/PageMetaTags';

import { MainLayout } from '../../../components/layout/MainLayout';

// Datos simulados para la demostración
const mockAnalysisData = [
  {
    id: '00001',
    date: '09/05/2025 11:00:00',
    status: 'completed',
    url: 'https://example.com',
  },
  {
    id: '00002',
    date: '10/05/2025 14:23:00',
    status: 'completed',
    url: 'https://demo.com',
  },
  {
    id: '00003',
    date: '10/05/2025 17:35:00',
    status: 'completed',
    url: 'https://test.com',
  },
  {
    id: '00004',
    date: '11/05/2025 19:00:00',
    status: 'completed',
    url: 'https://sample.com',
  },
  {
    id: '00005',
    date: '12/05/2025 13:02:00',
    status: 'completed',
    url: 'https://website.com',
  },
];

type AnalysisStatus = 'completed' | 'warning' | 'error';

const getStatusIcon = (status: AnalysisStatus) => {
  switch (status) {
    case 'completed':
      return <CheckCircle sx={{ color: 'success.main', fontSize: 24 }} />;
    case 'warning':
      return <Warning sx={{ color: 'warning.main', fontSize: 24 }} />;
    case 'error':
      return <Error sx={{ color: 'error.main', fontSize: 24 }} />;
    default:
      return null;
  }
};

const getStatusText = (status: AnalysisStatus, t: (key: string) => string) => {
  switch (status) {
    case 'completed':
      return t('history.status.completed');
    case 'warning':
      return t('history.status.warning');
    case 'error':
      return t('history.status.error');
    default:
      return status;
  }
};

const getStatusColor = (status: AnalysisStatus) => {
  switch (status) {
    case 'completed':
      return 'success';
    case 'warning':
      return 'warning';
    case 'error':
      return 'error';
    default:
      return 'default';
  }
};

export const HistoryPage = () => {
  const { t } = useTranslation();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredData = mockAnalysisData.filter(
    item =>
      item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.date.includes(searchTerm) ||
      item.url.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const handleViewDetails = (id: string) => {
    // Simulación - en producción navegaría a los detalles del análisis
    alert(`Ver detalles del análisis ${id}`);
  };

  return (
    <MainLayout>
      <PageMetaTags
        pageKey="historyPage"
        title={t('history.title', 'Historial de análisis')}
        description={t(
          'history.description',
          'Historial de todos los análisis de accesibilidad realizados',
        )}
        keywords={['historial', 'análisis', 'accesibilidad', 'WCAG']}
      />

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography variant="h4" gutterBottom>
          {t('history.title', 'Historial de análisis')}
        </Typography>

        {/* Barra de búsqueda */}
        <Box sx={{ mb: 3 }}>
          <TextField
            fullWidth
            placeholder={t('history.search.placeholder', 'Buscar')}
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <Button variant="contained" sx={{ ml: 1 }}>
                    {t('history.search.button', 'Buscar')}
                  </Button>
                </InputAdornment>
              ),
            }}
            sx={{ maxWidth: 600 }}
          />
        </Box>

        {/* Tabla de resultados */}
        <TableContainer component={Paper} elevation={1}>
          <Table>
            <TableHead>
              <TableRow sx={{ bgcolor: 'grey.50' }}>
                <TableCell>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {t('history.table.id', 'Identificador del análisis')}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {t('history.table.date', 'Fecha')}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {t('history.table.status', 'Estado')}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2" fontWeight="bold">
                    {t('history.table.actions', 'Acciones')}
                  </Typography>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredData.map(row => (
                <TableRow key={row.id} hover>
                  <TableCell>
                    <Typography variant="body2" fontWeight="medium">
                      {row.id}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body2">{row.date}</Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {getStatusIcon(row.status as AnalysisStatus)}
                      <Chip
                        label={getStatusText(row.status as AnalysisStatus, t)}
                        color={
                          getStatusColor(row.status as AnalysisStatus) as
                            | 'default'
                            | 'primary'
                            | 'secondary'
                            | 'error'
                            | 'info'
                            | 'success'
                            | 'warning'
                        }
                        size="small"
                        variant="outlined"
                      />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Button
                      variant="text"
                      color="primary"
                      startIcon={<Visibility />}
                      onClick={() => handleViewDetails(row.id)}
                      size="small"
                    >
                      {t('history.actions.view', 'Ver')}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredData.length === 0 && (
          <Box sx={{ textAlign: 'center', py: 6 }}>
            <Typography variant="h6" color="text.secondary">
              {t('history.noResults', 'No se encontraron resultados')}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {t('history.noResultsDesc', 'Prueba con diferentes términos de búsqueda')}
            </Typography>
          </Box>
        )}

        {/* Información adicional */}
        <Box sx={{ mt: 4, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
          <Typography variant="body2" color="text.secondary">
            <strong>{t('history.info.title', 'Información:')} </strong>
            {t(
              'history.info.description',
              'Este historial muestra todos los análisis de accesibilidad realizados. Puedes buscar por ID, fecha o URL analizada.',
            )}
          </Typography>
        </Box>
      </Container>
    </MainLayout>
  );
};
