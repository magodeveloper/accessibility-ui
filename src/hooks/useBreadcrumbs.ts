/**
 * @fileoverview Hook personalizado para gestión avanzada de breadcrumbs (migas de pan)
 * @module hooks/useBreadcrumbs
 * @description
 * Hook de React que proporciona funcionalidad completa para breadcrumbs con:
 * - Generación automática basada en rutas
 * - Breadcrumbs dinámicos programáticos
 * - Integración con react-router-dom y react-i18next
 * - Cache de iconos para optimización de rendimiento
 * - Navegación inteligente con historial
 * - Precarga de iconos comunes
 *
 * @version 1.0.0
 * @since 1.0.0
 *
 * @author AccessibilityApp Team
 * @see {@link https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/}
 *
 * @features
 * **Breadcrumbs Automáticos:**
 * - Generación basada en pathname actual
 * - Configuración centralizada de rutas (ROUTE_CONFIG)
 * - Iconos Material-UI con lazy loading
 * - Traducción automática de labels
 * - Fallback para rutas no configuradas
 *
 * **Breadcrumbs Dinámicos:**
 * - Agregar breadcrumbs programáticamente
 * - Establecer conjunto completo de breadcrumbs
 * - Remover breadcrumbs individuales
 * - Limpiar todos los dinámicos
 * - Metadatos personalizados por breadcrumb
 *
 * **Navegación Inteligente:**
 * - 3 modos: 'auto', 'manual', 'disabled'
 * - Historial de navegación (últimas 10 rutas)
 * - Navegación con state y replace options
 * - Verificación de rutas disponibles
 *
 * **Optimizaciones:**
 * - Cache de iconos cargados
 * - Lazy loading de iconos Material-UI
 * - Precarga de iconos comunes
 * - Control de máximo de items
 * - Cache opcional de breadcrumbs dinámicos
 *
 * @architecture
 * ```
 * useBreadcrumbs
 * ├── ROUTE_CONFIG (11 rutas configuradas)
 * ├── Icon Cache System
 * │   ├── Lazy Imports (12 iconos MUI)
 * │   ├── Load & Cache Icon
 * │   └── Preload Common Icons
 * ├── Breadcrumb Generation
 * │   ├── Auto from pathname
 * │   ├── Dynamic additions
 * │   └── Combined & Sliced
 * ├── Navigation System
 * │   ├── Navigate to Breadcrumb
 * │   ├── Navigation History (max 10)
 * │   └── Mode Control
 * └── Public API (14 exports)
 *
 * @options BreadcrumbsConfig
 * @property {boolean} [includeHome=true] - Incluir breadcrumb "Home" automáticamente
 * @property {number} [maxItems=5] - Máximo número de breadcrumbs a mostrar
 * @property {string} [navigationMode='auto'] - Modo de navegación ('auto' | 'manual' | 'disabled')
 * @property {string} [separator] - Separador visual (no usado internamente, para referencia)
 * @property {boolean} [allowDynamic=true] - Permitir breadcrumbs dinámicos programáticos
 * @property {boolean} [enableCache=true] - Cache de breadcrumbs dinámicos entre navegaciones
 *
 * @returns {UseBreadcrumbsReturn} API pública del hook
 *
 * @property {BreadcrumbItem[]} breadcrumbItems - Array de breadcrumbs actual
 * @property {Function} addBreadcrumb - Agregar breadcrumb dinámico
 * @property {Function} setBreadcrumbs - Establecer array completo de dinámicos
 * @property {Function} removeBreadcrumb - Remover breadcrumb por ID
 * @property {Function} clearDynamicBreadcrumbs - Limpiar todos los dinámicos
 * @property {Function} navigateToBreadcrumb - Navegar a breadcrumb con historial
 * @property {Function} getBreadcrumbByPath - Obtener breadcrumb por path
 * @property {Function} getBreadcrumbsForRoute - Obtener breadcrumbs para ruta específica
 * @property {Function} hasRouteBreadcrumb - Verificar si ruta tiene config
 * @property {Object} breadcrumbState - Estado computado del sistema
 * @property {string[]} breadcrumbHistory - Historial de navegación (últimas 10)
 * @property {BreadcrumbsConfig} config - Configuración activa
 *
 * @routes Rutas configuradas (ROUTE_CONFIG)
 * | Ruta | Label | Icon | Parent | Enabled |
 * |------|-------|------|--------|---------|
 * | / | dashboard.title | Dashboard | - | ✓ |
 * | /dashboard | dashboard.title | Dashboard | - | ✓ |
 * | /settings | settings.title | Settings | - | ✓ |
 * | /preferences | preferences.title | Settings | /settings | ✓ |
 * | /history | history.title | History | - | ✓ |
 * | /help | help.title | Help | - | ✓ |
 * | /info | info.title | Info | - | ✓ |
 * | /analysis | analysis.title | BarChart | - | ✓ |
 * | /wcag | wcag.title | Checklist | - | ✓ |
 * | /login | auth.login | Login | - | ✗ |
 * | /register | auth.register | PersonAdd | - | ✗ |
 * | /forgotpassword | auth.forgotPassword | AccountCircle | - | ✗ |
 * | /resetpassword | auth.resetPassword | AccountCircle | - | ✗ |
 *
 * @icons Iconos Material-UI disponibles (lazy loading)
 * - AccountCircle - Cuenta de usuario
 * - BarChart - Análisis estadísticos
 * - Checklist - Criterios WCAG
 * - Dashboard - Panel principal
 * - Help - Ayuda
 * - History - Historial
 * - Home - Inicio (precargado)
 * - Info - Información
 * - Login - Inicio de sesión
 * - PersonAdd - Registro
 * - Preferences - Configuración (precargado)
 * - Folder - Fallback genérico
 * - Article - Documentos
 *
 * @i18n Traducciones requeridas
 * **breadcrumbs.home** - Label para breadcrumb Home
 * **breadcrumbs.navigation** - Aria-label para navegación
 * **breadcrumbs.navigateTo** - Template con {{page}}
 *
 * Además, se requieren traducciones para todos los labels en ROUTE_CONFIG:
 * - dashboard.title, settings.title, preferences.title, etc.
 *
 * @performance
 * - Lazy loading de iconos (solo se cargan cuando se usan)
 * - Cache de iconos en memoria (evita reimportaciones)
 * - Precarga de iconos comunes al montar
 * - useEffect para operaciones async (no bloquea render)
 * - useMemo para estado computado
 * - useCallback para funciones estables
 *
 * @accessibility
 * - Compatible con ARIA breadcrumb pattern
 * - Uso de aria-label en navegación
 * - Breadcrumb actual marcado como disabled
 * - Soporte para navegación por teclado (implementación del consumidor)
 *
 * @notes
 * - Los iconos se cargan asincrónicamente (puede haber render sin icono inicial)
 * - El último breadcrumb siempre tiene disabled=true y path=undefined
 * - Los breadcrumbs dinámicos se limpian al cambiar de ruta (si enableCache=false)
 * - El historial mantiene solo las últimas 10 navegaciones
 * - Los console.warn solo aparecen en desarrollo (import.meta.env.DEV)
 *
 */

