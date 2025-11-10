/**
 * @fileoverview Overlay de Carga para Análisis de Accesibilidad
 * @module components/AnalysisLoadingOverlay
 * @version 1.0.0
 * @author Accessibility Platform Team
 * @created 2025-11-09
 *
 * @description
 * Componente de overlay elegante que se muestra durante el análisis de accesibilidad.
 * Incluye animaciones, progress circular, y mensajes informativos.
 *
 * @features
 * - ✅ Animaciones fluidas y profesionales
 * - ✅ Progress circular con gradiente
 * - ✅ Mensajes informativos sobre el proceso
 * - ✅ Backdrop blur para mejor enfoque
 * - ✅ Responsive y accesible
 * - ✅ Soporte i18n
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
}: AnalysisLoadingOverlayProps) {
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
