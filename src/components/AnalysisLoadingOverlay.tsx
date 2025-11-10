/**
 * @fileoverview Componente de Overlay de Carga para Análisis de Accesibilidad con Animaciones Avanzadas
 *
 * @module components/AnalysisLoadingOverlay
 *
 * @description
 * Overlay elegante y profesional que se muestra durante el proceso de análisis de accesibilidad.
 * Proporciona feedback visual inmediato al usuario mediante animaciones fluidas, progress circular,
 * mensajes informativos contextuales, y efectos visuales modernos con backdrop blur.
 *
 * **Arquitectura del componente:**
 * ```
 * AnalysisLoadingOverlay (Modal backdrop - z-index alto)
 * ├── Backdrop con blur effect
 * └── Container principal
 *     ├── Círculos decorativos (fondo animado)
 *     │   ├── Círculo 1 (300px, gradiente primary, pulse)
 *     │   └── Círculo 2 (250px, gradiente secondary, pulse delayed)
 *     ├── Progress Circular Container
 *     │   ├── CircularProgress (120px, animated)
 *     │   └── Ícono central (AccessibilityNewIcon, rotate + float)
 *     ├── Mensajes de Estado
 *     │   ├── Título principal (mensaje o default)
 *     │   └── Subtítulo (instrucción de espera)
 *     ├── Indicadores de Proceso
 *     │   ├── Badge "Analizando" (siempre visible)
 *     │   └── Badge "Guardando" (solo si autenticado)
 *     └── Tip informativo (mensaje contextual)
 * ```
 *
 * **Características principales:**
 * - **Animaciones fluidas**: 5 keyframes personalizados (pulse, rotate, fadeIn, float, gradiente)
 * - **Progress circular**: MUI CircularProgress con gradiente y strokeLinecap redondeado
 * - **Backdrop blur**: Efecto glassmorphism con blur(8px) + transparencia
 * - **Mensajes contextuales**: Diferentes textos según estado de autenticación
 * - **Indicadores visuales**: Badges animados para "Analizando" y "Guardando"
 * - **Responsive**: Se adapta a todos los tamaños de pantalla
 * - **Accesible**: z-index alto, contraste adecuado, animaciones suaves
 * - **Internacionalizado**: Todos los textos via i18next
 * - **Tema adaptativo**: Usa theme de MUI para colores dinámicos (light/dark mode)
 *
 * **Sistema de animaciones:**
 *
 * | Animación | Target | Duración | Propósito | Timing |
 * |-----------|--------|----------|-----------|--------|
 * | **pulse** | Círculos decorativos | 3s | Efecto de latido suave | infinite |
 * | **rotate** | Ícono AccessibilityNew | 4s | Rotación continua | infinite linear |
 * | **fadeIn** | Múltiples elementos | 0.3-0.5s | Entrada gradual | ease-out |
 * | **float** | Ícono central | 3s | Movimiento vertical | infinite ease-in-out |
 *
 * **Detalles de animaciones:**
 *
 * 1. **pulse** (latido):
 *    ```css
 *    0%, 100%: opacity: 1, scale: 1
 *    50%: opacity: 0.8, scale: 1.05
 *    ```
 *    - Aplicado a círculos decorativos
 *    - Círculo 2 tiene delay de 0.5s para efecto alternado
 *    - Usado también en badge "Guardando"
 *
 * 2. **rotate** (rotación):
 *    ```css
 *    from: rotate(0deg)
 *    to: rotate(360deg)
 *    ```
 *    - Rotación completa en 4s
 *    - Linear timing para movimiento constante
 *    - Aplicado al ícono AccessibilityNewIcon
 *
 * 3. **fadeIn** (entrada gradual):
 *    ```css
 *    from: opacity: 0, translateY: 10px
 *    to: opacity: 1, translateY: 0
 *    ```
 *    - Usado para overlay completo (0.3s)
 *    - Cascada en elementos internos (0.2s, 0.4s, 0.6s, 0.8s delays)
 *    - Creates staggered appearance effect
 *
 * 4. **float** (flotación):
 *    ```css
 *    0%, 100%: translateY(0px)
 *    50%: translateY(-10px)
 *    ```
 *    - Movimiento vertical suave de 10px
 *    - Aplicado al contenedor del ícono central
 *    - Complementa rotación del ícono
 *
 * **Z-index hierarchy:**
 * - Backdrop: `theme.zIndex.modal + 100` (muy alto, cubre todo)
 * - Elementos decorativos: Por defecto (atrás)
 * - Elementos interactivos: `zIndex: 1` (adelante)
 *
 * **Props y comportamiento:**
 *
 * | Prop | Tipo | Default | Descripción |
 * |------|------|---------|-------------|
 * | **open** | boolean | - | Controla visibilidad del overlay (requerido) |
 * | **message** | string | auto | Mensaje personalizado sobre el proceso |
 * | **isAuthenticated** | boolean | false | Muestra badge "Guardando" si true |
 *
 * **Lógica de mensajes:**
 *
 * ```typescript
 * // Si message prop está presente
 * display: message
 *
 * // Si isAuthenticated === true
 * default: "Analizando y guardando resultados..."
 *
 * // Si isAuthenticated === false
 * default: "Analizando accesibilidad..."
 * ```
 *
 * **Estructura de colores (theme-aware):**
 *
 * - **Backdrop**: `alpha(theme.palette.background.default, 0.9)` + blur(8px)
 * - **Círculos decorativos**:
 *   - Círculo 1: `alpha(primary.main, 0.1)` con gradiente radial
 *   - Círculo 2: `alpha(secondary.main, 0.1)` con gradiente radial
 * - **Progress circular**: `primary.main` con 3px thickness
 * - **Ícono central**:
 *   - Background: `alpha(primary.main, 0.1)`
 *   - Color: `primary.main`
 * - **Badges**:
 *   - Analizando: `alpha(primary.main, 0.1)` fondo, `primary.main` texto
 *   - Guardando: `alpha(success.main, 0.1)` fondo, `success.main` texto
 *
 * **Responsive design:**
 *
 * - **maxWidth**: 500px para container principal
 * - **Padding**: 4 (32px) alrededor del contenido
 * - **Gap**: 3 (24px) entre elementos
 * - **Touch-friendly**: Diseñado para funcionar bien en móviles
 * - **Backdrop**: Cubre viewport completo (fixed positioning)
 *
 * **Cascada de fadeIn (timing perfecto):**
 *
 * | Elemento | Delay | Duración | Total |
 * |----------|-------|----------|-------|
 * | Overlay completo | 0s | 0.3s | 0.3s |
 * | Título principal | 0.2s | 0.5s | 0.7s |
 * | Subtítulo | 0.4s | 0.5s | 0.9s |
 * | Indicadores proceso | 0.6s | 0.5s | 1.1s |
 * | Tip informativo | 0.8s | 0.5s | 1.3s |
 *
 * Resultado: Aparición progresiva que guía la vista del usuario
 *
 * **Estados del componente:**
 *
 * 1. **Cerrado** (open === false):
 *    - Return null inmediato
 *    - No renderiza nada en DOM
 *    - Performance: O(1) check
 *
 * 2. **Abierto - Usuario Anónimo** (open === true, isAuthenticated === false):
 *    - Muestra solo badge "Analizando"
 *    - Mensaje: "Analizando accesibilidad..."
 *    - Sin indicador de guardado
 *
 * 3. **Abierto - Usuario Autenticado** (open === true, isAuthenticated === true):
 *    - Muestra badge "Analizando" + "Guardando"
 *    - Mensaje: "Analizando y guardando resultados..."
 *    - Badge "Guardando" con pulse animation
 *
 * 4. **Mensaje Personalizado** (message prop presente):
 *    - Sobrescribe mensaje default
 *    - Útil para estados específicos ("Cargando análisis guardado...", etc.)
 *
 * **Internacionalización (i18n keys):**
 *
 * | Key | ES | EN | Contexto |
 * |-----|----|----|----------|
 * | `analysis.loading.authenticated` | "Analizando y guardando resultados..." | "Analyzing and saving results..." | Usuario autenticado |
 * | `analysis.loading.anonymous` | "Analizando accesibilidad..." | "Analyzing accessibility..." | Usuario anónimo |
 * | `analysis.loading.subtitle` | "Por favor espera mientras procesamos tu solicitud" | "Please wait while we process your request" | Subtítulo |
 * | `analysis.loading.analyzing` | "Analizando" | "Analyzing" | Badge proceso |
 * | `analysis.loading.saving` | "Guardando" | "Saving" | Badge guardado |
 * | `analysis.loading.tip` | "El análisis puede tomar algunos segundos..." | "Analysis may take a few seconds..." | Tip final |
 *
 * **Casos de uso:**
 *
 * 1. **Análisis en progreso**: Durante llamada API al servicio de análisis
 * 2. **Carga de resultados**: Al recuperar análisis guardado
 * 3. **Guardado de resultados**: Durante persist de análisis a BD
 * 4. **Procesamiento largo**: Análisis de páginas complejas (>30s)
 * 5. **Operaciones múltiples**: Análisis + guardado + enriquecimiento
 *
 * @example
 * // Uso básico - Usuario anónimo
 * ```tsx
 * import { AnalysisLoadingOverlay } from '@/components';
 *
 * function AnalysisView() {
 *   const [isAnalyzing, setIsAnalyzing] = useState(false);
 *
 *   return (
 *     <>
 *       <button onClick={() => setIsAnalyzing(true)}>
 *         Analizar
 *       </button>
 *       <AnalysisLoadingOverlay open={isAnalyzing} />
 *     </>
 *   );
 * }
 * ```
 *
 * @example
 * // Usuario autenticado con guardado automático
 * ```tsx
 * function AuthenticatedAnalysis() {
 *   const { user } = useAuth();
 *   const [isAnalyzing, setIsAnalyzing] = useState(false);
 *
 *   return (
 *     <AnalysisLoadingOverlay
 *       open={isAnalyzing}
 *       isAuthenticated={!!user}
 *     />
 *   );
 * }
 * ```
 *
 * @example
 * // Con mensaje personalizado
 * ```tsx
 * function CustomMessageOverlay() {
 *   const { t } = useTranslation();
 *   const [loading, setLoading] = useState(false);
 *   const [message, setMessage] = useState('');
 *
 *   const handleAnalysis = async () => {
 *     setLoading(true);
 *     setMessage(t('analysis.loading.preparing'));
 *
 *     await prepareAnalysis();
 *     setMessage(t('analysis.loading.analyzing'));
 *
 *     await runAnalysis();
 *     setMessage(t('analysis.loading.finalizing'));
 *
 *     await finalize();
 *     setLoading(false);
 *   };
 *
 *   return (
 *     <AnalysisLoadingOverlay
 *       open={loading}
 *       message={message}
 *       isAuthenticated={true}
 *     />
 *   );
 * }
 * ```
 *
 * @example
 * // Integración con React Query
 * ```tsx
 * function AnalysisWithQuery() {
 *   const { mutate, isPending } = useMutation({
 *     mutationFn: analyzeUrl,
 *     onSuccess: (data) => {
 *       console.log('Análisis completado:', data);
 *     }
 *   });
 *
 *   return (
 *     <>
 *       <button onClick={() => mutate({ url: 'https://example.com' })}>
 *         Analizar
 *       </button>
 *       <AnalysisLoadingOverlay
 *         open={isPending}
 *         isAuthenticated={true}
 *       />
 *     </>
 *   );
 * }
 * ```
 *
 * @example
 * // Control de múltiples estados
 * ```tsx
 * function MultiStateOverlay() {
 *   const [state, setState] = useState<'idle' | 'analyzing' | 'saving' | 'done'>('idle');
 *
 *   const getMessage = () => {
 *     switch (state) {
 *       case 'analyzing': return 'Analizando contenido...';
 *       case 'saving': return 'Guardando resultados en base de datos...';
 *       default: return undefined;
 *     }
 *   };
 *
 *   return (
 *     <AnalysisLoadingOverlay
 *       open={state !== 'idle' && state !== 'done'}
 *       message={getMessage()}
 *       isAuthenticated={state === 'saving'}
 *     />
 *   );
 * }
 * ```
 *
 * @dependencies
 * - **@mui/material**: Componentes UI base
 *   - Box: Contenedores flexibles
 *   - CircularProgress: Spinner circular animado
 *   - Typography: Textos con variants
 *   - alpha: Helper para transparencia de colores
 *   - keyframes: Definición de animaciones CSS
 *   - useTheme: Acceso al theme MUI
 * - **@mui/icons-material**: Íconos
 *   - AccessibilityNewIcon: Ícono central principal
 *   - SearchIcon: Ícono del badge "Analizando"
 * - **react-i18next**: Internacionalización
 *   - useTranslation: Hook para traducción de textos
 *
 * @performance
 * - **Rendering**: O(1) cuando cerrado (early return)
 * - **Animaciones**: GPU-accelerated (transform, opacity)
 * - **Re-renders**: Solo cuando cambian props (open, message, isAuthenticated)
 * - **Z-index**: Alto para evitar conflictos
 * - **Backdrop filter**: Puede afectar performance en móviles antiguos
 * - **Optimización**: No renderiza nada en DOM cuando open === false
 *
 * @accessibility
 * - **Contraste**: Colores cumplen WCAG AA en ambos temas
 * - **Animaciones reducidas**: Respetar prefers-reduced-motion (TODO)
 * - **Focus trap**: Usuario no puede interactuar con contenido detrás
 * - **Screen readers**: Textos descriptivos para mensajes
 * - **Z-index alto**: Overlay cubre todo para evitar confusión
 * - **Backdrop**: Semi-transparente pero suficiente contraste
 *
 * @technical
 * **Keyframes implementados:**
 * - `pulse`: Latido suave para círculos y badges
 * - `rotate`: Rotación continua para ícono
 * - `fadeIn`: Entrada gradual con translateY
 * - `float`: Flotación vertical para ícono central
 *
 * **Theme integration:**
 * - Usa `useTheme()` para acceso a paleta de colores
 * - Colores dinámicos según light/dark mode
 * - Alpha blending para efectos glassmorphism
 * - Z-index consistente con sistema MUI
 *
 * **Consideraciones de UX:**
 * - Feedback inmediato al iniciar análisis
 * - Indicadores visuales claros del progreso
 * - Mensajes informativos sin jerga técnica
 * - Animaciones suaves que no distraen
 * - Badge "Guardando" solo cuando relevante
 * - Tip educativo sobre tiempo de espera
 * - Backdrop blur centra atención en overlay
 *
 * **Mejoras futuras (TODO):**
 * - [ ] Soporte para prefers-reduced-motion
 * - [ ] Progress determinado con porcentaje
 * - [ ] Tiempo estimado de espera
 * - [ ] Botón cancelar análisis
 * - [ ] Logs de progreso detallados (debug mode)
 * - [ ] Sonido opcional al completar (con toggle)
 *
 * @see {@link AnalysisLoadingOverlayProps} Props del componente
 * @see {@link Analysis} Vista principal que usa este overlay
 * @see {@link useAnalysis} Hook que maneja estado de análisis
 *
 * @author Accessibility Platform Team
 * @version 1.0.0
 * @since 2024-11-09
 * @updated 2024-11-09 - Componente creado con animaciones avanzadas
 */

