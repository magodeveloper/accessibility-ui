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
  additionalConfig?: SEOConfig;
}

/**
 * Componente wrapper para aplicar meta tags específicos a cada página
 * Integra los meta tags dinámicos con i18n y routing
 */
export function PageMetaTags({
  pageKey,
  title,
  description,
  keywords,
  canonical,
  ogImage,
  additionalConfig,
}: Readonly<PageMetaTagsProps>) {
  const { t } = useTranslation();
  const location = useLocation();

  // URL canónica automática basada en la ubicación actual
  const automaticCanonical = canonical ?? `${window.location.origin}${location.pathname}`;

  // Obtener configuración base según el tipo de página
  const getBaseConfig = (): SEOConfig => {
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
  };

  const baseConfig = getBaseConfig();

  // Título y descripción con fallback a traducciones
  const pageTitle = title ?? t(`${pageKey}.title`, { defaultValue: baseConfig.title });
  const pageDescription =
    description ?? t(`${pageKey}.description`, { defaultValue: baseConfig.description });

  // Aplicar meta tags usando el hook con configuración completa
  usePageMeta(pageTitle, pageDescription, {
    ...baseConfig,
    keywords: keywords ?? baseConfig.keywords,
    canonical: automaticCanonical,
    ogUrl: automaticCanonical,
    ogImage: ogImage ?? baseConfig.ogImage,
    ...additionalConfig,
  });

  return null; // Este componente no renderiza nada
}
