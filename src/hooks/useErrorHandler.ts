import { useState, useCallback } from 'react';

interface ErrorState {
  hasError: boolean;
  error: Error | null;
  errorBoundary: boolean;
}

interface UseErrorHandlerReturn {
  errorState: ErrorState;
  reportError: (_error: Error, _errorBoundary?: boolean) => void;
  clearError: () => void;
  handleAsyncError: <T>(_promise: Promise<T>) => Promise<T>;
}

export const useErrorHandler = (): UseErrorHandlerReturn => {
  const [errorState, setErrorState] = useState<ErrorState>({
    hasError: false,
    error: null,
    errorBoundary: false,
  });

  const reportError = useCallback((error: Error, errorBoundary = false) => {
    console.error('Error reported:', error);

    setErrorState({
      hasError: true,
      error,
      errorBoundary,
    });

    // Aquí podrías enviar el error a un servicio de logging
    // analytics.reportError(error);
  }, []);

  const clearError = useCallback(() => {
    setErrorState({
      hasError: false,
      error: null,
      errorBoundary: false,
    });
  }, []);

  const handleAsyncError = useCallback(
    async <T>(promise: Promise<T>): Promise<T> => {
      try {
        return await promise;
      } catch (error) {
        const errorObj = error instanceof Error ? error : new Error(String(error));
        reportError(errorObj);
        throw error;
      }
    },
    [reportError],
  );

  return {
    errorState,
    reportError,
    clearError,
    handleAsyncError,
  };
};