import * as React from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';

// Lazy import de iconos para tree-shaking optimizado
const lazyIcons = {
  AccountCircle: () => import('@mui/icons-material/AccountCircle').then(mod => mod.default),
  BarChart: () => import('@mui/icons-material/BarChart').then(mod => mod.default),
  Checklist: () => import('@mui/icons-material/Checklist').then(mod => mod.default),
  Dashboard: () => import('@mui/icons-material/Dashboard').then(mod => mod.default),
  Help: () => import('@mui/icons-material/Help').then(mod => mod.default),
  History: () => import('@mui/icons-material/History').then(mod => mod.default),
  Home: () => import('@mui/icons-material/Home').then(mod => mod.default),
  Info: () => import('@mui/icons-material/Info').then(mod => mod.default),
  Login: () => import('@mui/icons-material/Login').then(mod => mod.default),
  PersonAdd: () => import('@mui/icons-material/PersonAdd').then(mod => mod.default),
  Settings: () => import('@mui/icons-material/Settings').then(mod => mod.default),
  Folder: () => import('@mui/icons-material/Folder').then(mod => mod.default),
  Article: () => import('@mui/icons-material/Article').then(mod => mod.default),
};

export interface BreadcrumbItem {
  label: string;
  path?: string;
  icon?: React.ReactElement;
  disabled?: boolean;
  id?: string;
  metadata?: Record<string, unknown>;
}

