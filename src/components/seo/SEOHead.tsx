import { useEffect } from 'react';
import type { ReactNode } from 'react';

import type { SEOConfig } from '@/hooks/useMetaTags';

interface SEOHeadProps {
  config: SEOConfig;
  children?: ReactNode;
}

/**
 * Componente para gestionar meta tags de forma declarativa
 * Alternativa al hook useMetaTags para uso en JSX
 */
export function SEOHead({ config, children }: Readonly<SEOHeadProps>) {
  useEffect(() => {
    // Establecer título
    if (config.title) {
      document.title = config.title;
    }

    // Establecer meta description
    if (config.description) {
      let metaDesc = document.querySelector('meta[name="description"]') as HTMLMetaElement;
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.name = 'description';
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = config.description;
    }

    // Establecer keywords
    if (config.keywords && config.keywords.length > 0) {
      let metaKeywords = document.querySelector('meta[name="keywords"]') as HTMLMetaElement;
      if (!metaKeywords) {
        metaKeywords = document.createElement('meta');
        metaKeywords.name = 'keywords';
        document.head.appendChild(metaKeywords);
      }
      metaKeywords.content = config.keywords.join(', ');
    }

    // Establecer Open Graph tags
    const ogTags = [
      { property: 'og:title', content: config.ogTitle ?? config.title },
      { property: 'og:description', content: config.ogDescription ?? config.description },
      { property: 'og:image', content: config.ogImage },
      { property: 'og:url', content: config.ogUrl },
      { property: 'og:type', content: config.ogType ?? 'website' },
    ];

    ogTags.forEach(({ property, content }) => {
      if (content) {
        let ogMeta = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement;
        if (!ogMeta) {
          ogMeta = document.createElement('meta');
          ogMeta.setAttribute('property', property);
          document.head.appendChild(ogMeta);
        }
        ogMeta.content = content;
      }
    });

    // Establecer Twitter Card tags
    const twitterTags = [
      { name: 'twitter:card', content: config.twitterCard ?? 'summary_large_image' },
      { name: 'twitter:title', content: config.twitterTitle ?? config.title },
      { name: 'twitter:description', content: config.twitterDescription ?? config.description },
      { name: 'twitter:image', content: config.twitterImage },
    ];

    twitterTags.forEach(({ name, content }) => {
      if (content) {
        let twitterMeta = document.querySelector(`meta[name="${name}"]`) as HTMLMetaElement;
        if (!twitterMeta) {
          twitterMeta = document.createElement('meta');
          twitterMeta.name = name;
          document.head.appendChild(twitterMeta);
        }
        twitterMeta.content = content;
      }
    });

    // Establecer canonical URL
    if (config.canonical) {
      let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (!canonical) {
        canonical = document.createElement('link');
        canonical.rel = 'canonical';
        document.head.appendChild(canonical);
      }
      canonical.href = config.canonical;
    }
  }, [config]);

  return <>{children}</>;
}

/**
 * Componente para meta tags específicos de JSON-LD (structured data)
 */
interface StructuredDataProps {
  data: Record<string, unknown>;
}

export function StructuredData({ data }: Readonly<StructuredDataProps>) {
  useEffect(() => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);

    return () => {
      document.head.removeChild(script);
    };
  }, [data]);

  return null;
}
