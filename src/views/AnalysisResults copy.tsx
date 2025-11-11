/**
 * @fileoverview Vista de Demostración de Componentes de Análisis
 * @module views/AnalysisResults
 * @description Vista con datos mock para visualizar componentes individuales
 */

import { Box, Card, CardContent, Chip, Container, Divider, Stack, Typography } from '@mui/material';

import { ImpactDistributionChart, MetricCard, TopIssuesChart } from '@/components/analysis/results';
import { MainLayout } from '@/components/MainLayout';

// Datos para gráfico de distribución de impacto
const mockImpactData = [
  { name: 'Crítico', value: 3, color: '#d32f2f', percentage: 50 },
  { name: 'Serio', value: 2, color: '#f57c00', percentage: 33.3 },
  { name: 'Moderado', value: 1, color: '#fbc02d', percentage: 16.7 },
  { name: 'Menor', value: 0, color: '#388e3c', percentage: 0 },
];

// Datos para gráfico de top errores
const mockTopIssuesData = [
  { name: 'image-alt', value: 3, color: '#dc2626' },
  { name: 'color-contrast', value: 2, color: '#ea580c' },
  { name: 'label', value: 1, color: '#f59e0b' },
  { name: 'heading-order', value: 1, color: '#eab308' },
];

/**
 * Vista de demostración de componentes individuales
 */
const AnalysisResults = () => {
  return (
    <MainLayout>
      <Container maxWidth="xl" sx={{ py: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom sx={{ mb: 4 }}>
          Demostración de Componentes de Análisis
        </Typography>

        {/* Sección: Tarjetas de Métricas */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
            1. Tarjetas de Métricas (MetricCard)
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <MetricCard
              label="Violaciones"
              value={6}
              variant="danger"
              description="Problemas críticos encontrados"
            />
            <MetricCard
              label="Aprobados"
              value={45}
              variant="success"
              description="Pruebas exitosas"
            />
            <MetricCard
              label="Incompletas"
              value={3}
              variant="warning"
              description="Necesitan revisión manual"
            />
            <MetricCard
              label="No Aplicables"
              value={12}
              variant="info"
              description="Reglas no relevantes"
            />
          </Stack>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Sección: Gráficos */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
            2. Gráficos de Visualización
          </Typography>
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={3}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" gutterBottom>
                Distribución por Impacto
              </Typography>
              <ImpactDistributionChart data={mockImpactData} />
            </Box>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" gutterBottom>
                Top 4 Errores Más Frecuentes
              </Typography>
              <TopIssuesChart data={mockTopIssuesData} />
            </Box>
          </Stack>
        </Box>

        <Divider sx={{ my: 4 }} />

        {/* Sección: Tarjetas de Grupos de Errores */}
        <Box sx={{ mb: 6 }}>
          <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
            3. Tarjetas de Grupos de Errores (Error Cards)
          </Typography>
          <Stack spacing={2}>
            {/* Error 1: Color Contrast */}
            <Card variant="outlined" sx={{ borderLeft: 4, borderLeftColor: 'error.main' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Typography variant="h6" component="h3" sx={{ flex: 1 }}>
                    color-contrast
                  </Typography>
                  <Chip label="serious" color="warning" size="small" />
                  <Chip label="WCAG AA" variant="outlined" size="small" />
                </Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Los elementos deben tener suficiente contraste de color
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                  <Chip label="2 ocurrencias" size="small" variant="outlined" />
                  <Chip label="2 nodos" size="small" variant="outlined" />
                  <Chip label="Axe Core" size="small" />
                  <Chip label="1.4.3" size="small" color="primary" variant="outlined" />
                </Box>
              </CardContent>
            </Card>

            {/* Error 2: Image Alt */}
            <Card variant="outlined" sx={{ borderLeft: 4, borderLeftColor: 'error.dark' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Typography variant="h6" component="h3" sx={{ flex: 1 }}>
                    image-alt
                  </Typography>
                  <Chip label="critical" color="error" size="small" />
                  <Chip label="WCAG A" variant="outlined" size="small" />
                </Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Las imágenes deben tener texto alternativo
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                  <Chip label="3 ocurrencias" size="small" variant="outlined" />
                  <Chip label="3 nodos" size="small" variant="outlined" />
                  <Chip label="Axe Core" size="small" />
                  <Chip label="1.1.1" size="small" color="primary" variant="outlined" />
                </Box>
              </CardContent>
            </Card>

            {/* Error 3: Form Labels */}
            <Card variant="outlined" sx={{ borderLeft: 4, borderLeftColor: 'error.dark' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Typography variant="h6" component="h3" sx={{ flex: 1 }}>
                    label
                  </Typography>
                  <Chip label="critical" color="error" size="small" />
                  <Chip label="WCAG A" variant="outlined" size="small" />
                </Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Los elementos de formulario deben tener etiquetas
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                  <Chip label="1 ocurrencia" size="small" variant="outlined" />
                  <Chip label="1 nodo" size="small" variant="outlined" />
                  <Chip label="Equal Access" size="small" />
                  <Chip label="4.1.2" size="small" color="primary" variant="outlined" />
                </Box>
              </CardContent>
            </Card>

            {/* Error 4: Heading Order */}
            <Card variant="outlined" sx={{ borderLeft: 4, borderLeftColor: 'warning.main' }}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                  <Typography variant="h6" component="h3" sx={{ flex: 1 }}>
                    heading-order
                  </Typography>
                  <Chip label="moderate" color="info" size="small" />
                  <Chip label="WCAG A" variant="outlined" size="small" />
                </Box>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Los niveles de encabezado solo deben aumentar de uno en uno
                </Typography>
                <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                  <Chip label="1 ocurrencia" size="small" variant="outlined" />
                  <Chip label="1 nodo" size="small" variant="outlined" />
                  <Chip label="Axe Core" size="small" />
                  <Chip label="1.3.1" size="small" color="primary" variant="outlined" />
                </Box>
              </CardContent>
            </Card>
          </Stack>
        </Box>

        <Box sx={{ mt: 6, p: 3, bgcolor: 'info.light', borderRadius: 2 }}>
          <Typography variant="body2" color="info.contrastText">
            💡 <strong>Nota:</strong> Esta es una demostración de los componentes individuales con
            datos mock. Los componentes reales se integrarán con datos del análisis de
            accesibilidad.
          </Typography>
        </Box>
      </Container>
    </MainLayout>
  );
};

export default AnalysisResults;
