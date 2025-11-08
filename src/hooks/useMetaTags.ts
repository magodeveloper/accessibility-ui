import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';

// Tipos básicos
export interface MetaTag {
  name?: string;
  property?: string;
  content: string;
  httpEquiv?: string;
  id?: string;
  lang?: string;
}

export interface StructuredData {
  '@context': string;
  '@type': string;
  [key: string]: unknown;
}

export interface BreadcrumbItem {
  '@type': 'ListItem';
  position: number;
  name: string;
  item?: string;
}

export interface SEOConfig {
  title?: string;
  description?: string;
  keywords?: string[];
  author?: string;
  robots?: string;
  canonical?: string;
  alternateUrls?: Record<string, string>;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogUrl?: string;
  ogType?: string;
  ogSiteName?: string;
  ogLocale?: string;
  twitterCard?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  twitterSite?: string;
  twitterCreator?: string;
  language?: string;
  viewport?: string;
  themeColor?: string;
  applicationName?: string;
  msapplicationTileColor?: string;
  customMetas?: MetaTag[];
  structuredData?: StructuredData[];
  preloadResources?: Array<{
    href: string;
    as: string;
    type?: string;
    crossorigin?: string;
  }>;
  prefetchUrls?: string[];
  priority?: 'high' | 'medium' | 'low';
  noIndex?: boolean;
  cache?: boolean;
}

// Cache para meta tags
const metaTagsCache = new Map<string, SEOConfig>();

// Configuración por defecto
const DEFAULT_SEO: Partial<SEOConfig> = {
  title: 'Accessibility Analysis Platform',
  description: 'Plataforma integral para análisis de accesibilidad web con WCAG 2.1',
  keywords: ['accesibilidad', 'WCAG', 'análisis web', 'inclusión digital'],
  author: 'Accessibility Team',
  robots: 'index, follow',
  canonical: '',
  ogTitle: 'Accessibility Analysis Platform',
  ogDescription: 'Plataforma integral para análisis de accesibilidad web con WCAG 2.1',
  ogImage: '/images/og-default.png',
  ogUrl: '',
  ogType: 'website',
  ogSiteName: 'Accessibility Platform',
  ogLocale: 'es_ES',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Accessibility Analysis Platform',
  twitterDescription: 'Plataforma integral para análisis de accesibilidad web con WCAG 2.1',
  twitterImage: '/images/twitter-default.png',
  twitterSite: '@accessibility_platform',
  language: 'es',
  viewport: 'width=device-width, initial-scale=1.0',
  themeColor: '#3B82F6',
  applicationName: 'Accessibility Platform',
  msapplicationTileColor: '#3B82F6',
  customMetas: [],
  structuredData: [],
  preloadResources: [],
  prefetchUrls: [],
  priority: 'medium',
  noIndex: false,
  cache: true,
};

// Utilidades para meta tags
const createMetaElement = (tag: MetaTag): HTMLMetaElement => {
  const metaElement = document.createElement('meta');
  if (tag.name) metaElement.setAttribute('name', tag.name);
  if (tag.property) metaElement.setAttribute('property', tag.property);
  if (tag.httpEquiv) metaElement.setAttribute('http-equiv', tag.httpEquiv);
  if (tag.id) metaElement.id = tag.id;
  if (tag.lang) metaElement.setAttribute('lang', tag.lang);
  metaElement.setAttribute('content', tag.content);
  return metaElement;
};

const findExistingMeta = (tag: MetaTag): HTMLMetaElement | null => {
  if (tag.name) return document.querySelector(`meta[name="${tag.name}"]`);
  if (tag.property) return document.querySelector(`meta[property="${tag.property}"]`);
  if (tag.httpEquiv) return document.querySelector(`meta[http-equiv="${tag.httpEquiv}"]`);
  if (tag.id) return document.querySelector(`meta#${tag.id}`);
  return null;
};

const createStructuredDataScript = (data: StructuredData): HTMLScriptElement => {
  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.textContent = JSON.stringify(data);
  return script;
};

const createPreloadLink = (
  resource: NonNullable<SEOConfig['preloadResources']>[0],
): HTMLLinkElement => {
  const link = document.createElement('link');
  link.rel = 'preload';
  link.href = resource.href;
  link.as = resource.as;
  if (resource.type) link.type = resource.type;
  if (resource.crossorigin) link.crossOrigin = resource.crossorigin;
  return link;
};

interface MetaTagsState {
  isLoading: boolean;
  error: string | null;
  appliedConfig: SEOConfig | null;
  lastUpdate: number;
}

