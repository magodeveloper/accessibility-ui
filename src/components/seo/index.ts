// Exportaciones principales de componentes SEO
export { SEOHead, StructuredData } from './SEOHead';
export { StructuredDataUtils } from './structuredDataUtils';
export { PageMetaTags } from './PageMetaTags';
export { GlobalSEOProvider } from './GlobalSEOProvider';

// Re-exportar tipos del hook
export type { SEOConfig, MetaTag } from '@/hooks/useMetaTags';

// Re-exportar hooks
export { useMetaTags, usePageMeta, MetaTagsUtils } from '@/hooks/useMetaTags';