export interface BreadcrumbRoute {
  label: string;
  icon: keyof typeof lazyIcons;
  enabled?: boolean;
  parent?: string;
  order?: number;
}

/**
 * Configuración extendida de rutas para breadcrumbs
 * Incluye rutas anidadas, metadatos y configuraciones avanzadas
 */
const ROUTE_CONFIG: Record<string, BreadcrumbRoute> = {
  '/': { label: 'dashboard.title', icon: 'Dashboard', order: 0 },
  '/dashboard': { label: 'dashboard.title', icon: 'Dashboard', order: 1 },
  '/settings': { label: 'settings.title', icon: 'Settings', order: 2 },
  '/preferences': { label: 'preferences.title', icon: 'Settings', parent: '/settings', order: 3 },
  '/history': { label: 'history.title', icon: 'History', order: 4 },
  '/help': { label: 'help.title', icon: 'Help', order: 5 },
  '/info': { label: 'info.title', icon: 'Info', order: 6 },
  '/analysis': { label: 'analysis.title', icon: 'BarChart', order: 7 },
  '/wcag': { label: 'wcag.title', icon: 'Checklist', order: 8 },
  '/login': { label: 'auth.login', icon: 'Login', enabled: false, order: 9 },
  '/register': { label: 'auth.register', icon: 'PersonAdd', enabled: false, order: 10 },
  '/forgotpassword': {
    label: 'auth.forgotPassword',
    icon: 'AccountCircle',
    enabled: false,
    order: 11,
  },
  '/resetpassword': {
    label: 'auth.resetPassword',
    icon: 'AccountCircle',
    enabled: false,
    order: 12,
  },
} as const;

/**
 * Opciones de configuración para el hook useBreadcrumbs
 */
export interface BreadcrumbsConfig {
  /** Incluir automáticamente el breadcrumb "Home" */
  includeHome?: boolean;
  /** Máximo número de breadcrumbs a mostrar */
  maxItems?: number;
  /** Modo de navegación: 'auto' | 'manual' | 'disabled' */
  navigationMode?: 'auto' | 'manual' | 'disabled';
  /** Personalizar el separador visual */
  separator?: string;
  /** Permitir breadcrumbs dinámicos */
  allowDynamic?: boolean;
  /** Cache de breadcrumbs para optimización */
  enableCache?: boolean;
}

/**
 * Hook personalizado optimizado para gestión completa de breadcrumbs
 * Integrado con router, traduciones y optimización de rendimiento
 */