interface MetaTagsOptions {
  enableCache?: boolean;
  enableAnalytics?: boolean;
  enableValidation?: boolean;
  onError?: (error: Error) => void;
  onUpdate?: (config: SEOConfig) => void;
}

/**
 * Hook avanzado para gestión completa de meta tags y SEO
 * Incluye cache, validación, analytics y recuperación de errores
 */
export function useMetaTags(config: SEOConfig, options: MetaTagsOptions = {}) {
  const location = useLocation();
  const [state, setState] = useState<MetaTagsState>({
    isLoading: false,
    error: null,
    appliedConfig: null,
    lastUpdate: 0,
  });

  const appliedTagsRef = useRef<Set<string>>(new Set());
  const structuredDataRef = useRef<HTMLScriptElement[]>([]);
  const preloadLinksRef = useRef<HTMLLinkElement[]>([]);

  // Memoizar opciones para evitar recreaciones innecesarias
  const stableOptions = useMemo(
    () => ({
      enableCache: options.enableCache ?? true,
      enableAnalytics: options.enableAnalytics ?? false,
      enableValidation: options.enableValidation ?? true,
      onError: options.onError,
      onUpdate: options.onUpdate,
    }),
    [
      options.enableCache,
      options.enableAnalytics,
      options.enableValidation,
      options.onError,
      options.onUpdate,
    ],
  );

  // Configuración combinada memoizada
  const mergedConfig = useMemo(() => {
    const base = { ...DEFAULT_SEO, ...config };

    // Auto-generar URL canónica si no se proporciona
    if (!base.canonical && typeof window !== 'undefined') {
      base.canonical = window.location.href;
    }

    // Auto-generar ogUrl si no se proporciona
    if (!base.ogUrl && typeof window !== 'undefined') {
      base.ogUrl = window.location.href;
    }

    return base;
  }, [config]);

  // Validación de configuración
  const validateConfig = useCallback((cfg: SEOConfig): string[] => {
    const errors: string[] = [];

    if (!cfg.title || cfg.title.length === 0) {
      errors.push('El título es requerido');
    } else if (cfg.title.length > 60) {
      errors.push('El título debería tener menos de 60 caracteres');
    }

    if (!cfg.description || cfg.description.length === 0) {
      errors.push('La descripción es requerida');
    } else if (cfg.description.length > 160) {
      errors.push('La descripción debería tener menos de 160 caracteres');
    }

    if (cfg.keywords && cfg.keywords.length > 10) {
      errors.push('Se recomienda usar menos de 10 keywords');
    }

    if (cfg.ogImage && !cfg.ogImageAlt) {
      errors.push('Se recomienda proporcionar texto alternativo para la imagen OG');
    }

    return errors;
  }, []);

  // Obtener identificador único para un tag
  const getTagIdentifier = useCallback((tag: MetaTag): string => {
    if (tag.name) return `name:${tag.name}`;
    if (tag.property) return `property:${tag.property}`;
    if (tag.httpEquiv) return `httpEquiv:${tag.httpEquiv}`;
    if (tag.id) return `id:${tag.id}`;
    return `content:${tag.content}`;
  }, []);

  // Aplicar meta tags
  const applyMetaTags = useCallback(
    (cfg: SEOConfig) => {
      try {
        setState(prev => ({ ...prev, isLoading: true, error: null }));

        // Validar configuración si está habilitado
        if (stableOptions.enableValidation) {
          const validationErrors = validateConfig(cfg);
          if (validationErrors.length > 0) {
            const errorMessage = `Errores de validación: ${validationErrors.join(', ')}`;
            setState(prev => ({ ...prev, error: errorMessage, isLoading: false }));
            stableOptions.onError?.(new Error(errorMessage));
            return;
          }
        }

        // Actualizar título
        if (cfg.title) {
          document.title = cfg.title;
        }

        // Crear meta tags básicos
        const metaTags: MetaTag[] = [
          ...(cfg.description ? [{ name: 'description', content: cfg.description }] : []),
          ...(cfg.keywords?.length ? [{ name: 'keywords', content: cfg.keywords.join(', ') }] : []),
          ...(cfg.author ? [{ name: 'author', content: cfg.author }] : []),
          ...(cfg.robots ? [{ name: 'robots', content: cfg.robots }] : []),
          ...(cfg.language ? [{ name: 'language', content: cfg.language }] : []),
          ...(cfg.viewport ? [{ name: 'viewport', content: cfg.viewport }] : []),
          ...(cfg.themeColor ? [{ name: 'theme-color', content: cfg.themeColor }] : []),
          ...(cfg.applicationName
            ? [{ name: 'application-name', content: cfg.applicationName }]
            : []),
          ...(cfg.msapplicationTileColor
            ? [{ name: 'msapplication-TileColor', content: cfg.msapplicationTileColor }]
            : []),
        ];

        // Meta tags Open Graph
        if (
          cfg.ogTitle ||
          cfg.ogDescription ||
          cfg.ogImage ||
          cfg.ogUrl ||
          cfg.ogType ||
          cfg.ogSiteName ||
          cfg.ogLocale
        ) {
          metaTags.push(
            ...(cfg.ogTitle ? [{ property: 'og:title', content: cfg.ogTitle }] : []),
            ...(cfg.ogDescription
              ? [{ property: 'og:description', content: cfg.ogDescription }]
              : []),
            ...(cfg.ogImage ? [{ property: 'og:image', content: cfg.ogImage }] : []),
            ...(cfg.ogImageAlt ? [{ property: 'og:image:alt', content: cfg.ogImageAlt }] : []),
            ...(cfg.ogUrl ? [{ property: 'og:url', content: cfg.ogUrl }] : []),
            ...(cfg.ogType ? [{ property: 'og:type', content: cfg.ogType }] : []),
            ...(cfg.ogSiteName ? [{ property: 'og:site_name', content: cfg.ogSiteName }] : []),
            ...(cfg.ogLocale ? [{ property: 'og:locale', content: cfg.ogLocale }] : []),
          );
        }

        // Meta tags Twitter
        if (
          cfg.twitterCard ||
          cfg.twitterTitle ||
          cfg.twitterDescription ||
          cfg.twitterImage ||
          cfg.twitterSite ||
          cfg.twitterCreator
        ) {
          metaTags.push(
            ...(cfg.twitterCard ? [{ name: 'twitter:card', content: cfg.twitterCard }] : []),
            ...(cfg.twitterTitle ? [{ name: 'twitter:title', content: cfg.twitterTitle }] : []),
            ...(cfg.twitterDescription
              ? [{ name: 'twitter:description', content: cfg.twitterDescription }]
              : []),
            ...(cfg.twitterImage ? [{ name: 'twitter:image', content: cfg.twitterImage }] : []),
            ...(cfg.twitterSite ? [{ name: 'twitter:site', content: cfg.twitterSite }] : []),
            ...(cfg.twitterCreator
              ? [{ name: 'twitter:creator', content: cfg.twitterCreator }]
              : []),
          );
        }

        // Agregar meta tags personalizados
        if (cfg.customMetas?.length) {
          metaTags.push(...cfg.customMetas);
        }

        // Aplicar meta tags al DOM
        metaTags.forEach(tag => {
          let metaElement = findExistingMeta(tag);

          if (!metaElement) {
            metaElement = createMetaElement(tag);
            document.head.appendChild(metaElement);
            appliedTagsRef.current.add(getTagIdentifier(tag));
          } else {
            metaElement.setAttribute('content', tag.content);
          }
        });

        // Manejar URLs alternativas
        if (cfg.alternateUrls) {
          Object.entries(cfg.alternateUrls).forEach(([lang, url]) => {
            let alternateLink = document.querySelector(
              `link[rel="alternate"][hreflang="${lang}"]`,
            ) as HTMLLinkElement;
            if (!alternateLink) {
              alternateLink = document.createElement('link');
              alternateLink.rel = 'alternate';
              alternateLink.hreflang = lang;
              document.head.appendChild(alternateLink);
            }
            alternateLink.href = url;
          });
        }

        // Manejar canonical URL
        if (cfg.canonical) {
          let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
          if (!canonicalLink) {
            canonicalLink = document.createElement('link');
            canonicalLink.rel = 'canonical';
            document.head.appendChild(canonicalLink);
          }
          canonicalLink.href = cfg.canonical;
        }

        // Manejar datos estructurados
        if (cfg.structuredData?.length) {
          // Limpiar scripts anteriores
          structuredDataRef.current.forEach(script => {
            if (script.parentNode) {
              script.parentNode.removeChild(script);
            }
          });
          structuredDataRef.current = [];

          // Crear nuevos scripts
          cfg.structuredData.forEach(data => {
            const script = createStructuredDataScript(data);
            document.head.appendChild(script);
            structuredDataRef.current.push(script);
          });
        }

        // Manejar recursos de precarga
        if (cfg.preloadResources?.length) {
          // Limpiar enlaces anteriores
          preloadLinksRef.current.forEach(link => {
            if (link.parentNode) {
              link.parentNode.removeChild(link);
            }
          });
          preloadLinksRef.current = [];

          // Crear nuevos enlaces
          cfg.preloadResources.forEach(resource => {
            const link = createPreloadLink(resource);
            document.head.appendChild(link);
            preloadLinksRef.current.push(link);
          });
        }

        // Manejar URLs de prefetch
        if (cfg.prefetchUrls?.length) {
          cfg.prefetchUrls.forEach(url => {
            let prefetchLink = document.querySelector(
              `link[rel="prefetch"][href="${url}"]`,
            ) as HTMLLinkElement;
            if (!prefetchLink) {
              prefetchLink = document.createElement('link');
              prefetchLink.rel = 'prefetch';
              prefetchLink.href = url;
              document.head.appendChild(prefetchLink);
            }
          });
        }

        // Cache si está habilitado
        if (stableOptions.enableCache && cfg.cache) {
          metaTagsCache.set(location.pathname, cfg);
        }

        // Analytics si está habilitado
        if (stableOptions.enableAnalytics && typeof window !== 'undefined') {
          // Simular envío de eventos de analytics
          console.log('Meta tags applied:', {
            path: location.pathname,
            title: cfg.title,
            timestamp: Date.now(),
          });
        }

        setState(prev => ({
          ...prev,
          isLoading: false,
          appliedConfig: cfg,
          lastUpdate: Date.now(),
        }));

        stableOptions.onUpdate?.(cfg);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Error aplicando meta tags';
        setState(prev => ({ ...prev, error: errorMessage, isLoading: false }));
        stableOptions.onError?.(error instanceof Error ? error : new Error(errorMessage));
        toast.error(`Error en meta tags: ${errorMessage}`);
      }
    },
    [location.pathname, stableOptions, validateConfig, getTagIdentifier],
  );

  // Limpiar meta tags
  const clearMetaTags = useCallback(() => {
    try {
      // Limpiar meta tags aplicados
      appliedTagsRef.current.forEach(tagId => {
        const [type, value] = tagId.split(':');
        let selector = '';

        switch (type) {
          case 'name':
            selector = `meta[name="${value}"]`;
            break;
          case 'property':
            selector = `meta[property="${value}"]`;
            break;
          case 'httpEquiv':
            selector = `meta[http-equiv="${value}"]`;
            break;
          case 'id':
            selector = `meta#${value}`;
            break;
        }

        if (selector) {
          const element = document.querySelector(selector);
          if (element && element.parentNode) {
            element.parentNode.removeChild(element);
          }
        }
      });

      // Limpiar datos estructurados
      structuredDataRef.current.forEach(script => {
        if (script.parentNode) {
          script.parentNode.removeChild(script);
        }
      });

      // Limpiar enlaces de precarga
      preloadLinksRef.current.forEach(link => {
        if (link.parentNode) {
          link.parentNode.removeChild(link);
        }
      });

      appliedTagsRef.current.clear();
      structuredDataRef.current = [];
      preloadLinksRef.current = [];

      setState(prev => ({
        ...prev,
        appliedConfig: null,
        lastUpdate: Date.now(),
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error limpiando meta tags';
      stableOptions.onError?.(error instanceof Error ? error : new Error(errorMessage));
    }
  }, [stableOptions]);

  // Efecto principal
  useEffect(() => {
    // Verificar cache si está habilitado
    if (stableOptions.enableCache && metaTagsCache.has(location.pathname)) {
      const cachedConfig = metaTagsCache.get(location.pathname);
      if (cachedConfig && JSON.stringify(cachedConfig) === JSON.stringify(mergedConfig)) {
        return; // Usar configuración cacheada
      }
    }

    applyMetaTags(mergedConfig);

    // Cleanup
    return () => {
      if (!mergedConfig.cache) {
        clearMetaTags();
      }
    };
  }, [mergedConfig, location.pathname, applyMetaTags, clearMetaTags, stableOptions.enableCache]);

  // Cleanup al desmontar
  useEffect(() => {
    return () => {
      clearMetaTags();
    };
  }, [clearMetaTags]);

  return {
    // Estado
    isLoading: state.isLoading,
    error: state.error,
    appliedConfig: state.appliedConfig,
    lastUpdate: state.lastUpdate,

    // Métodos
    applyConfig: applyMetaTags,
    clearTags: clearMetaTags,
    validateConfig,

    // Utilidades
    refreshTags: useCallback(() => applyMetaTags(mergedConfig), [applyMetaTags, mergedConfig]),
    getAppliedTags: useCallback(() => Array.from(appliedTagsRef.current), []),

    // Cache
    getCachedConfig: useCallback(
      (path?: string) => {
        return metaTagsCache.get(path || location.pathname);
      },
      [location.pathname],
    ),
    clearCache: useCallback(() => {
      metaTagsCache.clear();
    }, []),
  };
}

/**
 * Hook simplificado para páginas específicas
 */
export function usePageMeta(title: string, description: string, additionalConfig?: SEOConfig) {
  const baseConfig: SEOConfig = {
    title: `${title} | Accessibility Platform`,
    description,
    ogTitle: title,
    ogDescription: description,
    twitterTitle: title,
    twitterDescription: description,
    ...additionalConfig,
  };

  return useMetaTags(baseConfig);
}

/**
 * Hook optimizado para datos estructurados
 */
export function useStructuredData(data: StructuredData[]) {
  return useMetaTags({ structuredData: data });
}

/**
 * Utilidades para configuraciones SEO comunes
 */
export const MetaTagsUtils = {
  /**
   * Configuración para página de inicio
   */
  homePage: (): SEOConfig => ({
    title: 'Inicio | Accessibility Platform',
    description:
      'Plataforma líder en análisis de accesibilidad web. Evalúa tu sitio web con estándares WCAG 2.1 y mejora la experiencia para todos los usuarios.',
    keywords: [
      'accesibilidad web',
      'WCAG',
      'análisis automatizado',
      'inclusión digital',
      'evaluación de sitios web',
    ],
    ogType: 'website',
    canonical: '/',
  }),

  /**
   * Configuración para página de análisis
   */
  analysisPage: (analysisTitle?: string): SEOConfig => ({
    title: analysisTitle ? `Análisis: ${analysisTitle}` : 'Análisis de Accesibilidad',
    description:
      'Resultados detallados del análisis de accesibilidad web según estándares WCAG 2.1. Identifica problemas y obtén recomendaciones específicas.',
    keywords: [
      'análisis WCAG',
      'resultados accesibilidad',
      'evaluación web',
      'diagnóstico inclusión',
    ],
    ogType: 'article',
  }),

  /**
   * Configuración para página de reportes
   */
  reportsPage: (): SEOConfig => ({
    title: 'Reportes de Accesibilidad',
    description:
      'Visualiza y descarga reportes completos de accesibilidad web. Exporta datos en múltiples formatos y comparte resultados.',
    keywords: [
      'reportes accesibilidad',
      'exportar resultados',
      'informes WCAG',
      'documentación cumplimiento',
    ],
    ogType: 'website',
  }),

  /**
   * Configuración para página de historial
   */
  historyPage: (): SEOConfig => ({
    title: 'Historial de Análisis | Accessibility Platform',
    description:
      'Consulta el historial completo de análisis de accesibilidad realizados. Visualiza y compara resultados anteriores.',
    keywords: [
      'historial análisis',
      'análisis anteriores',
      'historial WCAG',
      'seguimiento accesibilidad',
    ],
    ogType: 'website',
  }),

  /**
   * Configuración para página de usuario/perfil
   */
  userPage: (userName?: string): SEOConfig => ({
    title: userName ? `Perfil de ${userName}` : 'Mi Perfil',
    description:
      'Gestiona tu perfil de usuario, preferencias de accesibilidad y configuración de análisis.',
    robots: 'noindex, nofollow', // Privado
    ogType: 'profile',
  }),

  /**
   * Configuración para páginas de error
   */
  errorPage: (errorCode: number, errorMessage: string): SEOConfig => ({
    title: `Error ${errorCode} | Accessibility Platform`,
    description: `Error: ${errorMessage}. Regresa a la plataforma de análisis de accesibilidad web.`,
    robots: 'noindex, nofollow',
    ogType: 'website',
  }),

  /**
   * Datos estructurados para breadcrumbs
   */
  breadcrumbsStructuredData: (items: BreadcrumbItem[]): StructuredData => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items,
  }),

  /**
   * Datos estructurados para organización
   */
  organizationStructuredData: (): StructuredData => ({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Accessibility Platform',
    description: 'Plataforma integral para análisis de accesibilidad web',
    url: typeof window !== 'undefined' ? window.location.origin : '',
    logo: '/images/logo.png',
    sameAs: [
      'https://twitter.com/accessibility_platform',
      'https://linkedin.com/company/accessibility-platform',
    ],
  }),

  /**
   * Datos estructurados para website
   */
  websiteStructuredData: (): StructuredData => ({
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Accessibility Platform',
    description: 'Plataforma integral para análisis de accesibilidad web con WCAG 2.1',
    url: typeof window !== 'undefined' ? window.location.origin : '',
    potentialAction: {
      '@type': 'SearchAction',
      target: '/search?q={search_term_string}',
      'query-input': 'required name=search_term_string',
    },
  }),
};
