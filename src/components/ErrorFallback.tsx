/**
 * @fileoverview Componente ErrorFallback para manejo de errores críticos
 * @module components/ErrorFallback
 * @description
 * Componente de fallback que se muestra cuando ocurre un error crítico que
 * impide la inicialización o funcionamiento normal de la aplicación. Proporciona
 * una interfaz amigable con opciones de recuperación, diseño elegante y soporte
 * completo de internacionalización.
 *
 * @version 1.0.0
 * @since 1.0.0
 *
 * @author AccessibilityApp Team
 *
 * @features
 * **Manejo de Errores:**
 * - Captura errores críticos de inicialización
 * - UI amigable sin dependencias rotas
 * - Mensaje claro del problema
 * - Opción de recarga de página
 *
 * **Diseño Profesional:**
 * - Icono grande de error (80px)
 * - Diseño centrado vertical y horizontal
 * - Colores del tema (error.main)
 * - Animaciones sutiles
 * - Responsive design
 *
 * **Accesibilidad:**
 * - aria-hidden en icono decorativo
 * - aria-label en botón de recarga
 * - Estructura semántica (h1, h2)
 * - Contraste de colores WCAG AA
 * - Keyboard navigation
 *
 * **Internacionalización:**
 * - Todos los textos traducibles
 * - Soporte ES/EN completo
 * - react-i18next integration
 * - Fallbacks por defecto
 *
 * @architecture
 * ```
 * ErrorFallback
 * ├── Container (maxWidth: sm)
 * │   └── Box (Centered Layout)
 * │       ├── ErrorOutlineIcon (80px)
 * │       ├── Typography (h4 - Title)
 * │       ├── Typography (body1 - Message)
 * │       └── Button (Reload)
 * └── Handler
 *     └── handleReload() → location.reload()
 * ```
 *
 * @usage
 * **Como Error Boundary Fallback:**
 * ```tsx
 * import { ErrorBoundary } from 'react-error-boundary';
 * import { ErrorFallback } from '@/components/ErrorFallback';
 *
 * function App() {
 *   return (
 *     <ErrorBoundary FallbackComponent={ErrorFallback}>
 *       <YourApp />
 *     </ErrorBoundary>
 *   );
 * }
 * ```
 *
 * **Renderizado directo:**
 * ```tsx
 * import { ErrorFallback } from '@/components/ErrorFallback';
 *
 * function CriticalErrorView() {
 *   return <ErrorFallback />;
 * }
 * ```
 *
 * **Con Suspense:**
 * ```tsx
 * <Suspense fallback={<LoadingScreen />}>
 *   <ErrorBoundary FallbackComponent={ErrorFallback}>
 *     <LazyComponent />
 *   </ErrorBoundary>
 * </Suspense>
 * ```
 *
 * @i18n Traducciones requeridas
 * **errorBoundary.title** - Título del error (Ej: "¡Ups! Algo salió mal")
 * **errorBoundary.message** - Mensaje explicativo del error
 * **errorBoundary.reload** - Texto del botón de recarga (Ej: "Recargar página")
 * **errorBoundary.reloadLabel** - aria-label del botón
 *
 * @styling Tokens de diseño
 * **Layout:**
 * - minHeight: 100vh (pantalla completa)
 * - maxWidth: sm (600px)
 * - gap: 3 (24px entre elementos)
 * - textAlign: center
 *
 * **Icono:**
 * - fontSize: 80px
 * - color: error.main (del tema)
 * - aria-hidden: true
 *
 * **Título:**
 * - variant: h4
 * - color: error
 * - component: h1 (semántica)
 * - gutterBottom: true
 *
 * **Mensaje:**
 * - variant: body1
 * - color: text.secondary
 * - maxWidth: 400px
 *
 * **Botón:**
 * - variant: contained
 * - size: large
 * - startIcon: RefreshIcon
 * - mt: 2 (margin-top: 16px)
 *
 * @accessibility
 * - Icono con aria-hidden (decorativo)
 * - Botón con aria-label descriptivo
 * - Estructura HTML semántica (h1)
 * - Colores con contraste WCAG AA
 * - Focus visible en botón
 * - Keyboard accessible (Tab + Enter)
 *
 * @performance
 * - Componente ligero sin estado
 * - No usa React.memo (renderiza una vez)
 * - Imports específicos de MUI
 * - globalThis.location para mejor compatibilidad
 *
 * @notes
 * - Este componente no debe tener dependencias que puedan fallar
 * - Se usa cuando el error boundary principal falla
 * - El reload es hard reload (limpia todo el estado)
 * - Compatible con todos los navegadores modernos
 * - No incluye reporte de errores (debe hacerse en boundary padre)
 *
 */

import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import { Box, Button, Container, Typography } from '@mui/material';
import type React from 'react';
import { useTranslation } from 'react-i18next';

/**
 * Componente de fallback para errores críticos con diseño elegante
 * @returns Interfaz de error con opción de recarga
 */
export function ErrorFallback(): React.ReactElement {
  const { t } = useTranslation();

  const handleReload = (): void => {
    globalThis.location.reload();
  };

  return (
    <Container maxWidth="sm">
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          textAlign: 'center',
          gap: 3,
          px: 2,
        }}
      >
        <Box
          sx={{
            position: 'relative',
            '&::before': {
              content: '""',
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: 120,
              height: 120,
              borderRadius: '50%',
              background: 'error.main',
              opacity: 0.1,
              filter: 'blur(20px)',
            },
          }}
        >
          <ErrorOutlineIcon
            sx={{
              fontSize: 80,
              color: 'error.main',
              position: 'relative',
              zIndex: 1,
              filter: 'drop-shadow(0 4px 8px rgba(211, 47, 47, 0.2))',
              animation: 'pulse 2s ease-in-out infinite',
              '@keyframes pulse': {
                '0%, 100%': {
                  transform: 'scale(1)',
                },
                '50%': {
                  transform: 'scale(1.05)',
                },
              },
            }}
            aria-hidden="true"
          />
        </Box>

        <Box>
          <Typography
            variant="h4"
            component="h1"
            color="error"
            gutterBottom
            sx={{
              fontWeight: 700,
              letterSpacing: -0.5,
              mb: 1,
            }}
          >
            {t('errorBoundary.title', '¡Ups! Algo salió mal')}
          </Typography>

          <Typography
            variant="body1"
            color="text.secondary"
            sx={{
              maxWidth: 400,
              lineHeight: 1.7,
              mx: 'auto',
            }}
          >
            {t(
              'errorBoundary.message',
              'Ha ocurrido un error inesperado. Por favor, recarga la página para continuar.',
            )}
          </Typography>
        </Box>

        <Button
          variant="contained"
          size="large"
          startIcon={<RefreshIcon />}
          onClick={handleReload}
          aria-label={t('errorBoundary.reloadLabel', 'Recargar la página')}
          sx={{
            mt: 2,
            px: 4,
            py: 1.5,
            borderRadius: 2,
            textTransform: 'none',
            fontSize: '1rem',
            fontWeight: 600,
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: '0 6px 20px rgba(0, 0, 0, 0.25)',
            },
            '&:active': {
              transform: 'translateY(0)',
            },
          }}
        >
          {t('errorBoundary.reload', 'Recargar página')}
        </Button>
      </Box>
    </Container>
  );
}