export const useBreadcrumbs = (config: BreadcrumbsConfig = {}) => {
  const {
    includeHome = true,
    maxItems = 5,
    navigationMode = 'auto',
    allowDynamic = true,
    enableCache = true,
  } = config;

  const location = useLocation();
  const navigate = useNavigate();
  const { t } = useTranslation();

  // Estado interno para breadcrumbs dinámicos
  const [dynamicBreadcrumbs, setDynamicBreadcrumbs] = useState<BreadcrumbItem[]>([]);
  const [breadcrumbHistory, setBreadcrumbHistory] = useState<string[]>([]);
  const [cachedIcons, setCachedIcons] = useState<Record<string, React.ComponentType>>({});
  const [breadcrumbItems, setBreadcrumbItems] = useState<BreadcrumbItem[]>([]);

  /**
   * Cache para iconos cargados dinámicamente
   */
  const loadIcon = useCallback(
    async (iconName: keyof typeof lazyIcons): Promise<React.ComponentType> => {
      if (cachedIcons[iconName]) {
        return cachedIcons[iconName];
      }

      try {
        const IconComponent = await lazyIcons[iconName]();
        setCachedIcons(prev => ({ ...prev, [iconName]: IconComponent }));
        return IconComponent;
      } catch (error) {
        if (import.meta.env.DEV) {
          console.warn(`Failed to load icon: ${iconName}`, error);
        }
        // Fallback al icono de carpeta
        const FolderIcon = await lazyIcons.Folder();
        return FolderIcon;
      }
    },
    [cachedIcons],
  );

  /**
   * Generar breadcrumbs automáticos basados en la ruta actual
   * Usar useEffect para manejar operaciones async en lugar de useMemo
   */
  useEffect(() => {
    const generateBreadcrumbs = async () => {
      const pathSegments = location.pathname.split('/').filter(Boolean);
      const items: BreadcrumbItem[] = [];

      // Incluir Home si está configurado y no estamos en la raíz
      const isRoot = location.pathname === '/';
      if (includeHome && !isRoot) {
        const HomeIcon = await loadIcon('Home');
        items.push({
          id: 'home',
          label: t('breadcrumbs.home'),
          path: '/',
          icon: React.createElement(HomeIcon),
          metadata: { isHome: true },
        });
      }

      // Procesar cada segmento de la ruta
      let currentPath = '';
      for (let index = 0; index < pathSegments.length; index++) {
        const segment = pathSegments[index];
        currentPath += `/${segment}`;

        const routeConfig = ROUTE_CONFIG[currentPath];
        const isLast = index === pathSegments.length - 1;

        if (routeConfig && routeConfig.enabled !== false) {
          const IconComponent = await loadIcon(routeConfig.icon);
          items.push({
            id: `route-${currentPath}`,
            label: t(routeConfig.label),
            path: isLast ? undefined : currentPath,
            icon: React.createElement(IconComponent),
            disabled: isLast,
            metadata: {
              routeConfig,
              isLast,
              segment,
            },
          });
        } else {
          // Fallback para rutas no configuradas
          const FolderIcon = await loadIcon('Folder');
          items.push({
            id: `fallback-${currentPath}`,
            label: segment.charAt(0).toUpperCase() + segment.slice(1),
            path: isLast ? undefined : currentPath,
            icon: React.createElement(FolderIcon),
            disabled: isLast,
            metadata: {
              isFallback: true,
              isLast,
              segment,
            },
          });
        }
      }

      // Combinar con breadcrumbs dinámicos si están permitidos
      if (allowDynamic && dynamicBreadcrumbs.length > 0) {
        const combined = [...items, ...dynamicBreadcrumbs];
        setBreadcrumbItems(combined.slice(0, maxItems));
      } else {
        setBreadcrumbItems(items.slice(0, maxItems));
      }
    };

    generateBreadcrumbs();
  }, [location.pathname, includeHome, t, loadIcon, allowDynamic, dynamicBreadcrumbs, maxItems]);

  /**
   * Agregar breadcrumb dinámico
   */
  const addBreadcrumb = useCallback(
    (item: Omit<BreadcrumbItem, 'id'>) => {
      if (!allowDynamic) {
        if (import.meta.env.DEV) {
          console.warn('Dynamic breadcrumbs are disabled');
        }
        return;
      }

      const breadcrumbWithId: BreadcrumbItem = {
        ...item,
        id: item.path || `dynamic-${Date.now()}`,
        metadata: {
          ...item.metadata,
          isDynamic: true,
          addedAt: new Date().toISOString(),
        },
      };

      setDynamicBreadcrumbs(prev => {
        // Evitar duplicados por path
        const filtered = prev.filter(b => b.path !== breadcrumbWithId.path);
        return [...filtered, breadcrumbWithId];
      });
    },
    [allowDynamic],
  );

  /**
   * Establecer breadcrumbs dinámicos (reemplaza todos)
   */
  const setBreadcrumbs = useCallback(
    (items: BreadcrumbItem[]) => {
      if (!allowDynamic) {
        if (import.meta.env.DEV) {
          console.warn('Dynamic breadcrumbs are disabled');
        }
        return;
      }

      const itemsWithIds = items.map((item, index) => ({
        ...item,
        id: item.id || item.path || `set-${index}-${Date.now()}`,
        metadata: {
          ...item.metadata,
          isDynamic: true,
          setAt: new Date().toISOString(),
        },
      }));

      setDynamicBreadcrumbs(itemsWithIds);
    },
    [allowDynamic],
  );

  /**
   * Remover breadcrumb dinámico específico
   */
  const removeBreadcrumb = useCallback((id: string) => {
    setDynamicBreadcrumbs(prev => prev.filter(item => item.id !== id));
  }, []);

  /**
   * Limpiar todos los breadcrumbs dinámicos
   */
  const clearDynamicBreadcrumbs = useCallback(() => {
    setDynamicBreadcrumbs([]);
  }, []);

  /**
   * Navegar usando breadcrumbs con historia
   */
  const navigateToBreadcrumb = useCallback(
    (path: string, options?: { replace?: boolean; state?: unknown }) => {
      if (navigationMode === 'disabled') {
        if (import.meta.env.DEV) {
          console.warn('Navigation is disabled');
        }
        return;
      }

      // Registrar en el historial de breadcrumbs
      setBreadcrumbHistory(prev => {
        const newHistory = [...prev, location.pathname];
        return newHistory.slice(-10); // Mantener solo los últimos 10
      });

      // Navegar
      if (navigationMode === 'auto') {
        navigate(path, options);
      }
    },
    [navigate, location.pathname, navigationMode],
  );

  /**
   * Obtener breadcrumb por path
   */
  const getBreadcrumbByPath = useCallback(
    (path: string): BreadcrumbItem | undefined => {
      return breadcrumbItems.find(item => item.path === path);
    },
    [breadcrumbItems],
  );

  /**
   * Verificar si una ruta tiene breadcrumb configurado
   */
  const hasRouteBreadcrumb = useCallback((path: string): boolean => {
    return Boolean(ROUTE_CONFIG[path]);
  }, []);

  /**
   * Obtener breadcrumbs para ruta específica (útil para prefetching)
   */
  const getBreadcrumbsForRoute = useCallback(
    async (targetPath: string): Promise<BreadcrumbItem[]> => {
      const segments = targetPath.split('/').filter(Boolean);
      const items: BreadcrumbItem[] = [];

      if (includeHome && targetPath !== '/') {
        const HomeIcon = await loadIcon('Home');
        items.push({
          id: 'home',
          label: t('breadcrumbs.home'),
          path: '/',
          icon: React.createElement(HomeIcon),
        });
      }

      let currentPath = '';
      for (const segment of segments) {
        currentPath += `/${segment}`;
        const config = ROUTE_CONFIG[currentPath];

        if (config && config.enabled !== false) {
          const IconComponent = await loadIcon(config.icon);
          items.push({
            id: `route-${currentPath}`,
            label: t(config.label),
            path: currentPath,
            icon: React.createElement(IconComponent),
          });
        }
      }

      return items;
    },
    [includeHome, t, loadIcon],
  );

  /**
   * Estado computado de breadcrumbs
   */
  const breadcrumbState = useMemo(
    () => ({
      currentPath: location.pathname,
      totalCount: dynamicBreadcrumbs.length,
      hasDynamic: dynamicBreadcrumbs.length > 0,
      hasHistory: breadcrumbHistory.length > 0,
      isRoot: location.pathname === '/',
      canNavigate: navigationMode !== 'disabled',
    }),
    [location.pathname, dynamicBreadcrumbs.length, breadcrumbHistory.length, navigationMode],
  );

  /**
   * Efecto para limpiar breadcrumbs dinámicos al cambiar de ruta
   */
  useEffect(() => {
    if (enableCache) {
      // Solo limpiar breadcrumbs temporales (sin path)
      setDynamicBreadcrumbs(prev => prev.filter(item => item.path));
    } else {
      // Limpiar todos los dinámicos si el cache está deshabilitado
      setDynamicBreadcrumbs([]);
    }
  }, [location.pathname, enableCache]);

  /**
   * Precarga de iconos para rutas comunes
   */
  useEffect(() => {
    const preloadCommonIcons = async () => {
      const commonIcons: (keyof typeof lazyIcons)[] = ['Home', 'Dashboard', 'Settings', 'History'];
      await Promise.all(commonIcons.map(icon => loadIcon(icon)));
    };

    preloadCommonIcons();
  }, [loadIcon]);

  return {
    // Breadcrumbs principales
    breadcrumbItems,

    // Gestión dinámica
    addBreadcrumb,
    setBreadcrumbs,
    removeBreadcrumb,
    clearDynamicBreadcrumbs,

    // Navegación
    navigateToBreadcrumb,
    getBreadcrumbByPath,
    getBreadcrumbsForRoute,

    // Utilidades
    hasRouteBreadcrumb,
    breadcrumbState,
    breadcrumbHistory,

    // Configuración
    config: {
      includeHome,
      maxItems,
      navigationMode,
      allowDynamic,
      enableCache,
    },
  };
};
