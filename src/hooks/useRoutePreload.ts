import { useEffect } from 'react';

// Definir las funciones de preload para cada ruta
const routePreloaders = {
  '/info': () => import('@/features/info/pages/InfoPage'),
  '/help': () => import('@/features/help/pages/HelpPage'),
  '/home': () => import('../features/home/pages/HomePage'),
  '/login': () => import('@/features/auth/pages/LoginPage'),
  '/register': () => import('@/features/auth/pages/RegisterPage'),
  '/history': () => import('@/features/history/pages/HistoryPage'),
  '/settings': () => import('@/features/auth/pages/PreferencePage'),
  '/analytics': () => import('@/features/analysis/pages/AnalyticsPage'),
  '/dashboard': () => import('@/features/dashboard/pages/DashboardPage'),
  '/wcag': () => import('@/features/wcag/pages/WcagCriteriaPage'),
  '/forgot-password': () => import('@/features/auth/pages/ForgotPasswordPage'),
  '/reset-password': () => import('@/features/auth/pages/ResetPasswordPage'),
};

interface UseRoutePreloadOptions {
  preloadOnIdle?: boolean;
  preloadOnHover?: boolean;
  priorityRoutes?: string[];
}

export const useRoutePreload = (options: UseRoutePreloadOptions = {}) => {
  const { preloadOnIdle = true, priorityRoutes = ['/dashboard', '/home', '/info'] } = options;

  useEffect(() => {
    if (!preloadOnIdle) return;

    // Precargar rutas prioritarias cuando el navegador esté idle
    const preloadPriorityRoutes = () => {
      priorityRoutes.forEach(route => {
        if (routePreloaders[route as keyof typeof routePreloaders]) {
          routePreloaders[route as keyof typeof routePreloaders]().catch(error =>
            console.warn(`Failed to preload ${route}:`, error),
          );
        }
      });
    };

    // Usar requestIdleCallback si está disponible, sino setTimeout
    if ('requestIdleCallback' in window) {
      requestIdleCallback(preloadPriorityRoutes, { timeout: 2000 });
    } else {
      const timeoutId = setTimeout(preloadPriorityRoutes, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [preloadOnIdle, priorityRoutes]);

  // Función para precargar una ruta específica
  const preloadRoute = (route: string) => {
    const preloader = routePreloaders[route as keyof typeof routePreloaders];
    if (preloader) {
      preloader().catch(error => console.warn(`Failed to preload ${route}:`, error));
    }
  };

  // Event handlers para precargar al hover
  const createPreloadOnHover = (route: string) => ({
    onMouseEnter: () => preloadRoute(route),
    onFocus: () => preloadRoute(route),
  });

  return {
    preloadRoute,
    createPreloadOnHover,
  };
};
