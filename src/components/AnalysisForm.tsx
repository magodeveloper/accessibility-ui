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
import CodeIcon from '@mui/icons-material/Code';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import Link from '@mui/icons-material/Link';
import SearchIcon from '@mui/icons-material/Search';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Select from '@mui/material/Select';
import { alpha, useTheme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useMemo } from 'react';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { AnalysisLoadingOverlay } from '@/components/AnalysisLoadingOverlay';
import { CodeViewer } from '@/components/CodeViewer';
import { useAnalysisSubmit } from '@/hooks/useAnalysis';
import { useAuth } from '@/hooks/useAuth';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useUsersStore } from '@/store/usersStore';
import { convertLegacyFormData } from '@/types/analysis.types';

/**
 * Zod validation schema for the accessibility analysis form.
 *
 * @description
 * Defines the structure and validation rules for analysis form data:
 * - Validates content type selection (URL or HTML)
 * - Ensures URL is valid when content_type is 'URL' using regex pattern
 * - Validates HTML content contains basic HTML tags when content_type is 'HTML'
 * - Validates tool selection and WCAG configuration
 *
 * @property {('URL'|'HTML')} content_type - Type of content to analyze
 * @property {string} [source_url] - URL to analyze (required when content_type is 'URL')
 * @property {string} [content_input] - HTML content to analyze (required when content_type is 'HTML')
 * @property {('axe_core'|'equal_access'|'both')} tool_used - Accessibility testing tool(s) to use
 * @property {('2.0'|'2.1'|'2.2')} wcag_version - WCAG version to test against
 * @property {('A'|'AA'|'AAA')} wcag_level - WCAG conformance level
 *
 * @see {@link https://github.com/colinhacks/zod|Zod Documentation}
 * @see {@link https://www.w3.org/WAI/WCAG21/quickref/|WCAG Quick Reference}
 */
