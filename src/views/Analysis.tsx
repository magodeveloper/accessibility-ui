/**
 * @fileoverview Analysis View - Página Principal de Análisis de Accesibilidad
 *
 * @module views/Analysis
 * @description
 * Vista principal para iniciar nuevos análisis de accesibilidad web. Proporciona
 * una interfaz limpia y profesional con un formulario completo para configurar
 * y ejecutar análisis automáticos de accesibilidad en sitios web o código HTML.
 *
 * Esta página es el punto de entrada principal para usuarios que desean evaluar
 * la accesibilidad de sus sitios web utilizando herramientas automatizadas
 * estándar de la industria.
 *
 * ## 🎯 Características Principales
 *
 * ### Estructura Visual
 * - **Layout Responsive**: Container con maxWidth "md" (960px) para legibilidad óptima
 * - **Paper Elevation**: Tarjeta elevada con sombra (elevation 3) para jerarquía visual
 * - **Centered Content**: Contenido centrado vertical y horizontalmente
 * - **Padding Adaptativo**: Padding responsive (3 en xs, 5 en sm+)
 * - **Border Radius**: Esquinas redondeadas (4 = 32px) para diseño moderno
 *
 * ### Componentes Integrados
 * - **MainLayout**: Layout principal de la aplicación con navegación
 * - **AnalysisForm**: Formulario completo de configuración de análisis
 * - **Typography**: Títulos y subtítulos con jerarquía semántica
 *
 * ### Accesibilidad (WCAG 2.1 AA)
 * - **Semantic HTML**: Uso de elementos semánticos (main, h1)
 * - **ARIA Labels**: aria-labelledby vincula el contenido con el título
 * - **Keyboard Navigation**: Totalmente navegable con teclado
 * - **Focus Management**: Orden de foco lógico y visible
 * - **Screen Reader Support**: Labels y estructura semántica apropiada
 *
 * ### Internacionalización (i18n)
 * - Todas las cadenas de texto están internacionalizadas
 * - Namespace: 'analysis'
 * - Keys utilizadas:
 *   - `analysis.title` - Título principal de la página
 *   - `analysis.subtitle` - Subtítulo descriptivo
 *
 * ## 📋 Estructura de la Página
 *
 * ```
 * MainLayout
 *   └── Container (maxWidth: md, py: 5)
 *       └── Box (centered, flex column)
 *           └── Paper (elevated, rounded)
 *               ├── Typography (h4, h1) - Título
 *               ├── Typography (body1) - Subtítulo
 *               └── AnalysisForm - Formulario completo
 * ```
 *
 * ## 🎨 Diseño Visual
 *
 * ### Layout y Espaciado
 * - **Container**: maxWidth "md" (960px) para lectura óptima
 * - **Vertical Padding**: py: 5 (40px) para respiración
 * - **Paper Padding**: Responsive (24px móvil, 40px desktop)
 * - **Border Radius**: 4 (32px) para esquinas suaves
 * - **Elevation**: 3 para sombra material design
 *
 * ### Tipografía
 * - **Título**: variant h4, component h1 (semántica)
 * - **Subtítulo**: body1, color text.secondary, mb: 4
 * - **Text Align**: center para ambos títulos
 * - **GutterBottom**: Espaciado inferior en título
 *
 * ### Colores
 * - **Título**: Hereda el color del tema (text.primary)
 * - **Subtítulo**: text.secondary para menor énfasis
 * - **Fondo Paper**: background.paper del tema
 *
 * ## 🔧 Tecnologías Utilizadas
 *
 * @requires react ^18.0.0 - Librería principal de UI
 * @requires @mui/material ^5.0.0 - Material-UI components
 * @requires react-i18next ^13.0.0 - Internacionalización
 * @requires @/components/MainLayout - Layout principal
 * @requires @/components/AnalysisForm - Formulario de análisis
 *
 * ## 💡 Ejemplo de Uso
 *
 * @example
 * ```tsx
 * import { Analysis } from '@/views/Analysis';
 *
 * // En el router
 * <Route path="/analysis" element={<Analysis />} />
 * ```
 *
 * @example
 * ```tsx
 * // Con lazy loading
 * const Analysis = lazy(() => import('@/views/Analysis'));
 *
 * <Route
 *   path="/analysis"
 *   element={
 *     <Suspense fallback={<LoadingSpinner />}>
 *       <Analysis />
 *     </Suspense>
 *   }
 * />
 * ```
 *
 * ## 📱 Responsive Design
 *
 * ### Breakpoints
 * - **xs (0-600px)**: Padding 3 (24px), full width
 * - **sm (600-900px)**: Padding 5 (40px)
 * - **md (900-1200px)**: Container maxWidth aplicado
 * - **lg+ (1200px+)**: Mantiene maxWidth md
 *
 * ### Optimizaciones Móviles
 * - Padding reducido en móviles para maximizar espacio
 * - Container responsive automático
 * - Typography scale apropiada para cada tamaño
 * - Touch targets mínimo 44x44px (Material Design)
 *
 * ## ♿ Consideraciones de Accesibilidad
 *
 * - **WCAG 2.1 AA Compliant**: Cumple estándares de accesibilidad
 * - **Semantic HTML**: Estructura semántica correcta (main, h1)
 * - **ARIA Attributes**: aria-labelledby para asociaciones
 * - **Keyboard Navigation**: Tab order lógico y completo
 * - **Focus Indicators**: Indicadores de foco visibles
 * - **Color Contrast**: Contraste adecuado en todos los textos
 * - **Screen Reader**: Etiquetas y estructura comprensible
 *
 * ## 🌐 Internacionalización
 *
 * Todas las strings están externalizadas en archivos de traducción:
 *
 * ### Español (es/translation.json)
 * ```json
 * {
 *   "analysis": {
 *     "title": "Nuevo análisis de accesibilidad",
 *     "subtitle": "Completa el siguiente formulario para iniciar un análisis automático de accesibilidad web."
 *   }
 * }
 * ```
 *
 * ### Inglés (en/translation.json)
 * ```json
 * {
 *   "analysis": {
 *     "title": "New Accessibility Analysis",
 *     "subtitle": "Complete the form below to start an automatic web accessibility analysis."
 *   }
 * }
 * ```
 *
 * ## 🚀 Performance
 *
 * - **Component Light**: Componente ligero sin lógica compleja
 * - **No Heavy Computations**: Sin cálculos pesados
 * - **Memoization**: No necesaria por simplicidad
 * - **Fast Render**: Renderizado rápido
 * - **Code Splitting**: Compatible con lazy loading
 *
 * ## 📝 Notas de Implementación
 *
 * - Componente funcional simple sin estado local
 * - Solo utiliza hook useTranslation para i18n
 * - No requiere efectos secundarios (sin useEffect útil)
 * - Composición simple de componentes Material-UI
 * - MainLayout maneja navegación y estructura general
 *
 * ## 🐛 Testing
 *
 * Para testing, verificar:
 * - Renderizado correcto de título y subtítulo
 * - Presencia del componente AnalysisForm
 * - Estructura semántica (h1, main)
 * - Internacionalización funcional
 * - Responsive design en diferentes breakpoints
 *
 * ## 📚 Referencias
 *
 * @see {@link https://mui.com/material-ui/react-container/|Material-UI Container}
 * @see {@link https://mui.com/material-ui/react-paper/|Material-UI Paper}
 * @see {@link https://mui.com/material-ui/react-typography/|Material-UI Typography}
 * @see {@link https://react.i18next.com/|React i18next}
 * @see {@link https://www.w3.org/WAI/WCAG21/quickref/|WCAG 2.1 Quick Reference}
 *
 * @author Accessibility Platform Team
 * @contact accessibility-team@example.com
 * @version 1.0.0
 * @since 1.0.0
 * @created 2024-01-15
 * @lastModified 2025-11-09
 * @license MIT
 *
 * @category Views
 * @subcategory Analysis
 * @package accessibility-ui
 */

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { AnalysisForm } from '@/components/AnalysisForm';
import { AppBreadcrumbs } from '@/components/Breadcrumbs';
import { MainLayout } from '@/components/MainLayout';

