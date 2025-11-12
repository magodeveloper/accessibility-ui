/**
 * Mapeo de reglas de accessibility a criterios WCAG
 * Este mapeo conecta las reglas de axe-core y Equal Access con los criterios WCAG correspondientes
 */

export interface WcagMapping {
  criterion: string;
  level: string;
  version: string;
}

// Mapeo de reglas de axe-core a criterios WCAG
export const axeWcagMapping: Record<string, WcagMapping> = {
  'area-alt': { criterion: '1.1.1', level: 'A', version: '2.0' },
  'aria-allowed-attr': { criterion: '4.1.2', level: 'A', version: '2.0' },
  'aria-command-name': { criterion: '4.1.2', level: 'A', version: '2.1' },
  'aria-hidden-body': { criterion: '4.1.2', level: 'A', version: '2.1' },
  'aria-hidden-focus': { criterion: '4.1.2', level: 'A', version: '2.1' },
  'aria-input-field-name': { criterion: '4.1.2', level: 'A', version: '2.1' },
  'aria-label': { criterion: '4.1.2', level: 'A', version: '2.1' },
  'aria-labelledby': { criterion: '4.1.2', level: 'A', version: '2.1' },
  'aria-required-attr': { criterion: '4.1.2', level: 'A', version: '2.0' },
  'aria-required-children': { criterion: '1.3.1', level: 'A', version: '2.0' },
  'aria-required-parent': { criterion: '1.3.1', level: 'A', version: '2.0' },
  'aria-roles': { criterion: '4.1.2', level: 'A', version: '2.0' },
  'aria-toggle-field-name': { criterion: '4.1.2', level: 'A', version: '2.1' },
  'aria-tooltip-name': { criterion: '4.1.2', level: 'A', version: '2.1' },
  'aria-valid-attr-value': { criterion: '4.1.2', level: 'A', version: '2.0' },
  'aria-valid-attr': { criterion: '4.1.2', level: 'A', version: '2.0' },
  'button-name': { criterion: '4.1.2', level: 'A', version: '2.0' },
  bypass: { criterion: '2.4.1', level: 'A', version: '2.0' },
  'color-contrast': { criterion: '1.4.3', level: 'AA', version: '2.0' },
  'color-contrast-enhanced': { criterion: '1.4.6', level: 'AAA', version: '2.0' },
  'document-title': { criterion: '2.4.2', level: 'A', version: '2.0' },
  'duplicate-id': { criterion: '4.1.1', level: 'A', version: '2.0' },
  'duplicate-id-active': { criterion: '4.1.1', level: 'A', version: '2.0' },
  'duplicate-id-aria': { criterion: '4.1.1', level: 'A', version: '2.0' },
  'form-field-multiple-labels': { criterion: '3.3.2', level: 'A', version: '2.0' },
  'frame-title': { criterion: '4.1.2', level: 'A', version: '2.0' },
  'html-has-lang': { criterion: '3.1.1', level: 'A', version: '2.0' },
  'html-lang-valid': { criterion: '3.1.1', level: 'A', version: '2.0' },
  'html-xml-lang-mismatch': { criterion: '3.1.1', level: 'A', version: '2.0' },
  'image-alt': { criterion: '1.1.1', level: 'A', version: '2.0' },
  'input-button-name': { criterion: '4.1.2', level: 'A', version: '2.0' },
  'input-image-alt': { criterion: '1.1.1', level: 'A', version: '2.0' },
  label: { criterion: '4.1.2', level: 'A', version: '2.0' },
  lang: { criterion: '3.1.2', level: 'AA', version: '2.0' },
  'link-in-text-block': { criterion: '1.4.1', level: 'A', version: '2.0' },
  'link-name': { criterion: '2.4.4', level: 'A', version: '2.0' },
  list: { criterion: '1.3.1', level: 'A', version: '2.0' },
  listitem: { criterion: '1.3.1', level: 'A', version: '2.0' },
  'meta-refresh': { criterion: '2.2.1', level: 'A', version: '2.0' },
  'meta-viewport': { criterion: '1.4.4', level: 'AA', version: '2.1' },
  'object-alt': { criterion: '1.1.1', level: 'A', version: '2.0' },
  'role-img-alt': { criterion: '1.1.1', level: 'A', version: '2.1' },
  'scrollable-region-focusable': { criterion: '2.1.1', level: 'A', version: '2.1' },
  'server-side-image-map': { criterion: '2.1.1', level: 'A', version: '2.0' },
  'svg-img-alt': { criterion: '1.1.1', level: 'A', version: '2.1' },
  'td-headers-attr': { criterion: '1.3.1', level: 'A', version: '2.0' },
  'th-has-data-cells': { criterion: '1.3.1', level: 'A', version: '2.0' },
  'valid-lang': { criterion: '3.1.1', level: 'A', version: '2.0' },
  'video-caption': { criterion: '1.2.2', level: 'A', version: '2.0' },
};

/**
 * Obtiene el código WCAG para un ID de regla dado
 * @param ruleId - ID de la regla (ej: "color-contrast")
 * @returns Código WCAG (ej: "1.4.3") o null si no se encuentra
 */
export const getWcagCriterionFromRuleId = (ruleId: string): string | null => {
  const mapping = axeWcagMapping[ruleId];
  return mapping ? mapping.criterion : null;
};
