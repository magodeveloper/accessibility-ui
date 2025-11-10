/**
 * @fileoverview Card Expandible de Agrupación de Errores de Accesibilidad
 *
 * @module components/analysis/results/ErrorGroupCard
 *
 * @description
 * Componente que agrupa y visualiza múltiples errores de accesibilidad que pertenecen a la misma regla WCAG.
 * Proporciona una interfaz colapsable para revisar detalles de cada violación individual.
 *
 * **Características principales:**
 * - **Agrupación inteligente**: Agrupa errores por `ruleId` para evitar duplicación visual
 * - **Vista resumida**: Muestra métricas clave (ocurrencias, nodos afectados) sin expandir
 * - **Detalles expandibles**: Revela selectores CSS, HTML y descripción del problema al hacer clic
 * - **Codificación por color**: Visualiza severidad mediante bordes de colores (rojo, amarillo, verde, gris)
 * - **WCAG compliance**: Muestra nivel WCAG (A, AA, AAA) y criterios específicos
 * - **Documentación externa**: Links directos a documentación oficial de la regla
 * - **Responsive**: Adaptable a diferentes tamaños de pantalla
 * - **Accesibilidad**: `aria-expanded` para tecnologías asistivas, navegación por teclado
 *
 * **Estructura visual:**
 * ```
 * ┌─────────────────────────────────────────────────┐
 * │ [Título de la Regla]  [CRITICAL] [WCAG AA]     │ ← Header (siempre visible)
 * │   3 ocurrencias  5 nodos  Axe Core             │
 * │   [WCAG 1.4.3 - Contrast (Minimum)]            │
 * │                                          [▼]    │
 * ├─────────────────────────────────────────────────┤
 * │ Ver documentación →                             │ ← Expandido (al hacer clic)
 * │                                                 │
 * │ Nodos Afectados:                                │
 * │ ┌─────────────────────────────────────────────┐ │
 * │ │ Selector: .button > span                    │ │
 * │ │ HTML: <span>Click me</span>                 │ │
 * │ │ Problema: Contraste insuficiente...         │ │
 * │ └─────────────────────────────────────────────┘ │
 * └─────────────────────────────────────────────────┘
 * ```
 *
 * **Mapeo de colores por tipo:**
 * - `violations` → Rojo (border-l-red-500)
 * - `incomplete` → Amarillo (border-l-yellow-500)
 * - `passes` → Verde (border-l-green-500)
 * - `inapplicable` → Gris (border-l-gray-400)
 *
 * **Mapeo de colores por impacto:**
 * - `critical` → Rojo oscuro (bg-red-600)
 * - `serious` → Naranja (bg-orange-600)
 * - `moderate` → Amarillo (bg-yellow-500)
 * - `minor` → Azul (bg-blue-500)
 *
 * @example
 * // Uso básico con grupo de violaciones
 * ```tsx
 * <ErrorGroupCard
 *   ruleId="color-contrast"
 *   items={[
 *     { id: 'color-contrast', help: 'Elements must have sufficient color contrast', ... },
 *     { id: 'color-contrast', help: 'Elements must have sufficient color contrast', ... }
 *   ]}
 *   count={2}
 *   type="violations"
 * />
 * ```
 *
 * @example
 * // Uso con errores incompletos
 * ```tsx
 * <ErrorGroupCard
 *   ruleId="aria-required-attr"
 *   items={incompleteItems}
 *   count={incompleteItems.length}
 *   type="incomplete"
 * />
 * ```
 *
 * @see {@link ResultsTabs} Componente padre que contiene múltiples ErrorGroupCards
 * @see {@link GatewayAnalysisResultItem} Tipo de dato de cada item de error
 * @see {@link TabType} Tipos de categorías de resultados
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2024-11-09
 */

import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { GatewayAnalysisResultItem } from '@/types/analysis.types';

import type { TabType } from './ResultsTabs';

/**
 * Props para ErrorGroupCard
 */
export interface ErrorGroupCardProps {
  /** ID de la regla */
  ruleId: string;
  /** Items del grupo */
  items: GatewayAnalysisResultItem[];
  /** Cantidad de ocurrencias */
  count: number;
  /** Tipo de tab */
  type: TabType;
}

/**
 * Obtiene el color según el tipo de error
 */
const getTypeColor = (type: TabType): string => {
  switch (type) {
    case 'violations':
      return 'border-l-red-500 bg-red-50';
    case 'incomplete':
      return 'border-l-yellow-500 bg-yellow-50';
    case 'passes':
      return 'border-l-green-500 bg-green-50';
    case 'inapplicable':
      return 'border-l-gray-400 bg-gray-50';
    default:
      return 'border-l-gray-400 bg-gray-50';
  }
};

/**
 * Obtiene el color del badge de impacto
 */
const getImpactColor = (impact: string): string => {
  switch (impact) {
    case 'critical':
      return 'bg-red-600 text-white';
    case 'serious':
      return 'bg-orange-600 text-white';
    case 'moderate':
      return 'bg-yellow-500 text-white';
    case 'minor':
      return 'bg-blue-500 text-white';
    default:
      return 'bg-gray-500 text-white';
  }
};

