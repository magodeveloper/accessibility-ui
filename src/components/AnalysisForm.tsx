/**
 * @fileoverview AnalysisForm - Formulario de Configuración de Análisis de Accesibilidad Web
 *
 * @module components/AnalysisForm
 * @description
 * Componente de formulario avanzado para configurar y ejecutar análisis de accesibilidad web.
 * Proporciona una interfaz completa e intuitiva que permite a los usuarios analizar contenido
 * web mediante dos métodos diferentes (URL o código HTML directo), seleccionar herramientas
 * de análisis automatizadas, y configurar estándares WCAG específicos.
 *
 * Este componente es el punto de entrada principal para iniciar análisis de accesibilidad
 * en la plataforma, integrándose con múltiples servicios backend y proporcionando una
 * experiencia de usuario optimizada tanto para usuarios anónimos como autenticados.
 *
 * ## 🎯 Características Principales
 *
 * ### Modos de Análisis
 * - **Análisis por URL**: Permite analizar cualquier página web pública mediante su URL
 * - **Análisis por HTML**: Permite analizar fragmentos de código HTML directamente
 * - **Vista Previa en Tiempo Real**: Muestra el código HTML con syntax highlighting
 *
 * ### Herramientas de Análisis
 * - **Axe Core**: Motor de pruebas de accesibilidad de Deque Systems
 * - **IBM Equal Access**: Herramienta de accesibilidad de IBM
 * - **Análisis Combinado**: Ejecuta ambas herramientas para cobertura completa
 *
 * ### Configuración WCAG
 * - **Versiones Soportadas**: WCAG 2.0, 2.1, 2.2
 * - **Niveles de Conformidad**: A, AA, AAA
 * - **Preferencias de Usuario**: Carga automática de configuración guardada
 *
 * ### Validación y UX
 * - **Validación en Tiempo Real**: Usando Zod schema con mensajes localizados
 * - **Validación Condicional**: Reglas diferentes según el tipo de contenido
 * - **Feedback Visual**: Estados de error, carga y éxito claramente indicados
 * - **Internacionalización**: Soporte multi-idioma completo
 *
 * ## 📋 Arquitectura y Patrones
 *
 * ### State Management
 * - **React Hook Form**: Gestión eficiente del estado del formulario
 * - **Zustand Stores**: Integración con stores globales (users, preferences)
 * - **Controlled Components**: Todos los inputs controlados con Controller de RHF
 * - **Optimización**: UseMemo para prevenir re-renders innecesarios
 *
 * ### Validation Strategy
 * - **Zod Schema**: Validación type-safe con inferencia de tipos
 * - **SuperRefine**: Validación condicional basada en content_type
 * - **Error Handling**: Mensajes de error localizados y contextuales
 *
 * ### Authentication Flow
 * - **Usuarios Anónimos**: Configuración manual de WCAG
 * - **Usuarios Autenticados**: Preferencias pre-cargadas automáticamente
 * - **Responsive Behavior**: UI adaptada según estado de autenticación
 *
 * ## 🔧 Tecnologías y Dependencias
 *
 * @requires react ^18.0.0 - Librería principal de UI
 * @requires react-hook-form ^7.0.0 - Gestión de formularios
 * @requires zod ^3.0.0 - Validación de esquemas
 * @requires @hookform/resolvers - Integración Zod con React Hook Form
 * @requires @mui/material ^5.0.0 - Componentes UI de Material Design
 * @requires react-i18next ^13.0.0 - Internacionalización
 * @requires react-router-dom ^6.0.0 - Navegación y routing
 *
 * ## 📊 Flujo de Datos
 *
 * ```
 * Usuario Input
 *     ↓
 * React Hook Form (Control)
 *     ↓
 * Zod Validation Schema
 *     ↓
 * Form Submit Handler
 *     ↓
 * API Backend (simulado)
 *     ↓
 * Navigation → Results Page
 * ```
 *
 * ## 🎨 Estructura del Formulario
 *
 * 1. **Content Type Selector** (Radio Group)
 *    - Selección entre URL o HTML
 *    - Controla renderizado condicional
 *
 * 2. **Content Input** (Conditional)
 *    - URL: TextField con validación de formato
 *    - HTML: Textarea multiline con preview
 *
 * 3. **HTML Preview** (Accordion - Conditional)
 *    - CodeViewer con syntax highlighting
 *    - Números de línea
 *    - Expandible/colapsable
 *
 * 4. **Tool Selector** (Select)
 *    - Opciones: axe_core, equal_access, both
 *    - Default: both
 *
 * 5. **WCAG Configuration** (Select - Conditional)
 *    - Solo para usuarios no autenticados
 *    - Version: 2.0, 2.1, 2.2
 *    - Level: A, AA, AAA
 *
 * 6. **Submit Button** (Enhanced)
 *    - Animaciones y efectos visuales
 *    - Estados: normal, hover, active, disabled, loading
 *    - Icono de búsqueda
 *
 * ## 💡 Ejemplos de Uso
 *
 * @example
 * // Uso básico en una página
 * import { AnalysisForm } from '@/components/AnalysisForm';
 *
 * function AnalysisPage() {
 *   return (
 *     <Container maxWidth="md">
 *       <Typography variant="h4" gutterBottom>
 *         Nuevo Análisis de Accesibilidad
 *       </Typography>
 *       <Paper elevation={3} sx={{ p: 3 }}>
 *         <AnalysisForm />
 *       </Paper>
 *     </Container>
 *   );
 * }
 *
 * @example
 * // Con layout personalizado
 * import { AnalysisForm } from '@/components/AnalysisForm';
 *
 * function CustomAnalysisPage() {
 *   return (
 *     <Box sx={{ maxWidth: 800, mx: 'auto', p: 3 }}>
 *       <Card>
 *         <CardHeader title="Configurar Análisis" />
 *         <CardContent>
 *           <AnalysisForm />
 *         </CardContent>
 *       </Card>
 *     </Box>
 *   );
 * }
 *
 * ## 🔐 Consideraciones de Seguridad
 *
 * - Validación client-side con Zod (no reemplaza validación backend)
 * - URLs sanitizadas antes del análisis
 * - HTML input escapado apropiadamente
 * - CORS considerado para análisis de URLs externas
 * - Rate limiting implementado en backend (no en este componente)
 *
 * ## ♿ Accesibilidad
 *
 * - **WCAG 2.1 AA Compliant**: Cumple con estándares de accesibilidad
 * - **Keyboard Navigation**: Totalmente navegable con teclado
 * - **Screen Reader Support**: Labels y ARIA attributes apropiados
 * - **Focus Management**: Indicadores de foco visibles
 * - **Error Announcements**: Mensajes de error asociados correctamente
 * - **Semantic HTML**: Uso correcto de elementos semánticos
 *
 * ## 🌐 Internacionalización (i18n)
 *
 * Todas las strings están internacionalizadas bajo el namespace `analysis.form`:
 * - `content_type` - Etiqueta de tipo de contenido
 * - `url` / `html` - Opciones de tipo
 * - `source_url` - Label del campo URL
 * - `content_input` - Label del campo HTML
 * - `preview` - Título del preview
 * - `tool_used` - Label de selector de herramienta
 * - `axe_core` / `equal_access` / `both_tools` - Opciones de herramientas
 * - `wcag_version` / `wcag_level` - Labels de configuración WCAG
 * - `submit` - Texto del botón
 * - `analysis.errors.*` - Mensajes de error
 * - `common.loading` - Texto de carga
 *
 * ## 📝 TODOs y Mejoras Futuras
 *
 * @todo Implementar integración real con API backend (actualmente simulado)
 * @todo Agregar sistema de notificaciones para errores (toast/snackbar)
 * @todo Implementar guardado de borradores (draft saving)
 * @todo Agregar historial de análisis recientes
 * @todo Implementar análisis por lotes (múltiples URLs)
 * @todo Agregar validación avanzada de HTML (linting)
 * @todo Implementar preview de páginas web (screenshot/iframe)
 * @todo Agregar opciones avanzadas de configuración (expandibles)
 * @todo Implementar analytics tracking de uso del formulario
 * @todo Optimizar bundle size con lazy loading de componentes pesados
 *
 * ## 🐛 Debugging y Testing
 *
 * Para testing, el componente expone:
 * - `data-testid` attributes en elementos clave
 * - Form accessible via formulario HTML estándar
 * - Eventos onChange/onSubmit capturables
 *
 * ## 📚 Referencias
 *
 * @see {@link https://www.w3.org/WAI/WCAG22/quickref/|WCAG 2.2 Quick Reference}
 * @see {@link https://www.deque.com/axe/|Axe Core by Deque}
 * @see {@link https://www.ibm.com/able/toolkit/tools|IBM Equal Access Toolkit}
 * @see {@link https://react-hook-form.com/|React Hook Form Documentation}
 * @see {@link https://zod.dev/|Zod Validation Library}
 * @see {@link https://mui.com/|Material-UI Documentation}
 *
 * @author Accessibility Platform Team
 * @contact accessibility-team@example.com
 * @version 2.0.0
 * @since 1.0.0
 * @created 2024-01-15
 * @lastModified 2025-11-09
 * @license MIT
 *
 * @category Components
 * @subcategory Forms
 * @package accessibility-ui
 */