/**
 * Analysis Page Component
 *
 * @component
 * @description
 * Vista principal para iniciar nuevos análisis de accesibilidad. Renderiza un
 * formulario completo dentro de un layout limpio y centrado.
 *
 * ### Responsabilidades:
 * - Renderizar el layout principal de la aplicación
 * - Mostrar título y subtítulo internacionalizados
 * - Integrar el formulario de análisis (AnalysisForm)
 * - Proporcionar estructura semántica y accesible
 * - Mantener diseño responsive
 *
 * ### Estructura Visual:
 * - Container centrado con maxWidth "md"
 * - Paper elevado con padding responsive
 * - Títulos centrados con jerarquía clara
 * - Formulario integrado debajo de los títulos
 *
 * @returns {JSX.Element} Página completa de análisis con MainLayout
 *
 * @example
 * ```tsx
 * // Uso básico en router
 * <Route path="/analysis" element={<Analysis />} />
 * ```
 *
 * @example
 * ```tsx
 * // Con lazy loading
 * const Analysis = lazy(() => import('@/views/Analysis'));
 * ```
 *
 * @accessibility
 * - WCAG 2.1 AA compliant
 * - Estructura semántica con h1 y main
 * - aria-labelledby vincula contenido con título
 * - Totalmente navegable con teclado
 *
 * @i18n
 * - Título: 'analysis.title'
 * - Subtítulo: 'analysis.subtitle'
 *
 * @see {@link AnalysisForm} - Formulario de configuración de análisis
 * @see {@link MainLayout} - Layout principal de la aplicación
 */
export const Analysis = () => {
  /**
   * Hook de internacionalización para traducciones.
   * @type {TFunction}
   */
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container maxWidth="md" sx={{ py: 5 }} component="main">
        <AppBreadcrumbs />
        <Box
          aria-labelledby="analysis-title"
          display="flex"
          flexDirection="column"
          alignItems="center"
        >
          <Paper elevation={3} sx={{ p: { xs: 3, sm: 5 }, borderRadius: 4, width: '100%' }}>
            <Typography
              id="analysis-title"
              variant="h4"
              component="h1"
              gutterBottom
              textAlign="center"
            >
              {t('analysis.title')}
            </Typography>

            <Typography variant="body1" textAlign="center" color="text.secondary" mb={4}>
              {t('analysis.subtitle')}
            </Typography>

            <AnalysisForm />
          </Paper>
        </Box>
      </Container>
    </MainLayout>
  );
};
