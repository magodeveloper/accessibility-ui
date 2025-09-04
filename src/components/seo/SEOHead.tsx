import { useEffect, memo, useCallback } from 'react';
import type { ReactNode } from 'react';

import type { SEOConfig } from '@/hooks/useMetaTags';

interface SEOHeadProps {
  config: SEOConfig;
  children?: ReactNode;
}

/**
 * Componente optimizado para gestionar meta tags de forma declarativa
 * Alternativa memoizada al hook useMetaTags para uso en JSX
 */
const SEOHead = memo<SEOHeadProps>(({ config, children }) => {
  // Función memoizada para crear/actualizar meta tags
  const updateMetaTag = useCallback(
    (selector: string, attributes: Record<string, string>, content: string) => {
      let metaElement = document.querySelector(selector) as HTMLMetaElement;
      if (!metaElement) {
        metaElement = document.createElement('meta');
        Object.entries(attributes).forEach(([key, value]) => {
          metaElement.setAttribute(key, value);
        });
        document.head.appendChild(metaElement);
      }
      metaElement.content = content;
    },
    [],
  );

  // Función memoizada para crear/actualizar link tags
  const updateLinkTag = useCallback(
    (selector: string, attributes: Record<string, string>, href: string) => {
      let linkElement = document.querySelector(selector) as HTMLLinkElement;
      if (!linkElement) {
        linkElement = document.createElement('link');
        Object.entries(attributes).forEach(([key, value]) => {
          linkElement.setAttribute(key, value);
        });
        document.head.appendChild(linkElement);
      }
      linkElement.href = href;
    },
    [],
  );

  useEffect(() => {
    // Establecer título
    if (config.title) {
      document.title = config.title;
    }

    // Establecer meta description
    if (config.description) {
      updateMetaTag('meta[name="description"]', { name: 'description' }, config.description);
    }

    // Establecer keywords
    if (config.keywords && config.keywords.length > 0) {
      updateMetaTag('meta[name="keywords"]', { name: 'keywords' }, config.keywords.join(', '));
    }

    // Establecer Open Graph tags
    const ogTags = [
      { property: 'og:title', content: config.ogTitle ?? config.title },
      { property: 'og:description', content: config.ogDescription ?? config.description },
      { property: 'og:image', content: config.ogImage },
      { property: 'og:url', content: config.ogUrl },
      { property: 'og:type', content: config.ogType ?? 'website' },
      { property: 'og:locale', content: config.ogLocale ?? 'es_ES' },
    ];

    ogTags.forEach(({ property, content }) => {
      if (content) {
        updateMetaTag(`meta[property="${property}"]`, { property }, content);
      }
    });

    // Establecer Twitter Card tags
    const twitterTags = [
      { name: 'twitter:card', content: config.twitterCard ?? 'summary_large_image' },
      { name: 'twitter:title', content: config.twitterTitle ?? config.title },
      { name: 'twitter:description', content: config.twitterDescription ?? config.description },
      { name: 'twitter:image', content: config.twitterImage },
      { name: 'twitter:creator', content: config.twitterCreator },
      { name: 'twitter:site', content: config.twitterSite },
    ];

    twitterTags.forEach(({ name, content }) => {
      if (content) {
        updateMetaTag(`meta[name="${name}"]`, { name }, content);
      }
    });

    // Establecer canonical URL
    if (config.canonical) {
      updateLinkTag('link[rel="canonical"]', { rel: 'canonical' }, config.canonical);
    }

    // Establecer meta tags adicionales para SEO
    if (config.robots) {
      updateMetaTag('meta[name="robots"]', { name: 'robots' }, config.robots);
    }

    if (config.viewport) {
      updateMetaTag('meta[name="viewport"]', { name: 'viewport' }, config.viewport);
    }
  }, [config, updateMetaTag, updateLinkTag]);

  return <>{children}</>;
});

SEOHead.displayName = 'SEOHead';

/**
 * Componente optimizado para meta tags específicos de JSON-LD (structured data)
 */
interface StructuredDataProps {
  data: Record<string, unknown>;
}

const StructuredData = memo<StructuredDataProps>(({ data }) => {
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);

    return () => {
      if (document.head.contains(script)) {
        document.head.removeChild(script);
      }
    };
  }, [data]);

  return null;
});

StructuredData.displayName = 'StructuredData';

export { SEOHead, StructuredData };
