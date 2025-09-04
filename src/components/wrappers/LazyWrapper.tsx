import React, { Suspense, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import ErrorBoundary from '../ui/ErrorBoundary';
import ErrorFallback from '../ui/ErrorFallback';
import { Loading } from '../ui/Loading';

interface LazyWrapperProps {
  children: React.ReactNode;
  minimal?: boolean;
  /** Mensaje personalizado para Loading */
  loadingMessage?: string;
  /** Clave de traducción para el mensaje de loading */
  loadingMessageKey?: string;
  /** Título personalizado para errores */
  errorTitle?: string;
  /** Mensaje personalizado para errores */
  errorMessage?: string;
  /** Clave de traducción para el título de error */
  errorTitleKey?: string;
  /** Clave de traducción para el mensaje de error */
  errorMessageKey?: string;
  /** Callback cuando ocurre un error */
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
  /** Mostrar información de debug */
  showDebugInfo?: boolean;
  /** Fallback personalizado para ErrorBoundary */
  errorFallback?: React.ReactNode;
  /** Fallback personalizado para Suspense */
  loadingFallback?: React.ReactNode;
}

const LazyWrapper = React.memo<LazyWrapperProps>(
  ({
    children,
    minimal = false,
    loadingMessage,
    loadingMessageKey,
    errorTitle,
    errorMessage,
    errorTitleKey,
    errorMessageKey,
    onError,
    showDebugInfo,
    errorFallback,
    loadingFallback,
  }) => {
    const { t } = useTranslation();

    // Resolver mensaje de loading con traducción
    const resolvedLoadingMessage = useMemo(() => {
      if (loadingMessageKey) {
        return t(loadingMessageKey);
      }
      if (loadingMessage) {
        return loadingMessage;
      }
      return t('lazyWrapper.defaultLoading', 'Cargando página...');
    }, [t, loadingMessageKey, loadingMessage]);

    // Componente de loading memoizado
    const loadingComponent = useMemo(() => {
      if (loadingFallback) {
        return loadingFallback;
      }
      return <Loading messageKey={loadingMessageKey} message={resolvedLoadingMessage} />;
    }, [loadingFallback, loadingMessageKey, resolvedLoadingMessage]);

    // Componente de error memoizado
    const errorComponent = useMemo(() => {
      if (errorFallback) {
        return errorFallback;
      }
      return (
        <ErrorFallback
          minimal={minimal}
          titleKey={errorTitleKey}
          messageKey={errorMessageKey}
          customTitle={errorTitle}
          customMessage={errorMessage}
        />
      );
    }, [errorFallback, minimal, errorTitleKey, errorMessageKey, errorTitle, errorMessage]);

    return (
      <ErrorBoundary
        fallback={errorComponent}
        onError={onError}
        showDebugInfo={showDebugInfo}
        titleKey={errorTitleKey}
        messageKey={errorMessageKey}
        errorTitle={errorTitle}
        errorMessage={errorMessage}
      >
        <Suspense fallback={loadingComponent}>{children}</Suspense>
      </ErrorBoundary>
    );
  },
);

LazyWrapper.displayName = 'LazyWrapper';

export default LazyWrapper;
