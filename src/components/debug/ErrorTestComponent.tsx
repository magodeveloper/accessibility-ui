import BugReportIcon from '@mui/icons-material/BugReport';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import WarningIcon from '@mui/icons-material/Warning';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { memo, useCallback, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

interface ErrorTestComponentProps {
  /**
   * Título personalizado del componente
   */
  title?: string;
  /**
   * Mostrar en modo compacto
   * @default false
   */
  compact?: boolean;
  /**
   * Ocultar alertas informativas
   * @default false
   */
  hideAlerts?: boolean;
  /**
   * Callback ejecutado cuando se produce un error
   */
  onError?: (error: Error, errorType: 'sync' | 'async') => void;
  /**
   * Callback ejecutado antes de lanzar un error
   */
  onBeforeError?: (errorType: 'sync' | 'async') => void;
  /**
   * Mensajes de error personalizados
   */
  errorMessages?: {
    syncError?: string;
    asyncError?: string;
  };
  /**
   * Clase CSS personalizada
   */
  className?: string;
  /**
   * Contenido adicional a mostrar
   */
  children?: ReactNode;
}

/**
 * Componente optimizado para testing de Error Boundaries y manejo de errores
 * Proporciona herramientas de debugging con diferentes tipos de errores
 */
const ErrorTestComponent = memo<ErrorTestComponentProps>(
  ({
    title,
    compact = false,
    hideAlerts = false,
    onError,
    onBeforeError,
    errorMessages,
    className,
    children,
  }) => {
    const { t } = useTranslation();
    const [shouldThrowError, setShouldThrowError] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);

    // Mensaje de error sincrónico
    const syncErrorMessage =
      errorMessages?.syncError ||
      t(
        'errorTest.syncError',
        'Error de prueba del Error Boundary - Esto es intencional para demostrar el manejo de errores',
      );

    // Si se debe lanzar error, lanzarlo
    if (shouldThrowError) {
      const error = new Error(syncErrorMessage);
      onError?.(error, 'sync');
      throw error;
    }

    // Callback memoizado para error sincrónico
    const triggerSyncError = useCallback(() => {
      onBeforeError?.('sync');
      setShouldThrowError(true);
    }, [onBeforeError]);

    // Callback memoizado para error asíncrono
    const triggerAsyncError = useCallback(async () => {
      if (isProcessing) return;

      setIsProcessing(true);
      onBeforeError?.('async');

      try {
        // Simular delay para mostrar estado de carga
        await new Promise(resolve => setTimeout(resolve, 500));

        const asyncErrorMessage =
          errorMessages?.asyncError || t('errorTest.asyncError', 'Error asíncrono de prueba');

        const error = new Error(asyncErrorMessage);
        onError?.(error, 'async');
        throw error;
      } catch (error) {
        console.error('Error capturado:', error);
        console.warn('Este error fue lanzado intencionalmente para pruebas de debugging');
      } finally {
        setIsProcessing(false);
      }
    }, [isProcessing, onBeforeError, onError, errorMessages?.asyncError, t]);

    // Callback memoizado para error de red simulado
    const triggerNetworkError = useCallback(async () => {
      if (isProcessing) return;

      setIsProcessing(true);
      onBeforeError?.('async');

      try {
        await new Promise(resolve => setTimeout(resolve, 300));

        const networkError = new Error(
          t('errorTest.networkError', 'Error de red simulado - Timeout de conexión'),
        );
        networkError.name = 'NetworkError';
        onError?.(networkError, 'async');
        throw networkError;
      } catch (error) {
        console.error('Network Error capturado:', error);
      } finally {
        setIsProcessing(false);
      }
    }, [isProcessing, onBeforeError, onError, t]);

    return (
      <Card className={className} sx={{ maxWidth: compact ? 400 : 600, mx: 'auto' }}>
        <CardContent>
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <BugReportIcon color="primary" />
            <Typography variant={compact ? 'subtitle1' : 'h5'} component="h2">
              {title || t('errorTest.title', 'Pruebas de Error Boundary')}
            </Typography>
          </Box>

          {!hideAlerts && (
            <>
              <Alert severity="info" sx={{ mb: 2 }}>
                {t(
                  'errorTest.description',
                  'Estos botones son para probar el sistema de manejo de errores. El Error Boundary debería capturar los errores y mostrar una UI de fallback.',
                )}
              </Alert>

              <Alert severity="warning" sx={{ mb: 3 }}>
                {t(
                  'errorTest.warning',
                  'Solo usar en entorno de desarrollo. Los errores son intencionales para testing.',
                )}
              </Alert>
            </>
          )}

          <Box
            sx={{
              display: 'flex',
              flexDirection: compact ? 'column' : 'row',
              gap: 2,
              justifyContent: 'center',
              flexWrap: 'wrap',
              mb: 2,
            }}
          >
            <Button
              variant="contained"
              color="error"
              onClick={triggerSyncError}
              startIcon={<ErrorIcon />}
              disabled={isProcessing}
              fullWidth={compact}
              aria-label={t('errorTest.syncButtonLabel', 'Lanzar error de componente para testing')}
            >
              {t('errorTest.syncButton', 'Error de Componente')}
            </Button>

            <Button
              variant="outlined"
              color="warning"
              onClick={triggerAsyncError}
              startIcon={<WarningIcon />}
              disabled={isProcessing}
              fullWidth={compact}
              aria-label={t('errorTest.asyncButtonLabel', 'Lanzar error asíncrono para testing')}
            >
              {isProcessing
                ? t('errorTest.processing', 'Procesando...')
                : t('errorTest.asyncButton', 'Error Asíncrono')}
            </Button>

            <Button
              variant="outlined"
              color="info"
              onClick={triggerNetworkError}
              startIcon={<CheckCircleIcon />}
              disabled={isProcessing}
              fullWidth={compact}
              aria-label={t('errorTest.networkButtonLabel', 'Simular error de red para testing')}
            >
              {isProcessing
                ? t('errorTest.processing', 'Procesando...')
                : t('errorTest.networkButton', 'Error de Red')}
            </Button>
          </Box>

          <Divider sx={{ my: 2 }} />

          <Typography variant="body2" color="text.secondary" align="center">
            {t(
              'errorTest.instructions',
              'El primer botón lanzará un error que será capturado por el Error Boundary. Los otros simulan errores que aparecerán en la consola.',
            )}
          </Typography>

          {/* Contenido adicional */}
          {children}
        </CardContent>

        <CardActions sx={{ justifyContent: 'center', pb: 2 }}>
          <Typography variant="caption" color="text.secondary">
            {t('errorTest.version', 'Versión de desarrollo - Solo para testing')}
          </Typography>
        </CardActions>
      </Card>
    );
  },
);

ErrorTestComponent.displayName = 'ErrorTestComponent';

export { ErrorTestComponent };
