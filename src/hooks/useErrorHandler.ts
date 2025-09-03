import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

/**
 * Tipos de errores clasificados para mejor manejo
 */
export type ErrorType =
  | 'network'
  | 'validation'
  | 'authentication'
  | 'authorization'
  | 'api'
  | 'analysis'
  | 'timeout'
  | 'unknown'
  | 'boundary'
  | 'async';

/**
 * Severidad del error
 */
export type ErrorSeverity = 'low' | 'medium' | 'high' | 'critical';

/**
 * Contexto adicional del error
 */
export interface ErrorContext {
  requestId?: string;
  userId?: string;
  component?: string;
  action?: string;
  url?: string;
  statusCode?: number;
  metadata?: Record<string, unknown>;
  timestamp?: number;
  userAgent?: string;
  stackTrace?: string;
  source?: string;
  filename?: string;
  lineno?: number;
  colno?: number;
}

/**
 * Error extendido con información adicional
 */
export interface ExtendedError extends Error {
  code?: string | number;
  type?: ErrorType;
  severity?: ErrorSeverity;
  context?: ErrorContext;
  retryable?: boolean;
  silent?: boolean;
  originalError?: Error;
}

/**
 * Estado del manejo de errores
 */
export interface ErrorState {
  hasError: boolean;
  error: ExtendedError | null;
  errorBoundary: boolean;
  errorHistory: ExtendedError[];
  retryCount: number;
  lastErrorTime: number | null;
  isRecovering: boolean;
}

/**
 * Opciones para reportar errores
 */
export interface ReportErrorOptions {
  type?: ErrorType;
  severity?: ErrorSeverity;
  context?: ErrorContext;
  silent?: boolean;
  retryable?: boolean;
  showNotification?: boolean;
  showToast?: boolean;
  logToConsole?: boolean;
  sendToAnalytics?: boolean;
}

/**
 * Configuración del hook
 */
export interface ErrorHandlerConfig {
  maxErrorHistory?: number;
  maxRetryCount?: number;
  retryDelayMs?: number;
  autoRecovery?: boolean;
  enableAnalytics?: boolean;
  enableConsoleLogging?: boolean;
  enableNotifications?: boolean;
  enableToasts?: boolean;
}

/**
 * Retorno del hook useErrorHandler
 */
export interface UseErrorHandlerReturn {
  // Estado del error
  errorState: ErrorState;

  // Funciones principales
  reportError: (error: Error | ExtendedError, options?: ReportErrorOptions) => void;
  clearError: () => void;
  clearErrorHistory: () => void;

  // Manejo de errores async
  handleAsyncError: <T>(promise: Promise<T>, options?: ReportErrorOptions) => Promise<T>;
  wrapAsyncFunction: <TArgs extends unknown[], TReturn>(
    fn: (...args: TArgs) => Promise<TReturn>,
    options?: ReportErrorOptions,
  ) => (...args: TArgs) => Promise<TReturn>;

  // Utilidades de recuperación
  retry: (retryFn?: () => void | Promise<void>) => Promise<void>;
  canRetry: boolean;

  // Clasificación de errores
  classifyError: (error: Error) => { type: ErrorType; severity: ErrorSeverity };
  createError: (message: string, type?: ErrorType, context?: ErrorContext) => ExtendedError;

  // Estado computado
  errorStats: {
    totalErrors: number;
    errorsByType: Record<ErrorType, number>;
    errorsBySeverity: Record<ErrorSeverity, number>;
    averageTimeBetweenErrors: number;
    lastErrorType: ErrorType | null;
  };
}

/**
 * Configuración por defecto
 */
const DEFAULT_CONFIG: Required<ErrorHandlerConfig> = {
  maxErrorHistory: 50,
  maxRetryCount: 3,
  retryDelayMs: 1000,
  autoRecovery: true,
  enableAnalytics: true,
  enableConsoleLogging: true,
  enableNotifications: true,
  enableToasts: true,
};

/**
 * Hook personalizado optimizado para manejo completo de errores
 * Incluye clasificación, logging, analytics, recuperación automática y notificaciones
 */