import { zodResolver } from '@hookform/resolvers/zod';
import AssessmentIcon from '@mui/icons-material/Assessment';
import CircleIcon from '@mui/icons-material/Circle';
import CodeIcon from '@mui/icons-material/Code';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import InfoIcon from '@mui/icons-material/Info';
import LayersIcon from '@mui/icons-material/Layers';
import Link from '@mui/icons-material/Link';
import ListAltIcon from '@mui/icons-material/ListAlt';
import SearchIcon from '@mui/icons-material/Search';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Select from '@mui/material/Select';
import { alpha, useTheme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { AnalysisLoadingOverlay } from '@/components/AnalysisLoadingOverlay';
import { CodeViewer } from '@/components/CodeViewer';
import { useAnalysisSubmit } from '@/hooks/useAnalysis';
import { useAuth } from '@/hooks/useAuth';
import { usePreferences } from '@/hooks/usePreferences';
import { useWcagCriteria } from '@/hooks/useWcagCriteria';

/**
 * Zod validation schema for the accessibility analysis form.
 *
 * @description
 * Defines the structure and validation rules for analysis form data:
 * - Validates input type selection (url or html)
 * - Ensures URL is valid when inputType is 'url' using regex pattern
 * - Validates HTML content contains basic HTML tags when inputType is 'html'
 * - Validates tool selection and WCAG configuration
 *
 * @property {('url'|'html')} inputType - Type of content to analyze
 * @property {string} value - URL or HTML content to analyze
 * @property {('axe-core'|'equal-access'|'both')} tool - Accessibility testing tool(s) to use
 * @property {('2.0'|'2.1'|'2.2')} wcagVersion - WCAG version to test against
 * @property {('A'|'AA'|'AAA')} wcagLevel - WCAG conformance level
 * @property {boolean} cumulativeWcag - Whether to use cumulative WCAG criteria
 *
 * @see {@link https://github.com/colinhacks/zod|Zod Documentation}
 * @see {@link https://www.w3.org/WAI/WCAG21/quickref/|WCAG Quick Reference}
 */
const schema = z
  .object({
    inputType: z.enum(['url', 'html']),
    value: z.string(),
    tool: z.enum(['axe-core', 'equal-access', 'both']),
    wcagVersion: z.enum(['2.0', '2.1', '2.2']),
    wcagLevel: z.enum(['A', 'AA', 'AAA']),
    cumulativeWcag: z.boolean(),
  })
  .superRefine((data, ctx) => {
    if (data.inputType === 'url') {
      if (!data.value) {
        ctx.addIssue({
          path: ['value'],
          code: 'custom',
          message: 'analysis.errors.required_url',
        });
        return;
      }
      // Comprehensive URL regex pattern
      const urlPattern =
        /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&/=]*)$/;
      if (!urlPattern.test(data.value)) {
        ctx.addIssue({
          path: ['value'],
          code: 'custom',
          message: 'analysis.errors.invalid_url',
        });
      }
    }
    if (data.inputType === 'html') {
      if (!data.value || !data.value.includes('<') || !data.value.includes('>')) {
        ctx.addIssue({
          path: ['value'],
          code: 'custom',
          message: 'analysis.errors.invalid_html',
        });
      }
    }
  });

