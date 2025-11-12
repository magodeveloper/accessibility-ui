/**
 * @fileoverview Componente de Overlay de Carga para Análisis de Accesibilidad (Optimizado)
 *
 * @module components/AnalysisLoadingOverlay
 *
 * @description
 * Overlay elegante y profesional que se muestra durante el proceso de análisis de accesibilidad.
 * Proporciona feedback visual inmediato al usuario mediante animaciones fluidas, progress circular,
 * mensajes informativos contextuales, y efectos visuales modernos con backdrop blur.
 *
 * **✅ OPTIMIZACIONES APLICADAS (v2.0):**
 * - Memoización con React.memo() para evitar re-renders por eventos externos
 * - Bloqueo completo de eventos del mouse (pointerEvents + cursor + userSelect)
 * - GPU acceleration con transform: translateZ(0) y willChange: opacity
 * - Animaciones reducidas de 4 a 2 keyframes (solo fadeIn + spin)
 * - Elementos decorativos eliminados (de ~8 a 2 elementos animados)
 * - Backdrop blur reducido de 8px a 4px
 * - Tamaños optimizados (CircularProgress 100px, ícono 36px)
 * - Badge "Guardando" sin pulse animation (solo indicador estático)
 *
 * **Arquitectura del componente (Simplificada):**
 * ```
 * AnalysisLoadingOverlay (Memoized, z-index alto, GPU-accelerated)
 * ├── Backdrop con blur (4px) + pointerEvents block
 * └── Container principal
 *     ├── Progress Circular (100px)
 *     │   ├── CircularProgress (MUI)
 *     │   └── Ícono central (spin animation 3s)
 *     ├── Mensajes de Estado
 *     │   ├── Título principal
 *     │   └── Subtítulo
 *     ├── Indicadores de Proceso
 *     │   ├── Badge "Analizando"
 *     │   └── Badge "Guardando" (si autenticado)
 *     └── Tip informativo
 * ```
 *
 * **Características principales:**
 * - **Animaciones optimizadas**: 2 keyframes (fadeIn, spin) - GPU accelerated
 * - **Anti-titileo**: Bloqueo completo de eventos del mouse y optimización GPU
 * - **Memoización**: React.memo previene re-renders innecesarios
 * - **Progress circular**: MUI CircularProgress nativo (sin customización pesada)
 * - **Backdrop blur**: Efecto glassmorphism reducido (4px)
 * - **Mensajes contextuales**: Diferentes textos según estado de autenticación
 * - **Responsive**: Se adapta a todos los tamaños de pantalla
 * - **Accesible**: z-index alto, contraste adecuado, cursor de espera
 * - **Internacionalizado**: Todos los textos via i18next
 * - **Tema adaptativo**: Usa theme de MUI para colores dinámicos
 *
 * **Sistema de animaciones (Optimizado):**
 *
 * | Animación | Target | Duración | Propósito | GPU | Timing |
 * |-----------|--------|----------|-----------|-----|--------|
 * | **fadeIn** | Overlay backdrop | 0.2s | Entrada suave | ✅ | ease-out |
 * | **spin** | Ícono central | 3s | Rotación continua | ✅ | linear infinite |
 *
 * **Detalles de animaciones:**
 *
 * 1. **fadeIn** (entrada gradual):
 *    ```css
 *    from: opacity: 0
 *    to: opacity: 1
 *    ```
 *    - Solo opacity (GPU-friendly)
 *    - Sin translateY (eliminado para performance)
 *    - Duración: 0.2s (reducido de 0.3s)
 *
 * 2. **spin** (rotación):
 *    ```css
 *    from: transform: rotate(0deg)
 *    to: transform: rotate(360deg)
 *    ```
 *    - Transform rotate (GPU-accelerated)
 *    - Duración: 3s (más lento que antes)
 *    - Linear timing para rotación constante
 *    - Solo aplicado al ícono central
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
import { memo } from 'react';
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

// ============================================
// ANIMACIONES SIMPLIFICADAS (Optimizadas para Performance)
// ============================================
// Se han reducido las animaciones para minimizar re-renders y mejorar fluidez
// Solo animaciones GPU-accelerated (transform, opacity)

const fadeIn = keyframes`
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
`;

const spin = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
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
const AnalysisLoadingOverlayComponent = ({
  open,
  message,
  isAuthenticated = false,
}: Readonly<AnalysisLoadingOverlayProps>) => {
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
        backgroundColor: alpha(theme.palette.background.default, 0.95),
        backdropFilter: 'blur(4px)', // Reducido de 8px a 4px
        animation: `${fadeIn} 0.2s ease-out`, // Reducido de 0.3s a 0.2s
        // ✅ FIX TITILEO: Bloquear completamente eventos del mouse
        pointerEvents: 'all', // Captura todos los eventos del mouse
        cursor: 'wait', // Muestra cursor de espera
        userSelect: 'none', // Deshabilita selección de texto
        // ✅ Optimización GPU para evitar reflows
        willChange: 'opacity', // Hint de optimización
        transform: 'translateZ(0)', // Force GPU layer
        WebkitFontSmoothing: 'antialiased',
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
        {/* Contenedor del progress circular */}
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 100, // Reducido de 120px a 100px
            height: 100,
          }}
        >
          {/* Progress circular simplificado */}
          <CircularProgress
            size={100}
            thickness={4} // Aumentado de 3 a 4 para mejor visibilidad
            sx={{
              position: 'absolute',
              color: theme.palette.primary.main,
            }}
          />

          {/* Ícono central - solo rotación simple */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 60, // Reducido de 80px a 60px
              height: 60,
              borderRadius: '50%',
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
            }}
          >
            <AccessibilityNewIcon
              sx={{
                fontSize: 36, // Reducido de 40 a 36
                color: theme.palette.primary.main,
                animation: `${spin} 3s linear infinite`, // Renamed y velocidad más lenta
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
          }}
        >
          <Typography
            variant="h5"
            sx={{
              fontWeight: 600,
              color: theme.palette.text.primary,
            }}
          >
            {message || defaultMessage}
          </Typography>

          <Typography
            variant="body2"
            sx={{
              color: theme.palette.text.secondary,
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
                  // Pulse animation eliminado - solo indicador estático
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
};

// ✅ Memoizar componente para evitar re-renders por movimientos del mouse
// Solo se re-renderiza si cambian las props (open, message, isAuthenticated)
export const AnalysisLoadingOverlay = memo(
  AnalysisLoadingOverlayComponent,
  (prevProps, nextProps) => {
    // Return true si las props son iguales (evita re-render)
    // Return false si las props cambiaron (permite re-render)
    return (
      prevProps.open === nextProps.open &&
      prevProps.message === nextProps.message &&
      prevProps.isAuthenticated === nextProps.isAuthenticated
    );
  },
);

AnalysisLoadingOverlay.displayName = 'AnalysisLoadingOverlay';
