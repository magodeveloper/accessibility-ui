import Backdrop from '@mui/material/Backdrop';
import Box from '@mui/material/Box';
import CircularProgress from '@mui/material/CircularProgress';
import type { Theme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import React from 'react';
import { useTranslation } from 'react-i18next';

interface LoadingProps {
  /** Tamaño del spinner (por defecto: 40px) */
  size?: number;
  /** Clave de traducción del mensaje (por defecto: 'common.loading') */
  messageKey?: string;
  /** Mensaje personalizado (sobrescribe messageKey si se proporciona) */
  message?: string;
  /** Mostrar en pantalla completa con backdrop */
  fullScreen?: boolean;
  /** Color del spinner (por defecto: primary) */
  color?: 'primary' | 'secondary' | 'inherit' | 'error' | 'info' | 'success' | 'warning';
  /** Determina si el componente debe ser visible */
  visible?: boolean;
}

// Estilos memoizados para evitar recálculos en cada render
const backdropStyles = {
  color: '#fff',
  zIndex: (theme: Theme) => theme.zIndex.drawer + 1,
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
} as const;

const containerStyles = {
  py: 4,
} as const;

/**
 * Componente Loading optimizado con React.memo
 * Muestra un spinner de carga con mensaje opcional internacionalizado
 */
export const Loading = React.memo<LoadingProps>(
  ({
    size = 40,
    messageKey = 'common.loading',
    message,
    fullScreen = false,
    color = 'primary',
    visible = true,
  }) => {
    const { t } = useTranslation();

    // Early return si no debe ser visible
    if (!visible) {
      return null;
    }

    // Usar mensaje personalizado o traducción
    const displayMessage = message || t(messageKey);

    const commonContent = (
      <>
        <CircularProgress size={size} color={fullScreen ? 'inherit' : color} />
        {displayMessage && (
          <Typography
            component="output"
            variant={fullScreen ? 'body1' : 'body2'}
            color={fullScreen ? 'inherit' : 'text.secondary'}
            aria-live="polite"
            sx={{ textAlign: 'center' }}
          >
            {displayMessage}
          </Typography>
        )}
      </>
    );

    if (fullScreen) {
      return (
        <Backdrop sx={backdropStyles} open={true} data-testid="loading-backdrop">
          <Box
            display="flex"
            flexDirection="column"
            alignItems="center"
            justifyContent="center"
            gap={2}
          >
            {commonContent}
          </Box>
        </Backdrop>
      );
    }

    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        gap={2}
        sx={containerStyles}
        data-testid="loading-container"
      >
        {commonContent}
      </Box>
    );
  },
);

Loading.displayName = 'Loading';
