import { useEffect } from 'react';

export interface MetaTag {
  name?: string;
  property?: string;
  content: string;
  httpEquiv?: string;
}

export interface SEOConfig {
  title?: string;
  description?: string;
  keywords?: string[];
  author?: string;
  robots?: string;
  canonical?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  ogType?: string;
  twitterCard?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  language?: string;
  viewport?: string;
  themeColor?: string;
  customMetas?: MetaTag[];
}

const DEFAULT_SEO: Required<Omit<SEOConfig, 'customMetas'>> & { customMetas: MetaTag[] } = {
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
  twitterCard: 'summary_large_image',
  twitterTitle: 'Accessibility Analysis Platform',
  twitterDescription: 'Plataforma integral para análisis de accesibilidad web con WCAG 2.1',
  twitterImage: '/images/twitter-default.png',
  language: 'es',
  viewport: 'width=device-width, initial-scale=1.0',
  themeColor: '#3B82F6',
  customMetas: [],
};

/**
 * Hook para gestionar meta tags dinámicos de la aplicación
 * Permite establecer meta tags SEO de forma declarativa
 */
export function useMetaTags(config: SEOConfig) {
  useEffect(() => {
    const mergedConfig = { ...DEFAULT_SEO, ...config };

    // Actualizar título de la página
    if (mergedConfig.title) {
      document.title = mergedConfig.title;
    }

    // Crear o actualizar meta tags
    const metaTags: MetaTag[] = [
      { name: 'description', content: mergedConfig.description },
      { name: 'keywords', content: mergedConfig.keywords.join(', ') },
      { name: 'author', content: mergedConfig.author },
      { name: 'robots', content: mergedConfig.robots },
      { name: 'language', content: mergedConfig.language },
      { name: 'viewport', content: mergedConfig.viewport },
      { name: 'theme-color', content: mergedConfig.themeColor },

      // Open Graph tags
      { property: 'og:title', content: mergedConfig.ogTitle },
      { property: 'og:description', content: mergedConfig.ogDescription },
      { property: 'og:image', content: mergedConfig.ogImage },
      { property: 'og:url', content: mergedConfig.ogUrl },
      { property: 'og:type', content: mergedConfig.ogType },
      { property: 'og:locale', content: mergedConfig.language },

      // Twitter Card tags
      { name: 'twitter:card', content: mergedConfig.twitterCard },
      { name: 'twitter:title', content: mergedConfig.twitterTitle },
      { name: 'twitter:description', content: mergedConfig.twitterDescription },
      { name: 'twitter:image', content: mergedConfig.twitterImage },

      // Custom meta tags
      ...mergedConfig.customMetas,
    ];

    // Aplicar meta tags al documento
    metaTags.forEach(tag => {
      let metaElement: HTMLMetaElement | null = null;

      // Buscar meta tag existente
      if (tag.name) {
        metaElement = document.querySelector(`meta[name="${tag.name}"]`);
      } else if (tag.property) {
        metaElement = document.querySelector(`meta[property="${tag.property}"]`);
      } else if (tag.httpEquiv) {
        metaElement = document.querySelector(`meta[http-equiv="${tag.httpEquiv}"]`);
      }

      // Crear nuevo meta tag si no existe
      if (!metaElement) {
        metaElement = document.createElement('meta');
        if (tag.name) metaElement.setAttribute('name', tag.name);
        if (tag.property) metaElement.setAttribute('property', tag.property);
        if (tag.httpEquiv) metaElement.setAttribute('http-equiv', tag.httpEquiv);
        document.head.appendChild(metaElement);
      }

      // Establecer contenido
      metaElement.setAttribute('content', tag.content);
    });

    // Actualizar canonical link
    if (mergedConfig.canonical) {
      let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.rel = 'canonical';
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.href = mergedConfig.canonical;
    }

    // Cleanup function para remover meta tags dinámicos
    return () => {
      // En casos donde el componente se desmonte, podríamos querer limpiar
      // algunos meta tags específicos, aunque generalmente los dejamos
      // para que sean sobrescritos por la siguiente página
    };
  }, [config]);
}

/**
 * Hook para establecer meta tags específicos de página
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

  useMetaTags(baseConfig);
}

/**
 * Utilidades para generar meta tags comunes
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
};
