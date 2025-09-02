import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AppWithProviders } from './AppWithProviders.tsx';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('No se encontró el elemento root en el DOM');
}

createRoot(rootElement).render(
  <StrictMode>
    <AppWithProviders />
  </StrictMode>,
);
