/**
 * @fileoverview Hook personalizado para precarga optimizada de rutas
 * @module hooks/useRoutePreload
 * @description
 * Hook de React que proporciona funcionalidad avanzada de precarga de componentes
 * de rutas para mejorar el rendimiento y la experiencia de usuario mediante lazy loading
 * inteligente con estrategias de carga diferida.
 *
 * @version 1.0.0
 * @since 1.0.0
 *
 * @author AccessibilityApp Team
 * @see {@link https://developer.mozilla.org/en-US/docs/Web/API/Window/requestIdleCallback}
 *
 * @features
 * **Precarga Inteligente:**
 * - Precarga automática en idle time del navegador
 * - Precarga bajo demanda (hover, focus, programática)
 * - Sistema de prioridades para rutas críticas
 * - Cache interno para evitar precargas duplicadas
 * - Manejo robusto de errores con reintentos
 *
 * **Estrategias de Precarga:**
 * - **On Idle**: Usa requestIdleCallback o setTimeout como fallback
 * - **On Hover**: Precarga al pasar el mouse con delay anti-bounce
 * - **On Focus**: Precarga inmediata al recibir focus
 * - **Programática**: Control manual mediante API pública
 *
 * **Optimizaciones:**
 * - Cache compartido entre instancias del hook
 * - Cleanup automático de timeouts y callbacks
 * - Verificación de rutas ya precargadas
 * - Promise-based API para control async
 *
 * @performance
 * - Reduce tiempo de navegación inicial en rutas precargadas
 * - Usa recursos del navegador cuando está idle
 * - Evita bloquear la UI principal
 * - Permite precargar múltiples rutas en paralelo
 *
 * @architecture
 * ```
 * useRoutePreload
 * ├── Cache Global (Set<string>)
 * ├── Route Preloaders (lazy imports)
 * ├── Preload Strategies
 * │   ├── Automatic (useEffect + requestIdleCallback)
 * │   ├── On Hover (event handlers)
 * │   └── Manual (API methods)
 * └── Public API
 *     ├── preloadRoute()
 *     ├── preloadRoutes()
 *     ├── createPreloadOnHover()
 *     ├── clearCache()
 *     ├── isPreloaded()
 *     └── availableRoutes
 *
 * @options UseRoutePreloadOptions
 * @property {boolean} [preloadOnIdle=true] - Habilitar precarga automática en idle
 * @property {RouteKey[]} [priorityRoutes=['/dashboard', '/info']] - Rutas prioritarias
 * @property {number} [delay=1000] - Delay antes de precarga automática (ms)
 * @property {boolean} [enableLogs=import.meta.env.DEV] - Habilitar logging (solo DEV)
 *
 * @returns {UseRoutePreloadReturn} API pública del hook
 * @property {Function} preloadRoute - Precargar una ruta específica
 * @property {Function} preloadRoutes - Precargar múltiples rutas
 * @property {Function} createPreloadOnHover - Crear handlers para hover/focus
 * @property {Function} clearCache - Limpiar cache de precargas
 * @property {Function} isPreloaded - Verificar si ruta está precargada
 * @property {RouteKey[]} availableRoutes - Lista de rutas disponibles
 *
 * @routes Rutas configuradas para precarga
 * - /info - Página de información
 * - /help - Página de ayuda
 * - /login - Inicio de sesión
 * - /register - Registro de usuario
 * - /history - Historial de análisis
 * - /analysis - Nueva análisis
 * - /settings - Preferencias de usuario
 * - /dashboard - Panel principal
 * - /wcag - Criterios WCAG
 * - /forgot-password - Recuperar contraseña
 * - /reset-password - Resetear contraseña
 *
 * @notes
 * - El cache es compartido globalmente entre todas las instancias
 * - Los logs solo se muestran si `enableLogs=true` (por defecto solo en DEV)
 * - Los errores de precarga no afectan la navegación normal
 * - Se puede limpiar el cache manualmente con `clearCache()`
 * - Usa `isPreloaded()` para verificar estado antes de precargar
 *
 * @i18n
 * Este hook es técnico y no muestra mensajes al usuario.
 * Los logs de debug son solo para desarrollo.
 *
 */

import { useCallback, useEffect, useRef } from 'react';

// Cache para evitar múltiples preloads del mismo componente
const preloadCache = new Set<string>();

// Definir las funciones de preload para cada ruta
const routePreloaders = {
  '/info': () => import('@/views/Info'),
  '/help': () => import('@/views/Help'),
  '/login': () => import('@/views/Login'),
  '/register': () => import('@/views/Register'),
  '/history': () => import('@/views/History'),
  '/analysis': () => import('@/views/Analysis'),
  '/preferences': () => import('@/views/Preferences'),
  '/dashboard': () => import('@/views/Dashboard'),
  '/wcag': () => import('@/views/WcagCriteria'),
  '/forgotpassword': () => import('@/views/ForgotPassword'),
  '/resetpassword': () => import('@/views/ResetPassword'),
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

const DEFAULT_PRIORITY_ROUTES: RouteKey[] = ['/dashboard', '/info'];
const isDev = import.meta.env.DEV;

const handlePreloadSuccess = (route: string, enableLogs: boolean) => {
  if (enableLogs) {
    console.log(`✅ Preloaded ${route}`);
  }
};

const handlePreloadError = (route: string, error: unknown, enableLogs: boolean) => {
  preloadCache.delete(route); // Permitir reintento
  if (enableLogs) {
    console.warn(`❌ Failed to preload ${route}:`, error);
  }
};

const executePreload = (route: RouteKey, enableLogs: boolean) => {
  const preloader = routePreloaders[route];
  if (!preloader) return;

  preloadCache.add(route);
  const loadPromise = preloader();
  loadPromise
    .then(() => handlePreloadSuccess(route, enableLogs))
    .catch(error => handlePreloadError(route, error, enableLogs));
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

      for (const route of priorityRoutes) {
        if (preloadCache.has(route)) {
          if (enableLogs) {
            console.log(`⏭️ Skipping ${route} (already preloaded)`);
          }
          continue;
        }

        executePreload(route, enableLogs);
      }
    };

    // Usar requestIdleCallback si está disponible, sino setTimeout
    if ('requestIdleCallback' in globalThis.window) {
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
        if (enableLogs) {
          console.warn(`⚠️ No preloader found for route: ${route}`);
        }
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
          if (enableLogs) {
            console.warn(`❌ Failed to preload ${route}:`, error);
          }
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
          hoverTimeout = globalThis.window.setTimeout(() => {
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