export const useErrorHandler = (config: ErrorHandlerConfig = {}): UseErrorHandlerReturn => {
  const mergedConfig = useMemo(() => ({ ...DEFAULT_CONFIG, ...config }), [config]);

  const { t } = useTranslation();

  // Referencias para evitar re-renders innecesarios
  const retryFunctionRef = useRef<(() => void | Promise<void>) | null>(null);
  const lastRetryTimeRef = useRef<number>(0);

  // Estado principal del error
  const [errorState, setErrorState] = useState<ErrorState>({
    hasError: false,
    error: null,
    errorBoundary: false,
    errorHistory: [],
    retryCount: 0,
    lastErrorTime: null,
    isRecovering: false,
  });

  /**
   * Clasificador inteligente de errores
   */
  const classifyError = useCallback(
    (error: Error): { type: ErrorType; severity: ErrorSeverity } => {
      const message = error.message.toLowerCase();
      const name = error.name.toLowerCase();

      // Clasificación por tipo
      let type: ErrorType = 'unknown';
      let severity: ErrorSeverity = 'medium';

      // Errores de red
      if (
        message.includes('network') ||
        message.includes('fetch') ||
        name.includes('networkerror')
      ) {
        type = 'network';
        severity = 'high';
      }
      // Errores de timeout
      else if (message.includes('timeout') || message.includes('timed out')) {
        type = 'timeout';
      }
      // Errores de validación
      else if (
        message.includes('validation') ||
        message.includes('invalid') ||
        message.includes('required')
      ) {
        type = 'validation';
        severity = 'low';
      }
      // Errores de autenticación
      else if (
        message.includes('unauthorized') ||
        message.includes('authentication') ||
        message.includes('401')
      ) {
        type = 'authentication';
        severity = 'high';
      }
      // Errores de autorización
      else if (
        message.includes('forbidden') ||
        message.includes('permission') ||
        message.includes('403')
      ) {
        type = 'authorization';
        severity = 'high';
      }
      // Errores de API
      else if (message.includes('api') || message.includes('server') || message.includes('500')) {
        type = 'api';
        severity = 'high';
      }
      // Errores de análisis
      else if (
        message.includes('analysis') ||
        message.includes('scan') ||
        message.includes('wcag')
      ) {
        type = 'analysis';
      }
      // Error boundaries
      else if (name.includes('chunkloaderror') || name.includes('syntaxerror')) {
        type = 'boundary';
        severity = 'critical';
      }

      return { type, severity };
    },
    [],
  );

  /**
   * Crear error extendido con información adicional
   */
  const createError = useCallback(
    (message: string, type: ErrorType = 'unknown', context?: ErrorContext): ExtendedError => {
      const error = new Error(message) as ExtendedError;
      const { severity } = classifyError(error);

      error.type = type;
      error.severity = severity;
      error.context = {
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        ...context,
      };
      error.retryable = ['network', 'timeout', 'api'].includes(type);
      error.silent = false;

      return error;
    },
    [classifyError],
  );

  /**
   * Función principal para reportar errores
   */
  const reportError = useCallback(
    (error: Error | ExtendedError, options: ReportErrorOptions = {}) => {
      const {
        type,
        severity,
        context = {},
        silent = false,
        retryable,
        showNotification = true,
        showToast = true,
        logToConsole = mergedConfig.enableConsoleLogging,
        sendToAnalytics = mergedConfig.enableAnalytics,
      } = options;

      // Crear error extendido si es necesario
      const extendedError: ExtendedError = error as ExtendedError;

      if (!extendedError.type || !extendedError.severity) {
        const classification = classifyError(error);
        extendedError.type = type || classification.type;
        extendedError.severity = severity || classification.severity;
      }

      extendedError.context = {
        timestamp: Date.now(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        ...extendedError.context,
        ...context,
      };

      extendedError.retryable = retryable ?? extendedError.retryable ?? false;
      extendedError.silent = silent;

      // Actualizar estado
      setErrorState(prevState => {
        const newHistory = [...prevState.errorHistory, extendedError].slice(
          -mergedConfig.maxErrorHistory,
        );

        return {
          ...prevState,
          hasError: true,
          error: extendedError,
          errorHistory: newHistory,
          lastErrorTime: Date.now(),
          retryCount: extendedError.type === prevState.error?.type ? prevState.retryCount + 1 : 0,
        };
      });

      // Logging en consola
      if (logToConsole) {
        // Determinar método de logging basado en severidad
        let logMethod: 'error' | 'warn' | 'info' = 'info';
        if (extendedError.severity === 'critical' || extendedError.severity === 'high') {
          logMethod = 'error';
        } else if (extendedError.severity === 'medium') {
          logMethod = 'warn';
        }

        console[logMethod]('Error reported:', {
          message: extendedError.message,
          type: extendedError.type,
          severity: extendedError.severity,
          context: extendedError.context,
          stack: extendedError.stack,
        });
      }

      // Notificaciones
      if (!silent && showNotification && mergedConfig.enableNotifications) {
        const errorMessage = t(`errors.types.${extendedError.type}`, {
          defaultValue: extendedError.message,
        });

        switch (extendedError.severity) {
          case 'critical':
            // Usar toast para notificaciones críticas
            toast.error(`${t('errors.severity.critical')}: ${errorMessage}`, { duration: 10000 });
            break;
          case 'high':
            toast.error(`${t('errors.severity.high')}: ${errorMessage}`, { duration: 8000 });
            break;
          case 'medium':
            toast.warning(`${t('errors.severity.medium')}: ${errorMessage}`, { duration: 5000 });
            break;
          case 'low':
            toast.info(`${t('errors.severity.low')}: ${errorMessage}`, { duration: 3000 });
            break;
        }
      }

      // Toasts
      if (!silent && showToast && mergedConfig.enableToasts) {
        const errorMessage = extendedError.message;

        switch (extendedError.severity) {
          case 'critical':
          case 'high':
            toast.error(errorMessage, {
              duration: 8000,
            });
            break;
          case 'medium':
            toast.warning(errorMessage, { duration: 5000 });
            break;
          case 'low':
            toast.info(errorMessage, { duration: 3000 });
            break;
        }
      }

      // Analytics (mock - en producción conectar con servicio real)
      if (sendToAnalytics) {
        try {
          // window.gtag?.('event', 'exception', {
          //   description: extendedError.message,
          //   fatal: extendedError.severity === 'critical',
          //   error_type: extendedError.type,
          // });

          console.debug('Analytics event sent:', {
            event: 'error_reported',
            type: extendedError.type,
            severity: extendedError.severity,
          });
        } catch (analyticsError) {
          console.warn('Failed to send error to analytics:', analyticsError);
        }
      }
    },
    [classifyError, t, mergedConfig],
  );

  /**
   * Limpiar error actual
   */
  const clearError = useCallback(() => {
    setErrorState(prevState => ({
      ...prevState,
      hasError: false,
      error: null,
      errorBoundary: false,
      isRecovering: false,
    }));
  }, []);

  /**
   * Limpiar historial de errores
   */
  const clearErrorHistory = useCallback(() => {
    setErrorState(prevState => ({
      ...prevState,
      errorHistory: [],
      retryCount: 0,
    }));
  }, []);

  /**
   * Manejo de promesas con captura de errores
   */
  const handleAsyncError = useCallback(
    async <T>(promise: Promise<T>, options: ReportErrorOptions = {}): Promise<T> => {
      try {
        return await promise;
      } catch (error) {
        const errorObj = error instanceof Error ? error : createError(String(error), 'async');
        reportError(errorObj, options);
        throw error;
      }
    },
    [reportError, createError],
  );

  /**
   * Wrapper para funciones async
   */
  const wrapAsyncFunction = useCallback(
    <TArgs extends unknown[], TReturn>(
      fn: (...args: TArgs) => Promise<TReturn>,
      options: ReportErrorOptions = {},
    ) => {
      return async (...args: TArgs): Promise<TReturn> => {
        return handleAsyncError(fn(...args), options);
      };
    },
    [handleAsyncError],
  );

  /**
   * Función de retry con backoff exponencial
   */
  const retry = useCallback(
    async (retryFn?: () => void | Promise<void>): Promise<void> => {
      const { error, retryCount } = errorState;

      if (!error?.retryable || retryCount >= mergedConfig.maxRetryCount) {
        toast.error(t('errors.maxRetriesReached'));
        return;
      }

      const now = Date.now();
      const timeSinceLastRetry = now - lastRetryTimeRef.current;
      const minDelay = mergedConfig.retryDelayMs * Math.pow(2, retryCount); // Backoff exponencial

      if (timeSinceLastRetry < minDelay) {
        await new Promise(resolve => setTimeout(resolve, minDelay - timeSinceLastRetry));
      }

      setErrorState(prevState => ({
        ...prevState,
        isRecovering: true,
      }));

      try {
        lastRetryTimeRef.current = Date.now();

        if (retryFn) {
          await retryFn();
        } else if (retryFunctionRef.current) {
          await retryFunctionRef.current();
        }

        // Si llegamos aquí, el retry fue exitoso
        clearError();
        toast.success(t('errors.retrySuccessful'));
      } catch (retryError) {
        const retryErrorObj =
          retryError instanceof Error ? retryError : createError(String(retryError));
        reportError(retryErrorObj, { silent: true });
        toast.error(t('errors.retryFailed'));
      } finally {
        setErrorState(prevState => ({
          ...prevState,
          isRecovering: false,
        }));
      }
    },
    [errorState, mergedConfig, clearError, reportError, createError, t],
  );

  /**
   * Verificar si se puede reintentar
   */
  const canRetry = useMemo(() => {
    return Boolean(
      errorState.error?.retryable &&
        errorState.retryCount < mergedConfig.maxRetryCount &&
        !errorState.isRecovering,
    );
  }, [errorState, mergedConfig.maxRetryCount]);

  /**
   * Estadísticas computadas
   */
  const errorStats = useMemo(() => {
    const { errorHistory } = errorState;

    const errorsByType: Record<ErrorType, number> = {
      network: 0,
      validation: 0,
      authentication: 0,
      authorization: 0,
      api: 0,
      analysis: 0,
      timeout: 0,
      unknown: 0,
      boundary: 0,
      async: 0,
    };

    const errorsBySeverity: Record<ErrorSeverity, number> = {
      low: 0,
      medium: 0,
      high: 0,
      critical: 0,
    };

    let totalTimeBetweenErrors = 0;
    let lastErrorTime = 0;

    errorHistory.forEach(error => {
      if (error.type) errorsByType[error.type]++;
      if (error.severity) errorsBySeverity[error.severity]++;

      if (error.context?.timestamp) {
        if (lastErrorTime > 0) {
          totalTimeBetweenErrors += error.context.timestamp - lastErrorTime;
        }
        lastErrorTime = error.context.timestamp;
      }
    });

    const averageTimeBetweenErrors =
      errorHistory.length > 1 ? totalTimeBetweenErrors / (errorHistory.length - 1) : 0;

    return {
      totalErrors: errorHistory.length,
      errorsByType,
      errorsBySeverity,
      averageTimeBetweenErrors,
      lastErrorType: errorHistory[errorHistory.length - 1]?.type || null,
    };
  }, [errorState]);

  /**
   * Auto-recovery para ciertos tipos de errores
   */
  useEffect(() => {
    if (!mergedConfig.autoRecovery || !errorState.hasError || !errorState.error) {
      return;
    }

    const { error } = errorState;

    // Auto-recovery para errores de red después de un delay
    if (error.type === 'network' && canRetry) {
      const recoveryDelay = 5000 + errorState.retryCount * 2000; // 5s, 7s, 9s...

      const timeoutId = setTimeout(() => {
        retry();
      }, recoveryDelay);

      return () => clearTimeout(timeoutId);
    }
  }, [errorState, canRetry, retry, mergedConfig.autoRecovery]);

  /**
   * Manejar errores no capturados globalmente
   */
  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      event.preventDefault();
      const error =
        event.reason instanceof Error ? event.reason : createError(String(event.reason), 'async');

      reportError(error, {
        type: 'async',
        severity: 'high',
        context: { source: 'unhandledRejection' },
      });
    };

    const handleGlobalError = (event: ErrorEvent) => {
      const error = createError(event.message, 'boundary', {
        source: 'globalError',
        filename: event.filename,
        lineno: event.lineno,
        colno: event.colno,
      });

      reportError(error, {
        severity: 'critical',
        context: { source: 'globalError' },
      });
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleGlobalError);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleGlobalError);
    };
  }, [reportError, createError]);

  return {
    // Estado
    errorState,

    // Funciones principales
    reportError,
    clearError,
    clearErrorHistory,

    // Manejo async
    handleAsyncError,
    wrapAsyncFunction,

    // Recuperación
    retry,
    canRetry,

    // Utilidades
    classifyError,
    createError,

    // Estadísticas
    errorStats,
  };
};
