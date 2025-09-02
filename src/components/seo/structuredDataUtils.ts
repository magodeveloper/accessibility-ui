/**
 * Utilidades para generar structured data comunes
 */
export const StructuredDataUtils = {
  /**
   * Schema para la organización
   */
  organization: (name: string, url: string, logo?: string) => ({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    url,
    logo: logo ? { '@type': 'ImageObject', url: logo } : undefined,
  }),

  /**
   * Schema para una página web
   */
  webpage: (name: string, description: string, url: string) => ({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    description,
    url,
  }),

  /**
   * Schema para aplicación web
   */
  webApplication: (name: string, description: string, url: string, operatingSystem?: string) => ({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url,
    operatingSystem: operatingSystem ?? 'All',
    applicationCategory: 'WebApplication',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  }),

  /**
   * Schema para artículo/reporte
   */
  article: (
    headline: string,
    description: string,
    author: string,
    datePublished: string,
    url: string,
  ) => ({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline,
    description,
    author: {
      '@type': 'Person',
      name: author,
    },
    datePublished,
    url,
  }),

  /**
   * Schema para breadcrumbs
   */
  breadcrumbs: (items: Array<{ name: string; url: string }>) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }),
};
