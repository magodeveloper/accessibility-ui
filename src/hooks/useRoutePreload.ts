import { useCallback, useEffect, useRef } from 'react';

// Cache para evitar múltiples preloads del mismo componente
const preloadCache = new Set<string>();

// Definir las funciones de preload para cada ruta
const routePreloaders = {
  '/info': () => import('@/features/info/pages/InfoPage'),
  '/help': () => import('@/features/help/pages/HelpPage'),
  '/home': () => import('../features/home/pages/HomePage'),
  '/login': () => import('@/features/auth/pages/LoginPage'),
  '/register': () => import('@/features/auth/pages/RegisterPage'),
  '/history': () => import('@/features/history/pages/HistoryPage'),
  '/settings': () => import('@/features/auth/pages/PreferencePage'),
  '/analytics': () => import('@/features/analysis/pages/AnalysisPage'),
  '/dashboard': () => import('@/features/dashboard/pages/DashboardPage'),
  '/wcag': () => import('@/features/wcag/pages/WcagCriteriaPage'),
  '/forgot-password': () => import('@/features/auth/pages/ForgotPasswordPage'),
  '/reset-password': () => import('@/features/auth/pages/ResetPasswordPage'),
} as const;

type RouteKey = keyof typeof routePreloaders;

interface UseRoutePreloadOptions {
  /** Precargar rutas cuando el navegador esté idle */
  preloadOnIdle?: boolean;
  /** Rutas prioritarias para precargar primero */
  priorityRoutes?: RouteKey[];
  /** Delay antes de precargar (ms) */
  delay?: number;
  /** Habilitar logs de debug */
  enableLogs?: boolean;
}

const DEFAULT_PRIORITY_ROUTES: RouteKey[] = ['/dashboard', '/home', '/info'];
const isDev = import.meta.env.DEV;

const handlePreloadSuccess = (route: string, enableLogs: boolean) => {
  if (enableLogs) {
    console.log(`✅ Preloaded ${route}`);
  }
};

const handlePreloadError = (route: string, error: unknown) => {
  preloadCache.delete(route); // Permitir reintento
  console.warn(`❌ Failed to preload ${route}:`, error);
};

const executePreload = (route: RouteKey, enableLogs: boolean) => {
  const preloader = routePreloaders[route];
  if (!preloader) return;

  preloadCache.add(route);
  const loadPromise = preloader();
  loadPromise
    .then(() => handlePreloadSuccess(route, enableLogs))
    .catch(error => handlePreloadError(route, error));
};

export const useRoutePreload = (options: UseRoutePreloadOptions = {}) => {
  const {
    preloadOnIdle = true,
    priorityRoutes = DEFAULT_PRIORITY_ROUTES,
    delay = 1000,
    enableLogs = isDev,
  } = options;

  const timeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!preloadOnIdle) return;

    const preloadPriorityRoutes = () => {
      if (enableLogs) {
        console.log('🔄 Preloading priority routes:', priorityRoutes);
      }

      priorityRoutes.forEach(route => {
        if (preloadCache.has(route)) {
          if (enableLogs) {
            console.log(`⏭️ Skipping ${route} (already preloaded)`);
          }
          return;
        }

        executePreload(route, enableLogs);
      });
    };

    // Usar requestIdleCallback si está disponible, sino setTimeout
    if ('requestIdleCallback' in window) {
      const idleId = requestIdleCallback(preloadPriorityRoutes, { timeout: 2000 });
      return () => cancelIdleCallback(idleId);
    }

    timeoutRef.current = setTimeout(preloadPriorityRoutes, delay) as unknown as number;
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [preloadOnIdle, priorityRoutes, delay, enableLogs]);

  // Función optimizada para precargar una ruta específica
  const preloadRoute = useCallback(
    (route: string) => {
      // Verificar si ya está en caché
      if (preloadCache.has(route)) {
        if (enableLogs) {
          console.log(`⏭️ Route ${route} already preloaded`);
        }
        return Promise.resolve();
      }

      const preloader = routePreloaders[route as RouteKey];
      if (!preloader) {
        console.warn(`⚠️ No preloader found for route: ${route}`);
        return Promise.reject(new Error(`No preloader for ${route}`));
      }

      preloadCache.add(route);

      return preloader()
        .then(module => {
          if (enableLogs) {
            console.log(`✅ Successfully preloaded ${route}`);
          }
          return module;
        })
        .catch(error => {
          preloadCache.delete(route); // Permitir reintento en caso de error
          console.warn(`❌ Failed to preload ${route}:`, error);
          throw error;
        });
    },
    [enableLogs],
  );

  // Event handlers optimizados para precargar al hover/focus
  const createPreloadOnHover = useCallback(
    (route: string) => {
      let hoverTimeout: number | undefined;

      return {
        onMouseEnter: () => {
          // Pequeño delay para evitar preloads innecesarios en hover rápido
          hoverTimeout = window.setTimeout(() => {
            preloadRoute(route);
          }, 100);
        },
        onMouseLeave: () => {
          if (hoverTimeout) {
            clearTimeout(hoverTimeout);
          }
        },
        onFocus: () => preloadRoute(route),
      };
    },
    [preloadRoute],
  );

  // Función para limpiar el cache manualmente
  const clearCache = useCallback(() => {
    preloadCache.clear();
    if (enableLogs) {
      console.log('🗑️ Preload cache cleared');
    }
  }, [enableLogs]);

  // Función para verificar si una ruta está precargada
  const isPreloaded = useCallback((route: string) => {
    return preloadCache.has(route);
  }, []);

  // Función para precargar múltiples rutas
  const preloadRoutes = useCallback(
    async (routes: string[]) => {
      const promises = routes.map(route => preloadRoute(route));
      return Promise.allSettled(promises);
    },
    [preloadRoute],
  );

  return {
    preloadRoute,
    preloadRoutes,
    createPreloadOnHover,
    clearCache,
    isPreloaded,
    availableRoutes: Object.keys(routePreloaders) as RouteKey[],
  };
};
