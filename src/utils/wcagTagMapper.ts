import { wcagCriteriaMetadata } from '@/data/wcagCriteriaMetadata';

export const axeTagToWcagCriterion = (tag: string): string | null => {
  const regex = /^wcag(\d)(\d{1,2})(\d)$/i;
  const match = regex.exec(tag.trim());
  if (!match) return null;

  const [, p, g, c] = match;
  const id = `${p}.${parseInt(g, 10)}.${c}`;
  const exists = wcagCriteriaMetadata.some(criterion => criterion.id === id);
  return exists ? id : null;
};
