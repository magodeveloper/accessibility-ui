import React, { Suspense } from 'react';

import ErrorBoundary from '../ui/ErrorBoundary';
import ErrorFallback from '../ui/ErrorFallback';
import { Loading } from '../ui/Loading';

interface LazyWrapperProps {
  children: React.ReactNode;
  minimal?: boolean;
}

const LazyWrapper = React.memo(({ children, minimal = false }: LazyWrapperProps) => {
  return (
    <ErrorBoundary fallback={<ErrorFallback minimal={minimal} />}>
      <Suspense fallback={<Loading message="Cargando página..." />}>{children}</Suspense>
    </ErrorBoundary>
  );
});

LazyWrapper.displayName = 'LazyWrapper';

export default LazyWrapper;