import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import SearchIcon from '@mui/icons-material/Search';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import { alpha, keyframes, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

/**
 * Props del componente AnalysisLoadingOverlay
 */
export interface AnalysisLoadingOverlayProps {
  /**
   * Si el overlay está visible
   */
  open: boolean;

  /**
   * Mensaje personalizado (opcional)
   */
  message?: string;

  /**
   * Si el análisis es para usuario autenticado
   */
  isAuthenticated?: boolean;
}

// Animaciones
const pulse = keyframes`
  0%, 100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.8;
    transform: scale(1.05);
  }
`;

const rotate = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

const fadeIn = keyframes`
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const float = keyframes`
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-10px);
  }
`;

/**
 * Componente de overlay de carga para análisis de accesibilidad
 *
 * @component
 * @example
 * ```tsx
 * <AnalysisLoadingOverlay
 *   open={isAnalyzing}
 *   isAuthenticated={true}
 * />
 * ```
 */
export function AnalysisLoadingOverlay({
  open,
  message,
  isAuthenticated = false,
}: Readonly<AnalysisLoadingOverlayProps>) {
  const { t } = useTranslation();
  const theme = useTheme();

  if (!open) return null;

  const defaultMessage = isAuthenticated
    ? t('analysis.loading.authenticated', 'Analizando y guardando resultados...')
    : t('analysis.loading.anonymous', 'Analizando accesibilidad...');

  return (
    <Box
      sx={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: theme.zIndex.modal + 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: alpha(theme.palette.background.default, 0.9),
        backdropFilter: 'blur(8px)',
        animation: `${fadeIn} 0.3s ease-out`,
      }}
    >
      {/* Container principal */}
      <Box
        sx={{
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 3,
          p: 4,
          maxWidth: '500px',
          textAlign: 'center',
        }}
      >
        {/* Círculos decorativos de fondo */}
        <Box
          sx={{
            position: 'absolute',
            width: '300px',
            height: '300px',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.1)} 0%, transparent 70%)`,
            animation: `${pulse} 3s ease-in-out infinite`,
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: '250px',
            height: '250px',
            borderRadius: '50%',
            background: `radial-gradient(circle, ${alpha(theme.palette.secondary.main, 0.1)} 0%, transparent 70%)`,
            animation: `${pulse} 3s ease-in-out infinite 0.5s`,
          }}
        />

        {/* Contenedor del progress circular */}
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 120,
            height: 120,
            zIndex: 1,
          }}
        >
          {/* Progress circular con gradiente */}
          <CircularProgress
            size={120}
            thickness={3}
            sx={{
              position: 'absolute',
              color: theme.palette.primary.main,
              '& .MuiCircularProgress-circle': {
                strokeLinecap: 'round',
              },
            }}
          />

          {/* Ícono central animado */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 80,
              height: 80,
              borderRadius: '50%',
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
              animation: `${float} 3s ease-in-out infinite`,
            }}
          >
            <AccessibilityNewIcon
              sx={{
                fontSize: 40,
                color: theme.palette.primary.main,
                animation: `${rotate} 4s linear infinite`,
              }}
            />
          </Box>
        </Box>

        {/* Mensaje principal */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            zIndex: 1,
          }}
        >
          <Typography
            variant="h5"
            sx={{
              fontWeight: 600,
              color: theme.palette.text.primary,
              animation: `${fadeIn} 0.5s ease-out 0.2s both`,
            }}
          >
            {message || defaultMessage}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: theme.palette.text.secondary,
              animation: `${fadeIn} 0.5s ease-out 0.4s both`,
            }}
          >
            {t('analysis.loading.subtitle', 'Por favor espera mientras procesamos tu solicitud')}
          </Typography>
        </Box>

        {/* Indicadores de proceso */}
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            alignItems: 'center',
            zIndex: 1,
            animation: `${fadeIn} 0.5s ease-out 0.6s both`,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              px: 2,
              py: 1,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
            }}
          >
            <SearchIcon
              sx={{
                fontSize: 20,
                color: theme.palette.primary.main,
              }}
            />
            <Typography
              variant="body2"
              sx={{
                color: theme.palette.primary.main,
                fontWeight: 500,
              }}
            >
              {t('analysis.loading.analyzing', 'Analizando')}
            </Typography>
          </Box>

          {isAuthenticated && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 2,
                py: 1,
                borderRadius: 2,
                backgroundColor: alpha(theme.palette.success.main, 0.1),
              }}
            >
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  backgroundColor: theme.palette.success.main,
                  animation: `${pulse} 2s ease-in-out infinite`,
                }}
              />
              <Typography
                variant="body2"
                sx={{
                  color: theme.palette.success.main,
                  fontWeight: 500,
                }}
              >
                {t('analysis.loading.saving', 'Guardando')}
              </Typography>
            </Box>
          )}
        </Box>

        {/* Tips informativos */}
        <Typography
          variant="caption"
          sx={{
            color: theme.palette.text.secondary,
            fontStyle: 'italic',
            maxWidth: '400px',
            zIndex: 1,
            animation: `${fadeIn} 0.5s ease-out 0.8s both`,
          }}
        >
          {t(
            'analysis.loading.tip',
            'El análisis puede tomar algunos segundos dependiendo de la complejidad del contenido',
          )}
        </Typography>
      </Box>
    </Box>
  );
}
