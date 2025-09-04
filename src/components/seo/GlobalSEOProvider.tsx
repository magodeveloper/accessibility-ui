import { useEffect, memo, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';

import { StructuredDataUtils } from './structuredDataUtils';

/**
 * Componente global optimizado que gestiona structured data y meta tags base de la aplicación
 */
const GlobalSEOProvider = memo(() => {
  const location = useLocation();
  const { t } = useTranslation();

  // Función memoizada para crear/actualizar structured data
  const updateStructuredData = useCallback((id: string, data: object) => {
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
  }, []);

  // Función memoizada para generar breadcrumbs
  const generateBreadcrumbs = useCallback(() => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const breadcrumbs = [{ name: t('home.title', 'Inicio'), url: window.location.origin }];

    let currentPath = '';
    pathSegments.forEach(segment => {
      currentPath += `/${segment}`;
      breadcrumbs.push({
        name: t(`${segment}.title`, { defaultValue: segment }),
        url: `${window.location.origin}${currentPath}`,
      });
    });

    return breadcrumbs;
  }, [location.pathname, t]);

  // Structured data memoizados
  const organizationData = useMemo(
    () =>
      StructuredDataUtils.organization(
        t('appName', 'Accessibility App'),
        window.location.origin,
        '/images/logo.png',
      ),
    [t],
  );

  const webAppData = useMemo(
    () =>
      StructuredDataUtils.webApplication(
        t('appName', 'Accessibility App'),
        t('app.description', 'Aplicación de análisis de accesibilidad web'),
        window.location.origin,
        'Web',
      ),
    [t],
  );

  const breadcrumbsData = useMemo(
    () => StructuredDataUtils.breadcrumbs(generateBreadcrumbs()),
    [generateBreadcrumbs],
  );

  useEffect(() => {
    // Aplicar structured data
    const structuredDataElements = [
      { id: 'organization-ld', data: organizationData },
      { id: 'webapp-ld', data: webAppData },
      { id: 'breadcrumbs-ld', data: breadcrumbsData },
    ];

    structuredDataElements.forEach(({ id, data }) => {
      updateStructuredData(id, data);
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
  }, [organizationData, webAppData, breadcrumbsData, updateStructuredData]);

  return null;
});

GlobalSEOProvider.displayName = 'GlobalSEOProvider';

export { GlobalSEOProvider };