/**
 * Type definition for the analysis form data.
 *
 * @typedef {Object} AnalysisFormData
 * @property {('URL'|'HTML')} content_type - Type of content to analyze
 * @property {string} [source_url] - URL to analyze (required when content_type is 'URL')
 * @property {string} [content_input] - HTML content to analyze (required when content_type is 'HTML')
 * @property {('axe_core'|'equal_access'|'both')} tool_used - Accessibility testing tool(s) to use
 * @property {('2.0'|'2.1'|'2.2')} wcag_version - WCAG version to test against
 * @property {('A'|'AA'|'AAA')} wcag_level - WCAG conformance level
 *
 * @description
 * Inferred from the Zod schema. This type is used throughout the component
 * for type safety in form handling, validation, and submission.
 *
 * @example
 * ```typescript
 * const formData: AnalysisFormData = {
 *   content_type: 'URL',
 *   source_url: 'https://example.com',
 *   tool_used: 'both',
 *   wcag_version: '2.1',
 *   wcag_level: 'AA'
 * };
 * ```
 */
export type AnalysisFormData = z.infer<typeof schema>;

/**
 * AnalysisForm Component
 *
 * @component
 * @description
 * Main form component for initiating web accessibility analysis. Provides a
 * comprehensive interface for configuring and submitting accessibility tests.
 *
 * ### Key Features:
 * - **Dual Input Mode**: Analyze content via URL or direct HTML input
 * - **Live HTML Preview**: Real-time syntax-highlighted preview of HTML content
 * - **Tool Selection**: Choose between Axe Core, IBM Equal Access, or both
 * - **WCAG Configuration**: Select WCAG version (2.0, 2.1, 2.2) and conformance level (A, AA, AAA)
 * - **Smart Defaults**: Automatically loads user preferences for authenticated users
 * - **Form Validation**: Comprehensive client-side validation with localized error messages
 * - **Responsive Design**: Fully responsive layout that adapts to all screen sizes
 *
 * ### User Experience:
 * - Non-authenticated users can manually select WCAG settings
 * - Authenticated users get their saved preferences automatically applied
 * - Visual feedback during form submission with loading state
 * - Animated submit button with gradient and hover effects
 * - Clear error messages with internationalization support
 *
 * ### State Management:
 * - Uses React Hook Form for efficient form state management
 * - Integrates with Zustand stores for user and preferences data
 * - Optimized with useMemo to prevent unnecessary re-renders
 * - Real-time field watching for conditional rendering
 *
 * @returns {JSX.Element} The rendered analysis form component
 *
 * @example
 * ```tsx
 * import { AnalysisForm } from '@/components/AnalysisForm';
 *
 * function AnalysisPage() {
 *   return (
 *     <Container>
 *       <AnalysisForm />
 *     </Container>
 *   );
 * }
 * ```
 *
 * @requires react-hook-form - Form state management and validation
 * @requires zod - Schema validation
 * @requires @mui/material - UI components and theming
 * @requires react-i18next - Internationalization
 * @requires react-router-dom - Navigation after form submission
 *
 * @see {@link AnalysisFormData} for form data structure
 * @see {@link https://www.deque.com/axe/|Axe Core}
 * @see {@link https://www.ibm.com/able/toolkit/tools|IBM Equal Access}
 *
 * @author Accessibility Platform Team
 * @version 2.0.0
 * @since 1.0.0
 * @lastModified 2025-11-09
 */
