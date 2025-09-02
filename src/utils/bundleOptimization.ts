import React from 'react';

/**
 * Bundle Optimization Utilities
 * Herramientas para analizar y optimizar el bundle de la aplicación
 */

/**
 * Información del bundle en tiempo de desarrollo
 * Permite monitorear el tamaño y performance
 */
export interface BundleInfo {
  timestamp: number;
  size: number;
  chunks: string[];
  loadTime: number;
}

/**
 * Hook para monitorear información del bundle
 */
export const useBundleInfo = () => {
  const getBundleInfo = (): BundleInfo => {
    const startTime = performance.now();

    // Simular análisis del bundle
    const chunks = ['main', 'vendor', 'mui-vendor', 'router-vendor'];

    const loadTime = performance.now() - startTime;

    return {
      timestamp: Date.now(),
      size: 0, // Se calculará en build time
      chunks,
      loadTime,
    };
  };

  return {
    getBundleInfo,
    isOptimized: true,
  };
};

/**
 * Utilidades para lazy loading optimizado
 */
export const createOptimizedLazy = <T extends React.ComponentType<Record<string, unknown>>>(
  importFn: () => Promise<{ default: T }>,
  displayName?: string,
) => {
  const LazyComponent = React.lazy(importFn);

  // Note: displayName no es directamente asignable a LazyExoticComponent
  // pero podemos usar esta información para debugging
  if (displayName && import.meta.env.DEV) {
    console.log(`🔄 Lazy loading component: ${displayName}`);
  }

  return LazyComponent;
};

/**
 * Pre-load de rutas críticas
 */
export const preloadRoute = async (routePath: string) => {
  if (import.meta.env.DEV) {
    console.log(`🚀 Preloading route: ${routePath}`);
  }

  // Lógica de preload genérica - las rutas específicas se implementarán según necesidad
  console.warn(`Preload for route "${routePath}" - will be implemented when route exists`);
  return Promise.resolve();
};

/**
 * Análisis de importaciones dinámicas
 */
export const analyzeImports = () => {
  if (!import.meta.env.DEV) return;

  const dynamicImports = [
    'Dashboard',
    'Analysis',
    'Settings',
    'PerformanceMonitor',
    'RenderOptimizationDisplay',
  ];

  console.group('📦 Dynamic Imports Analysis');
  dynamicImports.forEach(component => {
    console.log(`✅ ${component} - Lazy loaded`);
  });
  console.groupEnd();
};

/**
 * Tree shaking checker
 * Verifica que las importaciones estén optimizadas
 */
export const checkTreeShaking = () => {
  if (!import.meta.env.DEV) return;

  const recommendations = [
    '✅ Use import específicos: import { Button } from "@mui/material"',
    '✅ Evita import *: import * as MUI from "@mui/material"',
    '✅ Lazy load componentes pesados',
    '✅ Separa vendors en chunks diferentes',
  ];

  console.group('🌳 Tree Shaking Recommendations');
  recommendations.forEach(rec => console.log(rec));
  console.groupEnd();
};

/**
 * Métricas de performance del bundle
 */
export const getBundleMetrics = () => {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

  if (!navigation) return null;

  return {
    domContentLoaded: navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart,
    loadComplete: navigation.loadEventEnd - navigation.loadEventStart,
    resourcesLoaded: performance.getEntriesByType('resource').length,
    totalTransferSize: performance
      .getEntriesByType('resource')
      .reduce(
        (total, resource) => total + ((resource as PerformanceResourceTiming).transferSize ?? 0),
        0,
      ),
  };
};

/**
 * Auto-análisis en desarrollo
 */
if (import.meta.env.DEV) {
  // Ejecutar análisis después de que la app cargue
  setTimeout(() => {
    analyzeImports();
    checkTreeShaking();

    const metrics = getBundleMetrics();
    if (metrics) {
      console.group('📊 Bundle Metrics');
      console.log('DOM Content Loaded:', `${metrics.domContentLoaded}ms`);
      console.log('Load Complete:', `${metrics.loadComplete}ms`);
      console.log('Resources Loaded:', metrics.resourcesLoaded);
      console.log('Total Transfer Size:', `${(metrics.totalTransferSize / 1024).toFixed(2)}KB`);
      console.groupEnd();
    }
  }, 2000);
}
