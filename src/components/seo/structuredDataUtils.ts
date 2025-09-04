/**
 * Utilidades optimizadas para generar structured data Schema.org
 * Incluye tipos y validaciones para mejorar la calidad de los datos estructurados
 */

interface ImageObject {
  '@type': 'ImageObject';
  url: string;
  width?: number;
  height?: number;
  alt?: string;
}

interface Person {
  '@type': 'Person';
  name: string;
  url?: string;
  image?: string;
}

interface Organization {
  '@context': string;
  '@type': 'Organization';
  name: string;
  url: string;
  logo?: ImageObject;
  description?: string;
  contactPoint?: {
    '@type': 'ContactPoint';
    contactType: string;
    email?: string;
    telephone?: string;
  };
  sameAs?: string[];
}

interface WebPage {
  '@context': string;
  '@type': 'WebPage';
  name: string;
  description: string;
  url: string;
  inLanguage?: string;
  isPartOf?: {
    '@type': 'WebSite';
    name: string;
    url: string;
  };
}

interface WebApplication {
  '@context': string;
  '@type': 'WebApplication';
  name: string;
  description: string;
  url: string;
  operatingSystem: string;
  applicationCategory: string;
  offers: {
    '@type': 'Offer';
    price: string;
    priceCurrency: string;
  };
  creator?: Organization;
}

interface Article {
  '@context': string;
  '@type': 'Article';
  headline: string;
  description: string;
  author: Person;
  datePublished: string;
  dateModified?: string;
  url: string;
  inLanguage?: string;
  wordCount?: number;
}

interface BreadcrumbList {
  '@context': string;
  '@type': 'BreadcrumbList';
  itemListElement: Array<{
    '@type': 'ListItem';
    position: number;
    name: string;
    item: string;
  }>;
}

export const StructuredDataUtils = {
  /**
   * Schema optimizado para la organización
   */
  organization: (
    name: string,
    url: string,
    logo?: string,
    description?: string,
    contactEmail?: string,
  ): Organization => ({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name,
    url,
    ...(logo && {
      logo: {
        '@type': 'ImageObject',
        url: logo,
        width: 512,
        height: 512,
        alt: `Logo de ${name}`,
      },
    }),
    ...(description && { description }),
    ...(contactEmail && {
      contactPoint: {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        email: contactEmail,
      },
    }),
  }),

  /**
   * Schema optimizado para una página web
   */
  webpage: (
    name: string,
    description: string,
    url: string,
    language = 'es-ES',
    siteName?: string,
    siteUrl?: string,
  ): WebPage => ({
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name,
    description,
    url,
    inLanguage: language,
    ...(siteName &&
      siteUrl && {
        isPartOf: {
          '@type': 'WebSite',
          name: siteName,
          url: siteUrl,
        },
      }),
  }),

  /**
   * Schema optimizado para aplicación web
   */
  webApplication: (
    name: string,
    description: string,
    url: string,
    operatingSystem = 'All',
    organizationName?: string,
    organizationUrl?: string,
  ): WebApplication => ({
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name,
    description,
    url,
    operatingSystem,
    applicationCategory: 'WebApplication',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    ...(organizationName &&
      organizationUrl && {
        creator: {
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: organizationName,
          url: organizationUrl,
        },
      }),
  }),

  /**
   * Schema optimizado para artículo/reporte
   */
  article: (params: {
    headline: string;
    description: string;
    author: string;
    datePublished: string;
    url: string;
    dateModified?: string;
    authorUrl?: string;
    language?: string;
    wordCount?: number;
  }): Article => ({
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: params.headline,
    description: params.description,
    author: {
      '@type': 'Person',
      name: params.author,
      ...(params.authorUrl && { url: params.authorUrl }),
    },
    datePublished: params.datePublished,
    ...(params.dateModified && { dateModified: params.dateModified }),
    url: params.url,
    inLanguage: params.language ?? 'es-ES',
    ...(params.wordCount && { wordCount: params.wordCount }),
  }),

  /**
   * Schema optimizado para breadcrumbs
   */
  breadcrumbs: (items: Array<{ name: string; url: string }>): BreadcrumbList => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  }),

  /**
   * Schema para FAQ (Preguntas Frecuentes)
   */
  faq: (questions: Array<{ question: string; answer: string }>) => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: questions.map(qa => ({
      '@type': 'Question',
      name: qa.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: qa.answer,
      },
    })),
  }),

  /**
   * Schema para Software (aplicaciones)
   */
  softwareApplication: (
    name: string,
    description: string,
    url: string,
    version?: string,
    operatingSystem = 'Any',
    softwareCategory = 'WebApplication',
  ) => ({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name,
    description,
    url,
    applicationCategory: softwareCategory,
    operatingSystem,
    ...(version && { softwareVersion: version }),
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  }),
};
