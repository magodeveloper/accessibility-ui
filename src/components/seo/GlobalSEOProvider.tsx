import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

import { StructuredDataUtils } from './structuredDataUtils';

/**
 * Componente global que gestiona structured data y meta tags base de la aplicación
 */
export function GlobalSEOProvider() {
  const location = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    // Structured data de la organización (siempre presente)
    const organizationData = StructuredDataUtils.organization(
      t('appName'),
      window.location.origin,
      '/images/logo.png',
    );

    // Structured data de la aplicación web
    const webAppData = StructuredDataUtils.webApplication(
      t('appName'),
      t('app.description'),
      window.location.origin,
      'Web',
    );

    // Breadcrumbs automáticos basados en la ruta
    const generateBreadcrumbs = () => {
      const pathSegments = location.pathname.split('/').filter(Boolean);
      const breadcrumbs = [{ name: t('home.title'), url: window.location.origin }];

      let currentPath = '';
      pathSegments.forEach(segment => {
        currentPath += `/${segment}`;
        breadcrumbs.push({
          name: t(`${segment}.title`, { defaultValue: segment }),
          url: `${window.location.origin}${currentPath}`,
        });
      });

      return breadcrumbs;
    };

    const breadcrumbsData = StructuredDataUtils.breadcrumbs(generateBreadcrumbs());

    // Aplicar structured data
    const structuredDataElements = [
      { id: 'organization-ld', data: organizationData },
      { id: 'webapp-ld', data: webAppData },
      { id: 'breadcrumbs-ld', data: breadcrumbsData },
    ];

    structuredDataElements.forEach(({ id, data }) => {
      // Remover elemento existente si existe
      const existing = document.getElementById(id);
      if (existing) {
        existing.remove();
      }

      // Crear nuevo elemento
      const script = document.createElement('script');
      script.id = id;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(data);
      document.head.appendChild(script);
    });

    // Cleanup function
    return () => {
      structuredDataElements.forEach(({ id }) => {
        const element = document.getElementById(id);
        if (element) {
          element.remove();
        }
      });
    };
  }, [location.pathname, t]);

  return null;
}
