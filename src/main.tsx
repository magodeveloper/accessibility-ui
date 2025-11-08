/**
 * @fileoverview Punto de entrada principal de la aplicación React
 * @description Inicializa la aplicación React con manejo de errores básico
 * @author AccessibilityApp Team
 * @version 2.0.0 - Simplificado
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AppWithProviders } from './AppWithProviders.tsx';
import { initializeAuth } from './store/authStore.ts';

/**
 * Función principal simplificada para inicializar la aplicación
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
      <AppWithProviders />
    </StrictMode>,
  );

  if (import.meta.env.DEV) {
    console.info('✅ Aplicación inicializada correctamente');
  }
};

// Inicializar aplicación con manejo de errores básico
try {
  initializeApp();
} catch (error) {
  console.error('❌ Error al inicializar la aplicación:', error);

  // Mostrar mensaje de error básico al usuario
  document.body.innerHTML = `
    <div style="
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      text-align: center;
      padding: 20px;
    ">
      <h1 style="color: #d32f2f; margin-bottom: 16px;">Error al cargar la aplicación</h1>
      <p>Ocurrió un error al inicializar la aplicación. Intenta recargar la página.</p>
      <button 
        onclick="window.location.reload()" 
        style="
          margin-top: 20px;
          padding: 12px 24px;
          background-color: #1976d2;
          color: white;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 16px;
        "
      >
        Recargar Página
      </button>
    </div>
  `;
}