/**
 * Card de grupo de errores
 */
export function ErrorGroupCard({
  ruleId: _ruleId,
  items,
  count,
  type,
}: Readonly<ErrorGroupCardProps>) {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);

  // Tomar el primer item para información general
  const firstItem = items[0];
  if (!firstItem) return null;

  // Contar nodos afectados totales
  const totalNodes = items.reduce((sum, item) => sum + item.nodes.length, 0);

  return (
    <div
      className={`rounded-lg border-l-4 ${getTypeColor(type)} border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-md`}
    >
      {/* Header - Siempre visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-6 py-4 text-left"
        aria-label={
          isExpanded
            ? t('analysis.results.errorGroup.collapse', 'Colapsar detalles de {{help}}', {
                help: firstItem.help,
              })
            : t('analysis.results.errorGroup.expand', 'Expandir detalles de {{help}}', {
                help: firstItem.help,
              })
        }
        {...(isExpanded ? { 'aria-expanded': true } : { 'aria-expanded': false })}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            {/* Título y badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-semibold text-gray-900">{firstItem.help}</h4>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-semibold uppercase ${getImpactColor(firstItem.impact)}`}
              >
                {firstItem.impact}
              </span>
              {firstItem.wcag.level && (
                <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800">
                  WCAG {firstItem.wcag.level}
                </span>
              )}
            </div>

            {/* Metadata */}
            <div className="mt-2 flex items-center gap-4 text-sm text-gray-600">
              <span>
                <strong>{count}</strong>{' '}
                {t('analysis.results.errorGroup.occurrences', {
                  count,
                  defaultValue: '{{count}} ocurrencia',
                  defaultValue_other: '{{count}} ocurrencias',
                })}
              </span>
              <span>
                <strong>{totalNodes}</strong>{' '}
                {t('analysis.results.errorGroup.nodes', {
                  count: totalNodes,
                  defaultValue: '{{count}} nodo afectado',
                  defaultValue_other: '{{count}} nodos afectados',
                })}
              </span>
              <span>
                {firstItem.tool === 'axe-core'
                  ? t('analysis.results.errorGroup.tools.axe', 'Axe Core')
                  : t('analysis.results.errorGroup.tools.ibm', 'IBM Equal Access')}
              </span>
            </div>

            {/* WCAG Criteria */}
            {firstItem.wcag.criterion && (
              <div className="mt-2">
                <span className="rounded bg-purple-100 px-2 py-0.5 text-xs font-medium text-purple-800">
                  {firstItem.wcag.criterion}
                </span>
              </div>
            )}
          </div>

          {/* Expand icon */}
          <div className="flex-shrink-0">
            <svg
              className={`h-5 w-5 text-gray-500 transition-transform ${isExpanded ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 9l-7 7-7-7"
              />
            </svg>
          </div>
        </div>
      </button>

      {/* Expanded Content */}
      {isExpanded && (
        <div className="border-t border-gray-200 px-6 py-4">
          {/* Help URL */}
          {firstItem.helpUrl && (
            <div className="mb-4">
              <a
                href={firstItem.helpUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800"
                aria-label={t(
                  'analysis.results.errorGroup.documentation.aria',
                  'Ver documentación sobre {{help}}',
                  { help: firstItem.help },
                )}
              >
                {t('analysis.results.errorGroup.documentation.text', 'Ver documentación')}
                <svg
                  className="h-4 w-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                  />
                </svg>
              </a>
            </div>
          )}

          {/* Nodos afectados */}
          <div>
            <h5 className="mb-2 font-semibold text-gray-900">
              {t('analysis.results.errorGroup.affectedNodes.title', 'Nodos Afectados')}
            </h5>
            <div className="space-y-2">
              {items.map((item, itemIndex) =>
                item.nodes.map((node, nodeIndex) => (
                  <div key={`${itemIndex}-${nodeIndex}`} className="rounded bg-gray-50 p-3 text-sm">
                    {/* Selector */}
                    {node.target && node.target.length > 0 && (
                      <div className="mb-2">
                        <span className="font-medium text-gray-700">
                          {t('analysis.results.errorGroup.affectedNodes.selector', 'Selector')}:
                        </span>
                        <code className="ml-2 rounded bg-gray-800 px-2 py-0.5 text-xs text-gray-100">
                          {node.target.join(' > ')}
                        </code>
                      </div>
                    )}

                    {/* HTML */}
                    {node.html && (
                      <div className="mb-2">
                        <span className="font-medium text-gray-700">HTML:</span>
                        <pre className="mt-1 overflow-x-auto rounded bg-gray-800 p-2 text-xs text-gray-100">
                          {node.html}
                        </pre>
                      </div>
                    )}

                    {/* Failure Summary */}
                    {node.failureSummary && (
                      <div>
                        <span className="font-medium text-gray-700">
                          {t('analysis.results.errorGroup.affectedNodes.problem', 'Problema')}:
                        </span>
                        <p className="mt-1 text-gray-600">{node.failureSummary}</p>
                      </div>
                    )}
                  </div>
                )),
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
