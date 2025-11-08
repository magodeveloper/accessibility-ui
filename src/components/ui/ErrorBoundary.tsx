import ErrorOutline from '@mui/icons-material/ErrorOutline';
import Refresh from '@mui/icons-material/Refresh';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import React, { Component, type ReactNode } from 'react';
import { withTranslation } from 'react-i18next';
import type { WithTranslation } from 'react-i18next';

interface Props extends WithTranslation {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
  /** Mostrar información de debug incluso en producción */
  showDebugInfo?: boolean;
  /** Título personalizado para el error */
  errorTitle?: string;
  /** Mensaje personalizado para el error */
  errorMessage?: string;
  /** Clave de traducción para el título */
  titleKey?: string;
  /** Clave de traducción para el mensaje */
  messageKey?: string;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      error,
      errorInfo: null,
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // Llamar al callback onError si está definido
    this.props.onError?.(error, errorInfo);

    // Actualizar el estado con la información del error
    this.setState({
      errorInfo,
    });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleRetry = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  /**
   * Resuelve el título del error con traducción
   */
  private readonly getErrorTitle = (): string => {
    const { t, titleKey, errorTitle } = this.props;

    if (titleKey) {
      return t(titleKey);
    }

    if (errorTitle) {
      return errorTitle;
    }

    return t('errorBoundary.title', '¡Ups! Algo salió mal');
  };

  /**
   * Resuelve el mensaje del error con traducción
   */
  private readonly getErrorMessage = (): string => {
    const { t, messageKey, errorMessage } = this.props;

    if (messageKey) {
      return t(messageKey);
    }

    if (errorMessage) {
      return errorMessage;
    }

    return t(
      'errorBoundary.message',
      'Ha ocurrido un error inesperado. Puedes intentar recargar la página o volver a intentarlo.',
    );
  };

  /**
   * Determina si mostrar información de debug
   */
  private readonly shouldShowDebugInfo = (): boolean => {
    const { showDebugInfo } = this.props;
    return import.meta.env.DEV || showDebugInfo === true;
  };

  render() {
    const { t } = this.props;

    if (this.state.hasError) {
      // Si hay un fallback personalizado, usarlo
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // UI de error por defecto optimizada
      return (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '400px',
            p: 3,
            textAlign: 'center',
          }}
          role="alert"
          aria-live="assertive"
        >
          <Paper
            elevation={3}
            sx={{
              p: 4,
              maxWidth: 600,
              width: '100%',
            }}
          >
            <ErrorOutline
              sx={{
                fontSize: 64,
                color: 'error.main',
                mb: 2,
              }}
              aria-hidden="true"
            />

            <Typography variant="h5" component="h2" gutterBottom>
              {this.getErrorTitle()}
            </Typography>

            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
              {this.getErrorMessage()}
            </Typography>

            <Alert severity="error" sx={{ mb: 3, textAlign: 'left' }}>
              <Typography variant="body2">
                <strong>{t('errorBoundary.errorLabel', 'Error')}:</strong>{' '}
                {this.state.error?.message}
              </Typography>
            </Alert>

            <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                color="primary"
                onClick={this.handleRetry}
                startIcon={<Refresh />}
                sx={{ minWidth: 120 }}
                aria-label={t('errorBoundary.retryLabel', 'Reintentar la operación')}
              >
                {t('errorBoundary.retry', 'Reintentar')}
              </Button>

              <Button
                variant="outlined"
                onClick={this.handleReload}
                sx={{ minWidth: 120 }}
                aria-label={t('errorBoundary.reloadLabel', 'Recargar la página completa')}
              >
                {t('errorBoundary.reload', 'Recargar Página')}
              </Button>
            </Box>

            {/* Información de debug optimizada */}
            {this.shouldShowDebugInfo() && this.state.errorInfo && (
              <Box sx={{ mt: 3, textAlign: 'left' }}>
                <Typography variant="h6" gutterBottom>
                  {t('errorBoundary.debugInfo', 'Información de Debug')}:
                </Typography>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    bgcolor: 'grey.50',
                    maxHeight: 200,
                    overflow: 'auto',
                  }}
                >
                  <Typography
                    variant="body2"
                    component="pre"
                    sx={{
                      fontSize: '0.75rem',
                      fontFamily: 'monospace',
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                    }}
                    aria-label={t('errorBoundary.stackTrace', 'Traza del error')}
                  >
                    {this.state.error?.stack}
                    {'\n\n'}
                    {this.state.errorInfo.componentStack}
                  </Typography>
                </Paper>
              </Box>
            )}
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}

// Componente envuelto con traducción
const ErrorBoundaryWithTranslation = withTranslation()(ErrorBoundary);

// Exportar por defecto el componente con traducción
export default ErrorBoundaryWithTranslation;

// También exportar la clase base para casos especiales
export { ErrorBoundary as ErrorBoundaryBase };
