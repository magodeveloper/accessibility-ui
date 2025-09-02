// import { getCompliance, getRuleset } from 'accessibility-checker';
import type { WCAGVersion, WCAGLevel } from '@/types/common.types';

// TODO: Reinstall accessibility-checker dependency

export type EnrichedAccessibilityResult = {
  ruleId: string;
  message: string;
  level: 'violation' | 'recommendation' | 'potentialViolation' | 'manualCheck' | 'pass';
  snippet: string;
  path: string;
  wcagLevel?: WCAGLevel;
  wcagCriteria?: string[];
  wcagVersions?: WCAGVersion[];
};

type ReportOptions = {
  customHeader?: string;
  logger?: (_msg: string, _context?: Record<string, unknown>) => void;
};

/**
 * Enriquecer los resultados del análisis de accessibility-checker (Equal Access)
 * con metadatos de criterios WCAG, nivel y versiones.
 *
 * @param html - Código HTML a analizar
 * @param options - Configuración opcional: encabezado, logger, etc.
 * @returns Resultados enriquecidos o error lanzado
 */
export const getEnrichedAccessibilityReport = async (
  html: string,
  options?: ReportOptions,
): Promise<EnrichedAccessibilityResult[]> => {
  console.warn('getEnrichedAccessibilityReport is disabled - accessibility-checker not installed');
  console.log('HTML length:', html.length);
  console.log('Options:', options);
  return [];
};