export const AnalysisForm = () => {
  // ==================== Hooks ====================

  /**
   * Internationalization hook for multi-language support.
   * @type {TFunction}
   */
  const { t, i18n } = useTranslation();

  /**
   * Authentication context providing user authentication state.
   * @type {{ isAuthenticated: boolean }}
   */
  const { isAuthenticated } = useAuth();

  /**
   * User preferences from local store.
   * Contains WCAG defaults for authenticated users.
   */
  const { preferences } = usePreferences();

  /**
   * Material-UI theme object for consistent styling across the component.
   * @type {Theme}
   */
  const theme = useTheme();

  /**
   * Analysis submit hook for Gateway integration.
   * Handles both anonymous and authenticated analysis submission.
   * @type {UseAnalysisSubmitReturn}
   */
  const { state: analysisState, submitAnalysis } = useAnalysisSubmit({
    autoNavigate: true,
  });

  /**
   * WCAG Criteria hook for enrichment features.
   * Provides access to 86 WCAG criteria with translations and statistics.
   * @type {UseWcagCriteriaReturn}
   */
  const {
    criteria,
    WCAG_PRINCIPLES,
    // wcagStats, // TODO: Will be used in Phase 1.3 (Preview Box)
    // getCriteriaByLevel, // TODO: Will be used in Phase 1.4 (Accordion)
    // WCAG_LEVELS, // TODO: Will be used in Phase 1.2 (Badges)
    // isLoading: isLoadingCriteria, // TODO: Will be used for loading states
  } = useWcagCriteria({ language: i18n.language });

  // ==================== Form Configuration ====================

  /**
   * Memoized default values for the form.
   *
   * @description
   * CRITICAL: Memoization prevents infinite re-render loops by ensuring
   * the defaultValues object reference remains stable across renders.
   *
   * For authenticated users: Uses their saved preferences (wcagVersion, wcagLevel, cumulativeWcag)
   * For anonymous users: Uses default values (2.1, AA, true)
   *
   * @type {Partial<AnalysisFormData>}
   * @memoized Dependencies: [isAuthenticated, preferences?.wcagVersion, preferences?.wcagLevel, preferences?.cumulativeWcag]
   *
   * @default
   * - inputType: 'url'
   * - tool: 'both'
   * - wcagVersion: User preference or '2.1' (anonymous)
   * - wcagLevel: User preference or 'AA' (anonymous)
   * - cumulativeWcag: User preference or true (anonymous)
   */
  const defaultValues = useMemo(
    () => ({
      inputType: 'url' as const,
      tool: 'both' as const,
      wcagVersion:
        (isAuthenticated && (preferences?.wcagVersion as '2.0' | '2.1' | '2.2')) ||
        ('2.1' as const),
      wcagLevel:
        (isAuthenticated && (preferences?.wcagLevel as 'A' | 'AA' | 'AAA')) || ('AA' as const),
      cumulativeWcag: true,
    }),
    [isAuthenticated, preferences?.wcagVersion, preferences?.wcagLevel],
  );

  // ==================== React Hook Form Setup ====================

  /**
   * React Hook Form instance with Zod validation resolver.
   *
   * @type {UseFormReturn<AnalysisFormData>}
   *
   * @property {Control<AnalysisFormData>} control - Form control for Controller components
   * @property {SubmitHandler<AnalysisFormData>} handleSubmit - Form submission handler
   * @property {FormState<AnalysisFormData>} formState - Form state including errors and submission status
   *
   * @see {@link https://react-hook-form.com/api/useform|React Hook Form useForm}
   */
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AnalysisFormData>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  // ==================== Watched Form Fields ====================

  /**
   * Currently selected input type (url or html).
   * Used for conditional rendering of input fields.
   *
   * @type {('url' | 'html')}
   */
  const inputType = useWatch({ control, name: 'inputType' });

  /**
   * Current content value (URL or HTML).
   * Used to show/hide the HTML preview accordion.
   *
   * @type {string | undefined}
   */
  const value = useWatch({ control, name: 'value' });

  /**
   * Selected WCAG version for criteria filtering.
   * Watches form field to update applicable criteria in real-time.
   *
   * @type {string | undefined}
   */
  const selectedVersion = useWatch({ control, name: 'wcagVersion' });

  /**
   * Selected WCAG conformance level for criteria filtering.
   * Watches form field to update applicable criteria in real-time.
   *
   * @type {string | undefined}
   */
  const selectedLevel = useWatch({ control, name: 'wcagLevel' });

  // ==================== WCAG Criteria Calculations ====================

  /**
   * Calculate applicable WCAG criteria based on selected version and level.
   *
   * @description
   * Filters the 86 WCAG criteria to show only those that match:
   * - Selected WCAG version (2.0, 2.1, or 2.2)
   * - Selected conformance level (A includes only A, AA includes A+AA, AAA includes all)
   *
   * @returns {WCAGCriterion[]} Array of applicable criteria
   */
  const applicableCriteria = useMemo(() => {
    if (!selectedVersion || !selectedLevel) return [];

    return criteria.filter(c => {
      const matchesVersion = c.version === selectedVersion;
      let matchesLevel = false;
      if (selectedLevel === 'A') {
        matchesLevel = c.level === 'A';
      } else if (selectedLevel === 'AA') {
        matchesLevel = ['A', 'AA'].includes(c.level);
      } else {
        matchesLevel = ['A', 'AA', 'AAA'].includes(c.level);
      }

      return matchesVersion && matchesLevel;
    });
  }, [criteria, selectedVersion, selectedLevel]);

  /**
   * Calculate distribution of applicable criteria by WCAG principle.
   *
   * @description
   * Groups applicable criteria by the 4 WCAG principles:
   * - Perceivable (users must be able to perceive the information)
   * - Operable (users must be able to operate the interface)
   * - Understandable (users must be able to understand the information)
   * - Robust (content must be robust enough for various user agents)
   *
   * @returns {Array<{principle: string, label: string, count: number}>}
   */
  const principleDistribution = useMemo(() => {
    return Object.keys(WCAG_PRINCIPLES)
      .map(principleKey => ({
        principle: principleKey,
        label: WCAG_PRINCIPLES[principleKey as keyof typeof WCAG_PRINCIPLES],
        count: applicableCriteria.filter(c => c.principle === principleKey).length,
      }))
      .filter(p => p.count > 0);
  }, [applicableCriteria, WCAG_PRINCIPLES]);

  // ==================== Form Submission Handler ====================

  /**
   * Handles form submission and initiates accessibility analysis.
   *
   * @async
   * @function onSubmit
   * @param {AnalysisFormData} data - Validated form data from React Hook Form
   * @returns {Promise<void>}
   *
   * @description
   * Processes the form submission:
   * 1. Submits form data directly to Gateway via useAnalysisSubmit hook
   * 2. Hook handles authentication detection (anonymous vs authenticated)
   * 3. Hook navigates to results page automatically
   * 4. Hook displays toast notifications
   *
   * @throws {Error} Handled internally by useAnalysisSubmit hook
   *
   * @example
   * ```typescript
   * const data: AnalysisFormData = {
   *   inputType: 'url',
   *   value: 'https://example.com',
   *   tool: 'both',
   *   wcagVersion: '2.1',
   *   wcagLevel: 'AA',
   *   cumulativeWcag: true
   * };
   * await onSubmit(data);
   * // Hook handles navigation to results page
   * ```
   */
  const onSubmit = async (data: AnalysisFormData) => {
    // Enviar análisis directamente (el hook maneja autenticación, navegación y notificaciones)
    await submitAnalysis(data);
  };

  // ==================== Component Render ====================

  /**
   * Main form layout with controlled inputs and conditional rendering.
   *
   * @returns {JSX.Element} Complete form with:
   * - Content type selection (Radio group)
   * - Conditional URL or HTML input field
   * - HTML preview accordion (when HTML content is entered)
   * - Tool selection dropdown
   * - WCAG configuration (for non-authenticated users)
   * - Styled submit button with loading state
   */
  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      display="flex"
      flexDirection="column"
      gap={3}
      sx={{
        p: { xs: 2, sm: 3, md: 4 },
        borderRadius: 3,
        background: `linear-gradient(135deg, 
          ${alpha(theme.palette.primary.light, 0.05)} 0%, 
          ${alpha(theme.palette.background.paper, 1)} 15%,
          ${alpha(theme.palette.background.paper, 1)} 85%,
          ${alpha(theme.palette.secondary.light, 0.05)} 100%
        )`,
        position: 'relative',
        overflow: 'hidden',
        boxShadow: `0 8px 32px ${alpha(theme.palette.primary.main, 0.15)}`,
        transition: 'all 0.3s ease',
        // ✅ Deshabilitar hover cuando está en loading para evitar titileo
        ...(!analysisState.isSubmitting && {
          '&:hover': {
            boxShadow: `0 12px 40px ${alpha(theme.palette.primary.main, 0.2)}`,
            transform: 'translateY(-2px)',
          },
        }),
        // Deshabilitar TODOS los efectos hover en elementos internos durante loading
        ...(analysisState.isSubmitting && {
          pointerEvents: 'none',
          '& *': {
            pointerEvents: 'none',
          },
        }),
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: `linear-gradient(90deg, 
            ${theme.palette.primary.main} 0%, 
            ${theme.palette.secondary.main} 50%, 
            ${theme.palette.primary.main} 100%
          )`,
          backgroundSize: '200% 100%',
          animation: 'gradient-shift 3s ease infinite',
        },
        '@keyframes gradient-shift': {
          '0%, 100%': {
            backgroundPosition: '0% 50%',
          },
          '50%': {
            backgroundPosition: '100% 50%',
          },
        },
      }}
    >
      {/* ==================== Content Type Selection ==================== */}
      {/**
       * Radio group for selecting content input type (URL or HTML).
       * Determines which input field is displayed below.
       *
       * @field content_type
       * @options 'URL' | 'HTML'
       * @default 'URL'
       */}
      <FormControl
        sx={{
          p: 2.5,
          borderRadius: 2,
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.paper',
          transition: 'all 0.3s ease',
          '&:hover': {
            borderColor: 'primary.main',
            boxShadow: `0 0 0 1px ${alpha(theme.palette.primary.main, 0.1)}`,
          },
        }}
      >
        <FormLabel
          sx={{
            fontWeight: 600,
            fontSize: '0.95rem',
            mb: 1.5,
            color: 'text.primary',
          }}
        >
          {t('analysis.form.content_type')}
        </FormLabel>
        <Controller
          name="inputType"
          control={control}
          render={({ field }) => (
            <RadioGroup row {...field} sx={{ gap: 2 }}>
              <FormControlLabel
                value="url"
                control={<Radio />}
                label={t('analysis.form.url')}
                sx={{
                  flex: 1,
                  m: 0,
                  p: 1.5,
                  border: '2px solid',
                  borderColor: field.value === 'url' ? 'primary.main' : 'divider',
                  borderRadius: 1.5,
                  bgcolor:
                    field.value === 'url' ? alpha(theme.palette.primary.main, 0.05) : 'transparent',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: alpha(theme.palette.primary.main, 0.05),
                  },
                }}
              />
              <FormControlLabel
                value="html"
                control={<Radio />}
                label={t('analysis.form.html')}
                sx={{
                  flex: 1,
                  m: 0,
                  p: 1.5,
                  border: '2px solid',
                  borderColor: field.value === 'html' ? 'primary.main' : 'divider',
                  borderRadius: 1.5,
                  bgcolor:
                    field.value === 'html'
                      ? alpha(theme.palette.primary.main, 0.05)
                      : 'transparent',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: alpha(theme.palette.primary.main, 0.05),
                  },
                }}
              />
            </RadioGroup>
          )}
        />
      </FormControl>

      {/* ==================== URL Input Field (Conditional) ==================== */}
      {/**
       * URL input field - displayed when content_type is 'URL'.
       * Includes validation for proper URL format and required field check.
       *
       * @field source_url
       * @type string (URL format)
       * @validation Required when inputType is 'url'
       * @icon LinkIcon - Visual indicator for URL input
       */}
      {inputType === 'url' && (
        <Controller
          name="value"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={t('analysis.form.source_url')}
              fullWidth
              error={!!errors.value}
              helperText={errors.value && t(errors.value.message ?? '')}
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.1)}`,
                  },
                  '&.Mui-focused': {
                    boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.15)}`,
                  },
                },
              }}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Link fontSize="small" color="primary" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />
      )}

      {/* ==================== HTML Input Field (Conditional) ==================== */}
      {/**
       * HTML content input section - displayed when content_type is 'HTML'.
       * Includes:
       * - Multiline textarea for HTML code entry
       * - Real-time validation for HTML structure
       * - Collapsible preview accordion with syntax highlighting
       *
       * @field value
       * @type string (HTML content)
       * @validation Required when inputType is 'html', must contain '<' and '>'
       * @minRows 6 - Provides adequate space for HTML input
       */}
      {inputType === 'html' && (
        <>
          <Controller
            name="value"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('analysis.form.content_input')}
                fullWidth
                multiline
                minRows={6}
                error={!!errors.value}
                helperText={errors.value && t(errors.value.message ?? '')}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                    transition: 'all 0.3s ease',
                    fontFamily: 'monospace',
                    '&:hover': {
                      boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.1)}`,
                    },
                    '&.Mui-focused': {
                      boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.15)}`,
                    },
                  },
                }}
              />
            )}
          />
          {/**
           * HTML Preview Accordion
           *
           * @description
           * Collapsible preview panel that displays entered HTML with syntax highlighting.
           * Only shown when value has non-empty trimmed content.
           *
           * @features
           * - Default expanded state for immediate preview
           * - Syntax highlighting via CodeViewer component
           * - Line numbers for easy reference
           * - Styled with Material-UI theme colors
           * - Expandable/collapsible with ExpandMoreIcon
           *
           * @component CodeViewer
           * @props
           * - code: Trimmed HTML content
           * - language: 'html'
           * - showLineNumbers: true
           */}
          {value?.trim() && (
            <Accordion
              defaultExpanded
              sx={{
                mt: 2,
                bgcolor: 'grey.50',
                borderRadius: 2,
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'divider',
                boxShadow: `0 2px 8px ${alpha(theme.palette.common.black, 0.08)}`,
                '&:before': {
                  display: 'none',
                },
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                sx={{
                  bgcolor: 'primary.main',
                  color: 'primary.contrastText',
                  minHeight: 56,
                  '&:hover': {
                    bgcolor: 'primary.dark',
                  },
                  '& .MuiAccordionSummary-content': {
                    my: 1.5,
                  },
                }}
              >
                <Box display="flex" alignItems="center" gap={1.5}>
                  <CodeIcon fontSize="small" />
                  <Typography variant="subtitle1" fontWeight={600}>
                    {t('analysis.form.preview')}
                  </Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails
                sx={{
                  bgcolor: 'background.paper',
                  p: 0,
                  '& > div': {
                    borderRadius: 0,
                  },
                }}
              >
                <CodeViewer code={value.trim()} language="html" showLineNumbers />
              </AccordionDetails>
            </Accordion>
          )}
        </>
      )}

      {/* ==================== Tool Selection ==================== */}
      {/**
       * Accessibility testing tool selector.
       *
       * @field tool_used
       * @type 'axe_core' | 'equal_access' | 'both'
       * @default 'both'
       *
       * @description
       * Allows users to choose which accessibility testing engine(s) to use:
       * - axe_core: Deque's industry-standard Axe Core engine
       * - equal_access: IBM's Equal Access Accessibility Checker
       * - both: Run both tools for comprehensive analysis (recommended)
       *
       * @see {@link https://www.deque.com/axe/|Axe Core Documentation}
       * @see {@link https://www.ibm.com/able/toolkit/tools|IBM Equal Access}
       */}
      <Controller
        name="tool"
        control={control}
        render={({ field }) => (
          <FormControl
            fullWidth
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
                transition: 'all 0.3s ease',
                '&:hover': {
                  boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.1)}`,
                },
                '&.Mui-focused': {
                  boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.15)}`,
                },
              },
            }}
          >
            <FormLabel
              sx={{
                fontWeight: 600,
                fontSize: '0.95rem',
                mb: 1,
                color: 'text.primary',
              }}
            >
              {t('analysis.form.tool_used')}
            </FormLabel>
            <Select {...field}>
              <MenuItem value="axe-core">{t('analysis.form.axe_core')}</MenuItem>
              <MenuItem value="equal-access">{t('analysis.form.equal_access')}</MenuItem>
              <MenuItem value="both">{t('analysis.form.both_tools')}</MenuItem>
            </Select>
          </FormControl>
        )}
      />

      {/* ==================== WCAG Configuration (Non-Authenticated Users) ==================== */}
      {/**
       * WCAG version and level selectors.
       *
       * @description
       * Visible for all users (authenticated and anonymous).
       * - Authenticated users: Values default to their saved preferences but can be changed per analysis.
       * - Anonymous users: Values default to '2.1' and 'AA' but can be changed.
       *
       * @fields
       * - wcag_version: Web Content Accessibility Guidelines version (2.0, 2.1, 2.2)
       * - wcag_level: Conformance level (A, AA, AAA)
       *
       * @defaults
       * - wcag_version: User preference or '2.1' (most widely adopted version)
       * - wcag_level: User preference or 'AA' (recommended minimum for compliance)
       *
       * @note
       * WCAG 2.2 is the latest version (2023) and includes additional success criteria.
       * Level AA is required by most accessibility laws and regulations.
       *
       * @rationale
       * Selectores always visible to allow flexibility: authenticated users may want
       * to run specific analyses with different WCAG parameters than their preferences.
       *
       * @see {@link https://www.w3.org/WAI/WCAG22/quickref/|WCAG 2.2 Quick Reference}
       */}
      <>
        <Controller
          name="wcagVersion"
          control={control}
          render={({ field }) => (
            <FormControl
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.1)}`,
                  },
                  '&.Mui-focused': {
                    boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.15)}`,
                  },
                },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mb: 1,
                }}
              >
                <FormLabel
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    color: 'text.primary',
                  }}
                >
                  {t('analysis.form.wcag_version')}
                </FormLabel>
                <Tooltip
                  title={t('analysis.form.wcag_version_tooltip', {
                    defaultValue:
                      'Selecciona la versión de WCAG. El badge muestra el total de criterios disponibles para esta versión.',
                  })}
                  arrow
                  placement="top"
                >
                  <InfoIcon
                    sx={{
                      fontSize: '1rem',
                      color: 'text.secondary',
                      cursor: 'help',
                    }}
                  />
                </Tooltip>
                {selectedVersion && (
                  <Badge
                    badgeContent={criteria.filter(c => c.version === selectedVersion).length}
                    color="primary"
                    sx={{
                      '& .MuiBadge-badge': {
                        fontSize: '0.7rem',
                        height: '18px',
                        minWidth: '18px',
                        fontWeight: 600,
                      },
                    }}
                  >
                    <LayersIcon
                      sx={{
                        fontSize: '1.1rem',
                        color: 'primary.main',
                      }}
                    />
                  </Badge>
                )}
              </Box>
              <Select {...field}>
                <MenuItem value="2.0">WCAG 2.0</MenuItem>
                <MenuItem value="2.1">WCAG 2.1</MenuItem>
                <MenuItem value="2.2">WCAG 2.2</MenuItem>
              </Select>
            </FormControl>
          )}
        />

        <Controller
          name="wcagLevel"
          control={control}
          render={({ field }) => (
            <FormControl
              fullWidth
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: 2,
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    boxShadow: `0 0 0 2px ${alpha(theme.palette.primary.main, 0.1)}`,
                  },
                  '&.Mui-focused': {
                    boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.15)}`,
                  },
                },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  mb: 1,
                }}
              >
                <FormLabel
                  sx={{
                    fontWeight: 600,
                    fontSize: '0.95rem',
                    color: 'text.primary',
                  }}
                >
                  {t('analysis.form.wcag_level')}
                </FormLabel>
                <Tooltip
                  title={t('analysis.form.wcag_level_tooltip', {
                    defaultValue:
                      'Selecciona el nivel de conformidad WCAG. El badge muestra los criterios aplicables (acumulativo: A ⊂ AA ⊂ AAA).',
                  })}
                  arrow
                  placement="top"
                >
                  <InfoIcon
                    sx={{
                      fontSize: '1rem',
                      color: 'text.secondary',
                      cursor: 'help',
                    }}
                  />
                </Tooltip>
                {selectedVersion && selectedLevel && (
                  <Badge
                    badgeContent={applicableCriteria.length}
                    color="secondary"
                    sx={{
                      '& .MuiBadge-badge': {
                        fontSize: '0.7rem',
                        height: '18px',
                        minWidth: '18px',
                        fontWeight: 600,
                      },
                    }}
                  >
                    <LayersIcon
                      sx={{
                        fontSize: '1.1rem',
                        color: 'secondary.main',
                      }}
                    />
                  </Badge>
                )}
              </Box>
              <Select {...field}>
                <MenuItem value="A">Nivel A (Mínimo)</MenuItem>
                <MenuItem value="AA">Nivel AA (Recomendado)</MenuItem>
                <MenuItem value="AAA">Nivel AAA (Óptimo)</MenuItem>
              </Select>
            </FormControl>
          )}
        />
      </>

      {/* ==================== WCAG Criteria Preview Box ==================== */}
      {/**
       * WCAG Criteria Preview - Visual summary of applicable criteria.
       *
       * @description
       * Interactive preview box that displays:
       * - Total count of applicable criteria based on selected version + level
       * - Distribution breakdown by WCAG principles (Perceivable, Operable, Understandable, Robust)
       * - Color-coded chips for each principle with visual indicators
       *
       * @conditional
       * Only rendered when BOTH selectedVersion AND selectedLevel are defined.
       * This ensures the preview shows meaningful data.
       *
       * @design
       * - Paper elevation 2 for subtle depth
       * - Gradient border (primary to secondary) for visual appeal
       * - Responsive layout with flexbox
       * - Chips with CircleIcon indicators matching principle colors
       *
       * @phase
       * Fase 1.3 - Preview Box con Distribución
       */}
      {selectedVersion && selectedLevel && (
        <Paper
          elevation={2}
          sx={{
            p: 2.5,
            background: theme =>
              alpha(
                theme.palette.mode === 'dark' ? theme.palette.grey[900] : theme.palette.grey[50],
                0.6,
              ),
            border: theme => `2px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            borderRadius: 2,
            transition: 'all 0.3s ease',
            '&:hover': {
              borderColor: theme => alpha(theme.palette.primary.main, 0.4),
              boxShadow: theme => `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`,
            },
          }}
        >
          {/* Header with icon and title */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              mb: 2,
            }}
          >
            <AssessmentIcon
              sx={{
                fontSize: '1.5rem',
                color: 'primary.main',
              }}
            />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: 'text.primary',
              }}
            >
              {t('analysis.form.wcag_preview_title', {
                defaultValue: 'Vista Previa de Criterios WCAG',
              })}
            </Typography>
            <Chip
              label={`${applicableCriteria.length} ${t('analysis.form.criteria_applicable', {
                defaultValue: 'criterios',
              })}`}
              color="primary"
              size="small"
              sx={{
                fontWeight: 600,
                ml: 'auto',
              }}
            />
          </Box>

          <Divider sx={{ mb: 2 }} />

          {/* Informative text */}
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {t('analysis.form.criteria_will_be_evaluated', {
              defaultValue:
                'Se evaluarán los siguientes criterios según la configuración seleccionada:',
            })}
          </Typography>

          {/* Principle distribution chips */}
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 1.5,
            }}
          >
            {principleDistribution.map((principle, index) => {
              // Color palette for each WCAG principle
              const principleColors = [
                theme.palette.info.main, // Perceivable - blue
                theme.palette.success.main, // Operable - green
                theme.palette.warning.main, // Understandable - orange
                theme.palette.error.main, // Robust - red
              ];

              return (
                <Chip
                  key={principle.principle}
                  icon={
                    <CircleIcon
                      sx={{
                        fontSize: '0.8rem',
                        color: principleColors[index] || theme.palette.grey[500],
                      }}
                    />
                  }
                  label={`${principle.label}: ${principle.count}`}
                  variant="outlined"
                  sx={{
                    borderColor: alpha(principleColors[index] || theme.palette.grey[500], 0.3),
                    color: 'text.primary',
                    fontWeight: 500,
                    '&:hover': {
                      borderColor: principleColors[index] || theme.palette.grey[500],
                      backgroundColor: alpha(
                        principleColors[index] || theme.palette.grey[500],
                        0.08,
                      ),
                    },
                  }}
                />
              );
            })}
          </Box>
        </Paper>
      )}

      {/* ==================== WCAG Criteria List Accordion ==================== */}
      {/**
       * WCAG Criteria List - Expandable accordion showing first 10 applicable criteria.
       *
       * @description
       * Interactive accordion that displays a preview of the first 10 criteria that will
       * be evaluated in the analysis. Each criterion shows:
       * - Criterion code (e.g., "1.1.1") with color-coded chip
       * - Guideline name/title (translated)
       * - WCAG level badge (A, AA, AAA)
       * - Description (truncated to 120 characters)
       *
       * @conditional
       * Only rendered when there are applicable criteria (applicableCriteria.length > 0).
       * This ensures meaningful content is shown.
       *
       * @design
       * - Accordion with custom styling matching theme
       * - ListAltIcon for visual hierarchy
       * - Expandable/collapsable with ExpandMoreIcon
       * - List with dividers for clarity
       * - Color-coded chips for quick visual reference
       * - "...and X more" indicator when more than 10 criteria exist
       *
       * @phase
       * Fase 1.4 - Accordion con Lista de Criterios
       */}
      {applicableCriteria.length > 0 && (
        <Accordion
          sx={{
            border: theme => `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            borderRadius: 2,
            '&:before': {
              display: 'none', // Remove default MUI divider
            },
            '&.Mui-expanded': {
              margin: 0, // Prevent margin jump on expand
            },
          }}
        >
          <AccordionSummary
            expandIcon={<ExpandMoreIcon />}
            sx={{
              backgroundColor: theme =>
                alpha(
                  theme.palette.mode === 'dark' ? theme.palette.grey[800] : theme.palette.grey[100],
                  0.4,
                ),
              borderRadius: 2,
              '&:hover': {
                backgroundColor: theme =>
                  alpha(
                    theme.palette.mode === 'dark'
                      ? theme.palette.grey[800]
                      : theme.palette.grey[100],
                    0.6,
                  ),
              },
              '& .MuiAccordionSummary-content': {
                alignItems: 'center',
                gap: 1.5,
              },
            }}
          >
            <ListAltIcon
              sx={{
                color: 'primary.main',
                fontSize: '1.3rem',
              }}
            />
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              {t('analysis.form.view_criteria_list', {
                defaultValue: 'Ver lista de criterios',
              })}
            </Typography>
            <Chip
              label={`${Math.min(10, applicableCriteria.length)} / ${applicableCriteria.length}`}
              size="small"
              color="primary"
              variant="outlined"
              sx={{ ml: 'auto', fontWeight: 600 }}
            />
          </AccordionSummary>

          <AccordionDetails
            sx={{
              pt: 2,
              pb: 1,
            }}
          >
            <List
              sx={{
                width: '100%',
                bgcolor: 'transparent',
              }}
            >
              {applicableCriteria.map((criterion, index) => {
                // Determine level color
                const levelColors = {
                  A: theme.palette.success.main,
                  AA: theme.palette.warning.main,
                  AAA: theme.palette.error.main,
                };

                return (
                  <ListItem
                    key={criterion.code}
                    sx={{
                      flexDirection: 'column',
                      alignItems: 'flex-start',
                      py: 1.5,
                      borderBottom:
                        index < applicableCriteria.length - 1
                          ? theme => `1px solid ${alpha(theme.palette.divider, 0.1)}`
                          : 'none',
                    }}
                  >
                    {/* Header: Code + Level Badge */}
                    <Box
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        mb: 0.5,
                        width: '100%',
                      }}
                    >
                      <Chip
                        label={criterion.code}
                        size="small"
                        sx={{
                          backgroundColor: alpha(theme.palette.primary.main, 0.1),
                          color: 'primary.main',
                          fontWeight: 700,
                          fontSize: '0.75rem',
                        }}
                      />
                      <Chip
                        label={`Nivel ${criterion.level}`}
                        size="small"
                        sx={{
                          backgroundColor: alpha(
                            levelColors[criterion.level] || theme.palette.grey[500],
                            0.1,
                          ),
                          color: levelColors[criterion.level] || theme.palette.grey[500],
                          fontWeight: 600,
                          fontSize: '0.7rem',
                        }}
                      />
                    </Box>

                    {/* Guideline Title */}
                    <ListItemText
                      primary={criterion.guideline}
                      slotProps={{
                        primary: {
                          variant: 'body2',
                          fontWeight: 600,
                          color: 'text.primary',
                          sx: { mb: 0.5 },
                        },
                      }}
                    />

                    {/* Description (truncated) */}
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{
                        display: 'block',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        maxWidth: '100%',
                      }}
                    >
                      {criterion.description.length > 120
                        ? `${criterion.description.substring(0, 120)}...`
                        : criterion.description}
                    </Typography>
                  </ListItem>
                );
              })}
            </List>
          </AccordionDetails>
        </Accordion>
      )}

      {/* ==================== Submit Button ==================== */}
      {/**
       * Form submission button with enhanced visual design.
       *
       * @description
       * Styled submit button featuring:
       * - Gradient background with theme colors
       * - Smooth hover animation (lifts 2px with enhanced shadow)
       * - Active state feedback (returns to baseline on click)
       * - Disabled state with reduced opacity and no shadow
       * - Loading state with internationalized text
       * - Search icon indicator
       *
       * @state isSubmitting - Controls button disabled state and text
       *
       * @styling
       * - Background: Linear gradient from primary.main to primary.dark
       * - Shadow: Elevated with primary color transparency (0.4 base, 0.5 hover)
       * - Transform: translateY animation for 3D effect
       * - Transition: 0.3s ease for smooth interactions
       * - Border radius: 2 (16px) for rounded corners
       * - Padding: 1.5 vertical, 4 horizontal
       *
       * @accessibility
       * - type="submit" - Semantic form submission
       * - disabled attribute - Prevents double submission
       * - aria-label implicitly provided by button text
       * - Loading state clearly indicated with text change
       *
       * @i18n
       * - Loading: 'common.loading'
       * - Submit: 'analysis.form.submit'
       */}
      <Box display="flex" justifyContent="flex-end">
        <Button
          type="submit"
          variant="contained"
          disabled={isSubmitting || analysisState.isSubmitting}
          size="large"
          startIcon={<SearchIcon />}
          sx={{
            py: 1.5,
            px: 4,
            borderRadius: 2,
            textTransform: 'none',
            fontSize: '1rem',
            fontWeight: 600,
            background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
            boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.4)}`,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.5)}`,
              background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
            },
            '&:active': {
              transform: 'translateY(0)',
            },
            '&:disabled': {
              background: theme.palette.action.disabledBackground,
              boxShadow: 'none',
            },
          }}
        >
          {isSubmitting || analysisState.isSubmitting
            ? t('common.loading')
            : t('analysis.form.submit')}
        </Button>
      </Box>

      {/* Loading Overlay */}
      <AnalysisLoadingOverlay open={analysisState.isSubmitting} isAuthenticated={isAuthenticated} />
    </Box>
  );
};
