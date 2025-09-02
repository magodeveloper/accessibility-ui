import { wcagCriteriaMetadata } from '@/data/wcagCriteriaMetadata';
import type { WcagCriterionMetadata } from '@/data/wcagCriteriaMetadata';

/**
 * Convierte un tag de análisis de accesibilidad como "wcag121" a "1.2.1".
 */
const parseWcagTag = (tag: string): string | null => {
  const wcagRegex = /^wcag(\d)(\d)(\d)$/i; // Ignora mayúsculas/minúsculas
  const match = wcagRegex.exec(tag);
  return match ? `${match[1]}.${match[2]}.${match[3]}` : null;
};

/**
 * Mapea una lista de tags WCAG a sus metadatos completos.
 * Elimina duplicados y omite tags no reconocidos.
 */
export const mapWcagTagsToMetadata = (tags: string[]): WcagCriterionMetadata[] => {
  const uniqueIds = Array.from(
    new Set(tags.map(parseWcagTag).filter((id): id is string => id !== null)),
  );

  return uniqueIds
    .map(id => wcagCriteriaMetadata.find(c => c.id === id))
    .filter((meta): meta is WcagCriterionMetadata => !!meta);
};
