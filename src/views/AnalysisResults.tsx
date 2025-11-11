import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import CircularProgress from '@mui/material/CircularProgress';
import Collapse from '@mui/material/Collapse';
import Container from '@mui/material/Container';
import Divider from '@mui/material/Divider';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';

import { MainLayout } from '@/components/MainLayout';
import { useAnalysisById } from '@/hooks/useAnalysis';

// Utilidades
const formatDuration = (ms: number | null): string => {
  if (!ms) return 'N/A';
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
};

const formatDate = (isoDate: string): string => {
  return new Date(isoDate).toLocaleString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getSeverityColor = (severity: string): 'error' | 'warning' | 'default' => {
  if (severity === 'high') return 'error';
  if (severity === 'medium') return 'warning';
  return 'default';
};

const formatToolName = (toolUsed: string): string => {
  if (toolUsed === 'both') return 'Axe-core + Equal Access';
  if (toolUsed === 'axecore') return 'Axe-core';
  if (toolUsed === 'equalaccess') return 'Equal Access';
  return toolUsed;
};

// Componente para fila expandible con errores
interface ErrorDetail {
  wcagCriterionId: number;
  errorCode: string;
  description: string;
  location: string;
}

interface ResultData {
  id: number;
  wcagCriterion: string;
  level: string;
  severity: string;
  description: string;
  errors: ErrorDetail[];
}

const ResultRow = ({ result }: { result: ResultData }) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <TableRow>
        <TableCell>
          <IconButton
            size="small"
            onClick={() => setOpen(!open)}
            disabled={!result.errors || result.errors.length === 0}
          >
            <ExpandMoreIcon
              sx={{
                transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
                transition: 'transform 0.3s',
              }}
            />
          </IconButton>
        </TableCell>
        <TableCell>{result.id}</TableCell>
        <TableCell>
          <Chip label={result.wcagCriterion} size="small" color="primary" />
        </TableCell>
        <TableCell>
          <Chip
            label={result.level}
            size="small"
            color={result.level === 'violation' ? 'error' : 'warning'}
          />
        </TableCell>
        <TableCell>
          <Chip label={result.severity} size="small" color={getSeverityColor(result.severity)} />
        </TableCell>
        <TableCell sx={{ maxWidth: 400 }}>{result.description}</TableCell>
        <TableCell align="center">
          <Chip label={result.errors.length} size="small" color="error" />
        </TableCell>
      </TableRow>
      <TableRow>
        <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={7}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 2 }}>
              <Typography variant="h6" gutterBottom component="div" color="error">
                🔴 Errores Detectados ({result.errors.length})
              </Typography>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ bgcolor: 'error.light' }}>
                    <TableCell>
                      <strong>Código</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Descripción</strong>
                    </TableCell>
                    <TableCell>
                      <strong>Ubicación</strong>
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {result.errors.map((err: ErrorDetail) => (
                    <TableRow key={`${result.id}-${err.wcagCriterionId}-${err.errorCode}`}>
                      <TableCell>
                        <Chip label={err.errorCode} size="small" color="error" variant="outlined" />
                      </TableCell>
                      <TableCell>{err.description}</TableCell>
                      <TableCell>
                        <Box component="code" sx={{ fontSize: '0.875rem', color: 'error.main' }}>
                          {err.location}
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
};

const AnalysisResults = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, isLoading, error } = useAnalysisById(Number(id));

  if (isLoading) {
    return (
      <MainLayout>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
            <CircularProgress size={60} />
          </Box>
        </Container>
      </MainLayout>
    );
  }

  if (error || !data?.analysis) {
    return (
      <MainLayout>
        <Container maxWidth="xl" sx={{ py: 4 }}>
          <Alert severity="error" sx={{ mb: 3 }}>
            <Typography>Error al cargar el análisis</Typography>
          </Alert>
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/history')}>
            Volver
          </Button>
        </Container>
      </MainLayout>
    );
  }

  const analysis = data.analysis;

  return (
    <MainLayout>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate('/history')} sx={{ mb: 3 }}>
          Volver
        </Button>
        <Typography variant="h4">Análisis #{analysis.id}</Typography>

        {/* Información General */}
        <Card sx={{ mt: 3, mb: 3 }}>
          <CardContent>
            <Typography variant="h5" gutterBottom>
              📋 Información General
            </Typography>
            <Divider sx={{ my: 2 }} />
            <Stack spacing={2}>
              <Box>
                <strong>Fecha:</strong> {formatDate(analysis.dateAnalysis)}
              </Box>
              <Box>
                <strong>URL:</strong> {analysis.sourceUrl || 'N/A'}
              </Box>
              <Box>
                <strong>Herramienta:</strong>{' '}
                <Chip label={formatToolName(analysis.toolUsed)} size="small" />
              </Box>
              <Box>
                <strong>Duración:</strong> {formatDuration(analysis.durationMs)}
              </Box>
              <Box>
                <strong>WCAG:</strong> {analysis.wcagVersion} / {analysis.wcagLevel}
              </Box>
              <Box>
                <strong>Estado:</strong>{' '}
                <Chip label={analysis.status} color="success" size="small" />
              </Box>
              <Box sx={{ p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                <strong>Resumen:</strong>
                <Typography variant="body2" sx={{ mt: 1 }}>
                  {analysis.summaryResult}
                </Typography>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {/* Estadísticas Axe-core */}
        {(analysis.axeViolations !== null ||
          analysis.toolUsed === 'axecore' ||
          analysis.toolUsed === 'both') && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom color="primary">
                🔍 Axe-core
              </Typography>
              <Divider sx={{ my: 2 }} />
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell>
                        <strong>Métrica</strong>
                      </TableCell>
                      <TableCell align="right">
                        <strong>Valor</strong>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>Violaciones</TableCell>
                      <TableCell align="right">
                        <Chip
                          label={analysis.axeViolations || 0}
                          color={analysis.axeViolations ? 'error' : 'success'}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Necesita Revisión</TableCell>
                      <TableCell align="right">
                        <Chip label={analysis.axeNeedsReview || 0} size="small" />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Aprobadas</TableCell>
                      <TableCell align="right">
                        <Chip label={analysis.axePasses || 0} color="success" size="small" />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Incompletas</TableCell>
                      <TableCell align="right">
                        <Chip label={analysis.axeIncomplete || 0} color="warning" size="small" />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        )}

        {/* Estadísticas Equal Access */}
        {(analysis.eaViolations !== null ||
          analysis.toolUsed === 'equalaccess' ||
          analysis.toolUsed === 'both') && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom color="secondary">
                🔍 Equal Access
              </Typography>
              <Divider sx={{ my: 2 }} />
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell>
                        <strong>Métrica</strong>
                      </TableCell>
                      <TableCell align="right">
                        <strong>Valor</strong>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    <TableRow>
                      <TableCell>Violaciones</TableCell>
                      <TableCell align="right">
                        <Chip
                          label={analysis.eaViolations || 0}
                          color={analysis.eaViolations ? 'error' : 'success'}
                          size="small"
                        />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Necesita Revisión</TableCell>
                      <TableCell align="right">
                        <Chip label={analysis.eaNeedsReview || 0} size="small" />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Aprobadas</TableCell>
                      <TableCell align="right">
                        <Chip label={analysis.eaPasses || 0} color="success" size="small" />
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Incompletas</TableCell>
                      <TableCell align="right">
                        <Chip label={analysis.eaIncomplete || 0} color="warning" size="small" />
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        )}

        {/* Resultados DB */}
        {analysis.results && analysis.results.length > 0 && (
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Typography variant="h5" gutterBottom>
                🗄️ Resultados de Base de Datos ({analysis.results.length})
              </Typography>
              <Divider sx={{ my: 2 }} />
              <TableContainer component={Paper} variant="outlined">
                <Table size="small">
                  <TableHead>
                    <TableRow sx={{ bgcolor: 'grey.50' }}>
                      <TableCell sx={{ width: 50 }}>
                        <strong>Ver</strong>
                      </TableCell>
                      <TableCell>
                        <strong>ID</strong>
                      </TableCell>
                      <TableCell>
                        <strong>WCAG</strong>
                      </TableCell>
                      <TableCell>
                        <strong>Nivel</strong>
                      </TableCell>
                      <TableCell>
                        <strong>Severidad</strong>
                      </TableCell>
                      <TableCell>
                        <strong>Descripción</strong>
                      </TableCell>
                      <TableCell align="center">
                        <strong>Errores</strong>
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {analysis.results.map(result => (
                      <ResultRow key={result.id} result={result} />
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        )}

        <Alert severity="info">
          💡 Todos los datos provienen del backend y se muestran para verificación
        </Alert>
      </Container>
    </MainLayout>
  );
};

export default AnalysisResults;
