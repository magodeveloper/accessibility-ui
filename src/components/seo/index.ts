/**
 * Exportaciones principales de componentes SEO optimizados
 * Incluye componentes memoizados y utilidades de rendimiento
 */

// Componentes principales optimizados
export { SEOHead, StructuredData } from './SEOHead';
export { PageMetaTags } from './PageMetaTags';
export { GlobalSEOProvider } from './GlobalSEOProvider';

// Utilidades de structured data con tipos mejorados
export { StructuredDataUtils } from './structuredDataUtils';

// Re-exportar tipos del hook
export type { SEOConfig, MetaTag } from '@/hooks/useMetaTags';

// Re-exportar hooks optimizados
export { useMetaTags, usePageMeta, MetaTagsUtils } from '@/hooks/useMetaTags';

/**
 * Configuración por defecto para SEO
 */
export const DEFAULT_SEO_CONFIG = {
  titleTemplate: '%s | Accessibility App',
  defaultTitle: 'Accessibility App - Análisis de Accesibilidad Web',
  description: 'Herramienta profesional para análisis y mejora de la accesibilidad web',
  keywords: [
    'accesibilidad web',
    'WCAG',
    'análisis',
    'auditoría',
    'accesibilidad',
    'usabilidad',
    'inclusión digital',
  ],
  ogType: 'website',
  ogLocale: 'es_ES',
  twitterCard: 'summary_large_image',
  robots: 'index,follow',
  viewport: 'width=device-width,initial-scale=1',
} as const;
