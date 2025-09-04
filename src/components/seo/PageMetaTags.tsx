import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

import { usePageMeta, MetaTagsUtils } from '@/hooks/useMetaTags';
import type { SEOConfig } from '@/hooks/useMetaTags';

type PageUtilityKeys = keyof typeof MetaTagsUtils;

interface PageMetaTagsProps {
  pageKey: PageUtilityKeys;
  title?: string;
  description?: string;
  keywords?: string[];
  canonical?: string;
  ogImage?: string;
  additionalConfig?: Partial<SEOConfig>;
}

/**
 * Componente wrapper optimizado para aplicar meta tags específicos a cada página
 * Integra los meta tags dinámicos con i18n y routing
 */
const PageMetaTags = memo<PageMetaTagsProps>(
  ({ pageKey, title, description, keywords, canonical, ogImage, additionalConfig }) => {
    const { t } = useTranslation();
    const location = useLocation();

    // URL canónica automática basada en la ubicación actual
    const automaticCanonical = useMemo(
      () => canonical ?? `${window.location.origin}${location.pathname}`,
      [canonical, location.pathname],
    );

    // Configuración base memoizada según el tipo de página
    const baseConfig = useMemo((): SEOConfig => {
      switch (pageKey) {
        case 'homePage':
          return MetaTagsUtils.homePage();
        case 'analysisPage':
          return MetaTagsUtils.analysisPage(title);
        case 'reportsPage':
          return MetaTagsUtils.reportsPage();
        case 'userPage':
          return MetaTagsUtils.userPage(title);
        case 'errorPage':
          return MetaTagsUtils.errorPage(404, description ?? 'Page not found');
        default:
          return MetaTagsUtils.homePage();
      }
    }, [pageKey, title, description]);

    // Título y descripción con fallback a traducciones memoizados
    const pageTitle = useMemo(
      () => title ?? t(`${pageKey}.title`, { defaultValue: baseConfig.title }),
      [title, t, pageKey, baseConfig.title],
    );

    const pageDescription = useMemo(
      () => description ?? t(`${pageKey}.description`, { defaultValue: baseConfig.description }),
      [description, t, pageKey, baseConfig.description],
    );

    // Configuración final optimizada
    const finalConfig = useMemo(
      (): Partial<SEOConfig> => ({
        ...baseConfig,
        title: pageTitle,
        description: pageDescription,
        keywords: keywords ?? baseConfig.keywords,
        canonical: automaticCanonical,
        ogUrl: automaticCanonical,
        ogImage: ogImage ?? baseConfig.ogImage,
        ...additionalConfig,
      }),
      [
        baseConfig,
        pageTitle,
        pageDescription,
        keywords,
        automaticCanonical,
        ogImage,
        additionalConfig,
      ],
    );

    // Aplicar meta tags usando el hook con configuración optimizada
    usePageMeta(pageTitle, pageDescription, finalConfig);

    return null; // Este componente no renderiza nada
  },
);

PageMetaTags.displayName = 'PageMetaTags';

export { PageMetaTags };