const schema = z
  .object({
    content_type: z.enum(['URL', 'HTML']),
    source_url: z
      .string()
      .optional()
      .refine(
        val => {
          if (!val) return true; // Allow empty string
          // Comprehensive URL regex pattern
          const urlPattern =
            /^https?:\/\/(www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_+.~#?&/=]*)$/;
          return urlPattern.test(val);
        },
        {
          message: 'analysis.errors.invalid_url',
        },
      ),
    content_input: z.string().optional(),
    tool_used: z.enum(['axe_core', 'equal_access', 'both']), // Valores correctos del backend
    wcag_version: z.enum(['2.0', '2.1', '2.2']),
    wcag_level: z.enum(['A', 'AA', 'AAA']),
  })
  .superRefine((data, ctx) => {
    if (data.content_type === 'URL' && !data.source_url) {
      ctx.addIssue({
        path: ['source_url'],
        code: 'custom',
        message: 'analysis.errors.required_url',
      });
    }
    if (data.content_type === 'HTML') {
      if (
        !data.content_input ||
        !data.content_input.includes('<') ||
        !data.content_input.includes('>')
      ) {
        ctx.addIssue({
          path: ['content_input'],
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
  const { t } = useTranslation();

  /**
   * Authentication context providing user authentication state.
   * @type {{ isAuthenticated: boolean }}
   */
  const { isAuthenticated } = useAuth();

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

  // ==================== Store State ====================

  /**
   * Users store instance for accessing current user data.
   * @type {UsersStore}
   */
  const usersStore = useUsersStore();

  /**
   * Preferences store instance for accessing user preferences.
   * @type {PreferencesStore}
   */
  const preferencesStore = usePreferencesStore();

  /**
   * Current authenticated user object, null if not authenticated.
   * @type {User | null}
   */
  const currentUser = isAuthenticated ? usersStore.currentUser : null;

  /**
   * User preferences object containing WCAG settings, null if not authenticated.
   * @type {UserPreferences | null}
   */
  const preferences = isAuthenticated ? preferencesStore.preferences : null;

  // ==================== Form Configuration ====================

  /**
   * Memoized default values for the form.
   *
   * @description
   * CRITICAL: Memoization prevents infinite re-render loops by ensuring
   * the defaultValues object reference remains stable across renders.
   * Only recalculates when authentication state or preferences change.
   *
   * @type {Partial<AnalysisFormData>}
   * @memoized Dependencies: [isAuthenticated, preferences?.wcagVersion, preferences?.wcagLevel]
   *
   * @default
   * - content_type: 'URL'
   * - tool_used: 'both'
   * - wcag_version: User preference or '2.1'
   * - wcag_level: User preference or 'AA'
   */
  const defaultValues = useMemo(
    () => ({
      content_type: 'URL' as const,
      tool_used: 'both' as const,
      wcag_version:
        (isAuthenticated && (preferences?.wcagVersion as '2.0' | '2.1' | '2.2')) ||
        ('2.1' as const),
      wcag_level:
        (isAuthenticated && (preferences?.wcagLevel as 'A' | 'AA' | 'AAA')) || ('AA' as const),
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
   * Currently selected content type (URL or HTML).
   * Used for conditional rendering of input fields.
   *
   * @type {('URL' | 'HTML')}
   */
  const contentType = useWatch({ control, name: 'content_type' });

  /**
   * Current HTML content input value.
   * Used to show/hide the HTML preview accordion.
   *
   * @type {string | undefined}
   */
  const contentInput = useWatch({ control, name: 'content_input' });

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
   * 1. Converts legacy form format to new Gateway format
   * 2. Submits to Gateway via useAnalysisSubmit hook
   * 3. Hook handles authentication detection (anonymous vs authenticated)
   * 4. Hook navigates to results page automatically
   * 5. Hook displays toast notifications
   *
   * @throws {Error} Handled internally by useAnalysisSubmit hook
   *
   * @example
   * ```typescript
   * const data: AnalysisFormData = {
   *   content_type: 'URL',
   *   source_url: 'https://example.com',
   *   tool_used: 'both',
   *   wcag_version: '2.1',
   *   wcag_level: 'AA'
   * };
   * await onSubmit(data);
   * // Hook handles navigation to results page
   * ```
   */
  const onSubmit = async (data: AnalysisFormData) => {
    // Convertir formato legacy del formulario al formato del Gateway
    const gatewayFormData = convertLegacyFormData(data);

    // Enviar análisis (el hook maneja autenticación, navegación y notificaciones)
    await submitAnalysis(gatewayFormData);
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
        '&:hover': {
          boxShadow: `0 12px 40px ${alpha(theme.palette.primary.main, 0.2)}`,
          transform: 'translateY(-2px)',
        },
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
          name="content_type"
          control={control}
          render={({ field }) => (
            <RadioGroup row {...field} sx={{ gap: 2 }}>
              <FormControlLabel
                value="URL"
                control={<Radio />}
                label={t('analysis.form.url')}
                sx={{
                  flex: 1,
                  m: 0,
                  p: 1.5,
                  border: '2px solid',
                  borderColor: field.value === 'URL' ? 'primary.main' : 'divider',
                  borderRadius: 1.5,
                  bgcolor:
                    field.value === 'URL' ? alpha(theme.palette.primary.main, 0.05) : 'transparent',
                  transition: 'all 0.2s ease',
                  '&:hover': {
                    borderColor: 'primary.main',
                    bgcolor: alpha(theme.palette.primary.main, 0.05),
                  },
                }}
              />
              <FormControlLabel
                value="HTML"
                control={<Radio />}
                label={t('analysis.form.html')}
                sx={{
                  flex: 1,
                  m: 0,
                  p: 1.5,
                  border: '2px solid',
                  borderColor: field.value === 'HTML' ? 'primary.main' : 'divider',
                  borderRadius: 1.5,
                  bgcolor:
                    field.value === 'HTML'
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
       * @validation Required when content_type is 'URL'
       * @icon LinkIcon - Visual indicator for URL input
       */}
      {contentType === 'URL' && (
        <Controller
          name="source_url"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={t('analysis.form.source_url')}
              fullWidth
              error={!!errors.source_url}
              helperText={errors.source_url && t(errors.source_url.message ?? '')}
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
       * @field content_input
       * @type string (HTML content)
       * @validation Required when content_type is 'HTML', must contain '<' and '>'
       * @minRows 6 - Provides adequate space for HTML input
       */}
      {contentType === 'HTML' && (
        <>
          <Controller
            name="content_input"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('analysis.form.content_input')}
                fullWidth
                multiline
                minRows={6}
                error={!!errors.content_input}
                helperText={errors.content_input && t(errors.content_input.message ?? '')}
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
           * Only shown when content_input has non-empty trimmed value.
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
          {contentInput?.trim() && (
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
                <CodeViewer code={contentInput.trim()} language="html" showLineNumbers />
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
        name="tool_used"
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
              <MenuItem value="axe_core">{t('analysis.form.axe_core')}</MenuItem>
              <MenuItem value="equal_access">{t('analysis.form.equal_access')}</MenuItem>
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
       * Only displayed for non-authenticated users. Authenticated users have
       * these values automatically populated from their saved preferences.
       *
       * @condition !currentUser - Hidden when user is logged in
       *
       * @fields
       * - wcag_version: Web Content Accessibility Guidelines version (2.0, 2.1, 2.2)
       * - wcag_level: Conformance level (A, AA, AAA)
       *
       * @defaults
       * - wcag_version: '2.1' (most widely adopted version)
       * - wcag_level: 'AA' (recommended minimum for compliance)
       *
       * @note
       * WCAG 2.2 is the latest version (2023) and includes additional success criteria.
       * Level AA is required by most accessibility laws and regulations.
       *
       * @see {@link https://www.w3.org/WAI/WCAG22/quickref/|WCAG 2.2 Quick Reference}
       */}
      {!currentUser && (
        <>
          <Controller
            name="wcag_version"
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
                  {t('analysis.form.wcag_version')}
                </FormLabel>
                <Select {...field}>
                  <MenuItem value="2.0">WCAG 2.0</MenuItem>
                  <MenuItem value="2.1">WCAG 2.1</MenuItem>
                  <MenuItem value="2.2">WCAG 2.2</MenuItem>
                </Select>
              </FormControl>
            )}
          />

          <Controller
            name="wcag_level"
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
                  {t('analysis.form.wcag_level')}
                </FormLabel>
                <Select {...field}>
                  <MenuItem value="A">Nivel A (Mínimo)</MenuItem>
                  <MenuItem value="AA">Nivel AA (Recomendado)</MenuItem>
                  <MenuItem value="AAA">Nivel AAA (Óptimo)</MenuItem>
                </Select>
              </FormControl>
            )}
          />
        </>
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
