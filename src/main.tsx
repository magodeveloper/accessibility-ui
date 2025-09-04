/**
 * @fileoverview Punto de entrada principal de la aplicación React
 * @description Inicializa la aplicación React con React 18, StrictMode habilitado,
 * manejo robusto de errores e internacionalización. Configura el renderizado en el elemento DOM root.
 *
 * @author AccessibilityApp Team
 * @version 2.0.0
 * @since 1.0.0
 */

import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import type { Root } from 'react-dom/client';

import { AppWithProviders } from './AppWithProviders.tsx';
import { IntegratedAppWithProviders } from './IntegratedAppWithProviders.tsx';
import { SimpleAppWithProviders } from './SimpleAppWithProviders.tsx';

// ===============================
// CONFIGURACIÓN DE INTERNACIONALIZACIÓN
// ===============================

/**
 * Tipo para los idiomas soportados en la página de error
 */
type SupportedLanguage = 'es' | 'en';

/**
 * Traducciones para la página de error de inicialización
 * Solo incluye las traducciones esenciales para cuando falla la aplicación principal
 */
const TRANSLATIONS = {
  es: {
    appLoadError: 'Error al cargar la aplicación',
    appLoadErrorDescription: 'Lo sentimos, ha ocurrido un error al inicializar la aplicación.',
    technicalDetails: 'Detalles técnicos (para desarrolladores)',
    reloadButton: 'Recargar página',
    initializingApp: 'Inicializando aplicación AccessibilityApp...',
    appInitialized: 'Aplicación inicializada correctamente',
    initError: 'Error al inicializar la aplicación:',
    rootNotFound: `Error crítico: No se encontró el elemento DOM con id="root". Verifique que el archivo HTML contenga <div id="root"></div>`,
    renderFailed: 'Error al renderizar la aplicación. Verifique la consola para más detalles.',
  },
  en: {
    appLoadError: 'Application Load Error',
    appLoadErrorDescription: 'Sorry, an error occurred while initializing the application.',
    technicalDetails: 'Technical Details (for developers)',
    reloadButton: 'Reload Page',
    initializingApp: 'Initializing AccessibilityApp application...',
    appInitialized: 'Application initialized successfully',
    initError: 'Error initializing application:',
    rootNotFound: `Critical error: DOM element with id="root" not found. Verify that the HTML file contains <div id="root"></div>`,
    renderFailed: 'Error rendering the application. Check console for more details.',
  },
} as const;

/**
 * Detecta el idioma preferido del usuario para la página de error
 * Utiliza localStorage, navegador y fallback a español
 *
 * @returns El código de idioma detectado
 */
const detectLanguage = (): SupportedLanguage => {
  try {
    // 1. Intentar obtener de localStorage (preferencia guardada)
    const storedLang = localStorage.getItem('i18nextLng');
    if (storedLang && (storedLang === 'es' || storedLang === 'en')) {
      return storedLang;
    }

    // 2. Intentar obtener del navegador
    const browserLang = navigator.language.toLowerCase();
    if (browserLang.startsWith('en')) return 'en';
    if (browserLang.startsWith('es')) return 'es';

    // 3. Fallback a español
    return 'es';
  } catch {
    // En caso de error, usar español como fallback
    return 'es';
  }
};

/**
 * Obtiene las traducciones para el idioma actual
 *
 * @returns Objeto con las traducciones del idioma detectado
 */
const getTranslations = () => {
  const currentLang = detectLanguage();
  return TRANSLATIONS[currentLang];
};

// ===============================
// CONFIGURACIÓN DE LA APLICACIÓN
// ===============================

/**
 * ID del elemento DOM donde se montará la aplicación React
 */
const ROOT_ELEMENT_ID = 'root' as const;

// ===============================
// INICIALIZACIÓN DE LA APLICACIÓN
// ===============================

/**
 * Función principal para inicializar y renderizar la aplicación
 * Maneja errores de forma robusta y proporciona logging útil para desarrollo
 *
 * @throws {Error} Si no se encuentra el elemento root en el DOM
 */
const initializeApp = (): void => {
  // Obtener traducciones para el idioma actual
  const t = getTranslations();

  try {
    // Buscar el elemento root en el DOM
    const rootElement = document.getElementById(ROOT_ELEMENT_ID);

    // Validación estricta del elemento root
    if (!rootElement) {
      console.error(t.rootNotFound);
      throw new Error(t.rootNotFound);
    }

    // Logging para desarrollo
    if (import.meta.env.MODE === 'development') {
      console.info('🚀', t.initializingApp);
      console.info('📦 React Version:', import.meta.env.MODE);
      console.info('🎯 Root Element:', rootElement);
    }

    // Crear root de React 18 con configuración optimizada
    const root: Root = createRoot(rootElement, {
      // Configuraciones opcionales para React 18
      // identifierPrefix: 'accessibility-app', // Para múltiples apps en la misma página
    });

    // Renderizar la aplicación con StrictMode para detección de problemas
    root.render(
      <StrictMode>
        <IntegratedAppWithProviders />
      </StrictMode>,
    );

    // Logging de éxito en desarrollo
    if (import.meta.env.MODE === 'development') {
      console.info('✅', t.appInitialized);
    }
  } catch (error) {
    // Manejo de errores robusto
    console.error('❌', t.initError, error);

    // En desarrollo, mostrar error más detallado
    if (import.meta.env.MODE === 'development') {
      console.error('Stack trace:', error instanceof Error ? error.stack : 'No stack available');
    }

    // Mostrar mensaje de error al usuario si es posible
    const body = document.querySelector('body');
    if (body) {
      body.innerHTML = `
        <div style="
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100vh;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          background-color: #f5f5f5;
          color: #333;
          text-align: center;
          padding: 20px;
        ">
          <h1 style="color: #d32f2f; margin-bottom: 16px;">
            ${t.appLoadError}
          </h1>
          <p style="max-width: 600px; line-height: 1.5; margin-bottom: 16px;">
            ${t.appLoadErrorDescription}
          </p>
          <details style="margin-top: 20px;">
            <summary style="cursor: pointer; font-weight: bold;">
              ${t.technicalDetails}
            </summary>
            <pre style="
              background-color: #fff;
              border: 1px solid #ddd;
              border-radius: 4px;
              padding: 10px;
              margin-top: 10px;
              text-align: left;
              font-size: 12px;
              overflow-x: auto;
            ">${error instanceof Error ? error.message : String(error)}</pre>
          </details>
          <button 
            onclick="window.location.reload()" 
            style="
              margin-top: 20px;
              padding: 8px 16px;
              background-color: #1976d2;
              color: white;
              border: none;
              border-radius: 4px;
              cursor: pointer;
              font-size: 14px;
            "
          >
            ${t.reloadButton}
          </button>
        </div>
      `;
    }

    // Re-throw para que el error sea visible en herramientas de monitoreo
    throw error;
  }
};

// ===============================
// EJECUCIÓN
// ===============================

// Inicializar la aplicación
initializeApp();
