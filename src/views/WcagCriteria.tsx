/**
 * @file WcagCriteria.tsx
 * @description Vista principal para explorar y gestionar criterios WCAG (Web Content Accessibility Guidelines).
 * Proporciona una interfaz completa para visualizar, buscar y filtrar criterios de accesibilidad
 * según principios, niveles y versiones WCAG.
 *
 * @module views/WcagCriteria
 * @requires @mui/material - Componentes de Material-UI
 * @requires react-i18next - Internacionalización
 * @requires @/components/MainLayout - Layout principal de la aplicación
 * @requires @/components/WcagCriteriaForm - Formulario/tabla de criterios WCAG
 *
 * @features
 * - Visualización completa de criterios WCAG 2.0, 2.1 y 2.2
 * - Filtros por principio (Perceptible, Operable, Comprensible, Robusto)
 * - Filtros por nivel (A, AA, AAA)
 * - Búsqueda por texto en nombre y descripción
 * - Interfaz responsive y accesible (ARIA)
 * - Soporte completo de internacionalización (ES/EN)
 *
 * @wcagCompliance
 * - role="main": Identifica el contenido principal de la página
 * - aria-labelledby: Asocia el título con la región principal
 * - Uso de encabezados semánticos (h1)
 * - Contraste de colores adecuado
 * - Navegación por teclado completa
 *
 * @author Accessibility Team
 * @created 2024
 * @modified 09/11/2025
 * @version 2.0.0
 *
 * @changelog
 * - v2.0.0: Optimización, documentación completa y eliminación de logs debug
 * - v1.5.0: Mejoras en accesibilidad y responsive design
 * - v1.0.0: Implementación inicial con filtros básicos
 *
 * @i18n Internacionalización completa
 * ✅ Traducciones disponibles en ES/EN
 * - wcag.title: Título de la página
 * - wcag.subtitle: Subtítulo descriptivo
 * - wcag.loading: Mensaje de carga
 * - wcag.error: Mensaje de error
 * - wcag.labels.*: Etiquetas de campos
 * - wcag.principles.*: Nombres de principios
 * - wcag.filters.*: Opciones de filtrado
 *
 * @example
 * // Uso básico en el router
 * import { WcagCriteria } from '@/views/WcagCriteria';
 *
 * <Route path="/wcag" element={<WcagCriteria />} />
 *
 * @relatedComponents
 * - WcagCriteriaForm: Tabla con filtros y búsqueda
 * - MainLayout: Layout wrapper con navegación
 * - useWcagCriteria: Hook para gestión de datos
 *
 * @dataFlow
 * 1. Componente se monta
 * 2. useWcagCriteria carga criterios desde JSON local
 * 3. WcagCriteriaForm recibe y renderiza los datos
 * 4. Usuario puede filtrar y buscar criterios
 * 5. Los filtros actualizan la vista en tiempo real
 */

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { AppBreadcrumbs } from '@/components/Breadcrumbs';
import { MainLayout } from '@/components/MainLayout';
import { WcagCriteriaForm } from '@/components/WcagCriteriaForm';

/**
 * Vista de Criterios WCAG
 *
 * Componente principal que renderiza la página de criterios de accesibilidad WCAG.
 * Proporciona una interfaz limpia y accesible para explorar los estándares de accesibilidad web.
 *
 * @component
 * @returns {JSX.Element} Vista completa de criterios WCAG con layout, título y formulario
 *
 * @accessibility
 * - Usa role="main" para identificar el contenido principal
 * - Implementa aria-labelledby para asociar el título
 * - Estructura semántica con encabezados apropiados
 * - Navegación por teclado completa
 *
 * @example
 * // El componente se renderiza automáticamente en la ruta /wcag
 * <WcagCriteria />
 */
export const WcagCriteria = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="lg" sx={{ py: 5 }}>
        <AppBreadcrumbs />
        <Box
          component="main"
          aria-labelledby="wcag-title"
          display="flex"
          flexDirection="column"
          alignItems="center"
        >
          <Paper elevation={3} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 4, width: '100%' }}>
            <Typography id="wcag-title" variant="h4" component="h1" gutterBottom textAlign="center">
              {t('wcag.title')}
            </Typography>

            <Typography variant="body1" textAlign="center" color="text.secondary" mb={4}>
              {t('wcag.subtitle')}
            </Typography>

            <WcagCriteriaForm />
          </Paper>
        </Box>
      </Container>
    </MainLayout>
  );
};
