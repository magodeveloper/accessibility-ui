/**
 * @fileoverview Punto de entrada principal de la aplicación React
 * @description Inicializa la aplicación React con manejo de errores robusto
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { App } from './App.tsx';
import { ErrorFallback } from './components/ErrorFallback.tsx';
import { initializeAuth } from './store/authStore.ts';

/**
 * Función principal para inicializar la aplicación
 */
const initializeApp = (): void => {
  const rootElement = document.getElementById('root');

  if (!rootElement) {
    throw new Error('Root element not found');
  }

  // Logging básico solo en desarrollo
  if (import.meta.env.DEV) {
    console.info('🚀 Inicializando AccessibilityApp...');
  }

  // 🔒 Inicializar sistema de autenticación (restaurar token desde sessionStorage)
  initializeAuth();

  const root = createRoot(rootElement);

  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  );

  if (import.meta.env.DEV) {
    console.info('✅ Aplicación inicializada correctamente');
  }
};

/**
 * Renderizar componente de error en caso de fallo crítico
 */
const renderErrorFallback = (error: unknown): void => {
  console.error('❌ Error al inicializar la aplicación:', error);

  const rootElement = document.getElementById('root');
  if (!rootElement) return;

  const root = createRoot(rootElement);
  root.render(<ErrorFallback />);
};

// Inicializar aplicación con manejo de errores robusto
try {
  initializeApp();
} catch (error) {
  renderErrorFallback(error);
}
