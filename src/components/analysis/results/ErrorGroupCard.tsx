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
 * @version 2.0.0 (Converted to Material-UI)
 * @since 2024-11-09
 * @updated 2025-11-11 - Converted from Tailwind to Material-UI with Accordion
 */

import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Link,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { GatewayAnalysisResultItem } from '@/types/analysis.types';

import type { TabType } from './ResultsTabs';
import { WcagBadgeWithTooltip } from './WcagTooltip';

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
 * Obtiene el color del borde izquierdo y el fondo según el tipo de error
 */
const getTypeStyles = (type: TabType) => {
  switch (type) {
    case 'violations':
      return {
        borderLeft: '4px solid',
        borderLeftColor: 'error.main',
        bgcolor: 'error.lighter',
      };
    case 'incomplete':
      return {
        borderLeft: '4px solid',
        borderLeftColor: 'warning.main',
        bgcolor: 'warning.lighter',
      };
    case 'passes':
      return {
        borderLeft: '4px solid',
        borderLeftColor: 'success.main',
        bgcolor: 'success.lighter',
      };
    case 'inapplicable':
    default:
      return {
        borderLeft: '4px solid',
        borderLeftColor: 'grey.400',
        bgcolor: 'grey.50',
      };
  }
};

/**
 * Obtiene el color del Chip de impacto
 */
const getImpactColor = (impact: string): 'error' | 'warning' | 'info' | 'success' | 'default' => {
  switch (impact) {
    case 'critical':
      return 'error';
    case 'serious':
      return 'warning';
    case 'moderate':
      return 'info';
    case 'minor':
      return 'success';
    default:
      return 'default';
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

  const typeStyles = getTypeStyles(type);

  return (
    <Accordion
      expanded={isExpanded}
      onChange={() => setIsExpanded(!isExpanded)}
      sx={{
        ...typeStyles,
        border: 1,
        borderColor: 'divider',
        borderRadius: 1,
        boxShadow: 1,
        '&:hover': {
          boxShadow: 3,
        },
        '&:before': {
          display: 'none', // Remove default MUI divider
        },
      }}
    >
      {/* Header - Siempre visible */}
      <AccordionSummary
        expandIcon={<ExpandMoreIcon />}
        aria-label={
          isExpanded
            ? t('analysis.results.errorGroup.collapse', 'Colapsar detalles de {{help}}', {
                help: firstItem.help,
              })
            : t('analysis.results.errorGroup.expand', 'Expandir detalles de {{help}}', {
                help: firstItem.help,
              })
        }
        sx={{ px: 3, py: 2 }}
      >
        <Box sx={{ width: '100%', mr: 2 }}>
          {/* Título y badges */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', mb: 1 }}>
            <Typography variant="subtitle1" fontWeight="semibold">
              {firstItem.help}
            </Typography>
            <Chip
              label={firstItem.impact.toUpperCase()}
              color={getImpactColor(firstItem.impact)}
              size="small"
              sx={{ fontWeight: 'bold', fontSize: '0.75rem' }}
            />
            {firstItem.wcag.level && (
              <WcagBadgeWithTooltip error={firstItem} variant="secondary" showFullInfo={true} />
            )}
          </Box>

          {/* Metadata */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
            <Typography variant="body2" color="text.secondary">
              <strong>{count}</strong>{' '}
              {t('analysis.results.errorGroup.occurrences', {
                count,
                defaultValue: '{{count}} ocurrencia',
                defaultValue_other: '{{count}} ocurrencias',
              })}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              <strong>{totalNodes}</strong>{' '}
              {t('analysis.results.errorGroup.nodes', {
                count: totalNodes,
                defaultValue: '{{count}} nodo afectado',
                defaultValue_other: '{{count}} nodos afectados',
              })}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {firstItem.tool === 'axe-core'
                ? t('analysis.results.errorGroup.tools.axe', 'Axe Core')
                : t('analysis.results.errorGroup.tools.ibm', 'IBM Equal Access')}
            </Typography>
          </Box>

          {/* WCAG Criteria - with tooltip */}
          {firstItem.wcag.criterion && (
            <Box sx={{ mt: 1 }}>
              <WcagBadgeWithTooltip error={firstItem} variant="outline" showFullInfo={false} />
            </Box>
          )}
        </Box>
      </AccordionSummary>

      {/* Expanded Content */}
      <AccordionDetails sx={{ px: 3, py: 2, borderTop: 1, borderColor: 'divider' }}>
        {/* Help URL */}
        {firstItem.helpUrl && (
          <Box sx={{ mb: 2 }}>
            <Link
              href={firstItem.helpUrl}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.5,
                fontSize: '0.875rem',
                fontWeight: 'medium',
              }}
              aria-label={t(
                'analysis.results.errorGroup.documentation.aria',
                'Ver documentación sobre {{help}}',
                { help: firstItem.help },
              )}
            >
              {t('analysis.results.errorGroup.documentation.text', 'Ver documentación')}
              <OpenInNewIcon sx={{ fontSize: '1rem' }} />
            </Link>
          </Box>
        )}

        {/* Nodos afectados */}
        <Box>
          <Typography variant="subtitle2" fontWeight="semibold" sx={{ mb: 1 }}>
            {t('analysis.results.errorGroup.affectedNodes.title', 'Nodos Afectados')}
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {items.map((item, itemIndex) =>
              item.nodes.map((node, nodeIndex) => (
                <Box
                  key={`${itemIndex}-${nodeIndex}`}
                  sx={{
                    bgcolor: 'grey.50',
                    borderRadius: 1,
                    p: 1.5,
                  }}
                >
                  {/* Selector */}
                  {node.target && node.target.length > 0 && (
                    <Box sx={{ mb: 1 }}>
                      <Typography
                        component="span"
                        variant="body2"
                        fontWeight="medium"
                        color="text.secondary"
                      >
                        {t('analysis.results.errorGroup.affectedNodes.selector', 'Selector')}:
                      </Typography>
                      <Box
                        component="code"
                        sx={{
                          ml: 1,
                          px: 1,
                          py: 0.25,
                          borderRadius: 0.5,
                          bgcolor: 'grey.800',
                          color: 'grey.100',
                          fontSize: '0.75rem',
                          fontFamily: 'monospace',
                        }}
                      >
                        {node.target.join(' > ')}
                      </Box>
                    </Box>
                  )}

                  {/* HTML */}
                  {node.html && (
                    <Box sx={{ mb: 1 }}>
                      <Typography
                        component="span"
                        variant="body2"
                        fontWeight="medium"
                        color="text.secondary"
                      >
                        HTML:
                      </Typography>
                      <Box
                        component="pre"
                        sx={{
                          mt: 0.5,
                          p: 1,
                          borderRadius: 0.5,
                          bgcolor: 'grey.800',
                          color: 'grey.100',
                          fontSize: '0.75rem',
                          fontFamily: 'monospace',
                          overflowX: 'auto',
                        }}
                      >
                        {node.html}
                      </Box>
                    </Box>
                  )}

                  {/* Failure Summary */}
                  {node.failureSummary && (
                    <Box>
                      <Typography
                        component="span"
                        variant="body2"
                        fontWeight="medium"
                        color="text.secondary"
                      >
                        {t('analysis.results.errorGroup.affectedNodes.problem', 'Problema')}:
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                        {node.failureSummary}
                      </Typography>
                    </Box>
                  )}
                </Box>
              )),
            )}
          </Box>
        </Box>
      </AccordionDetails>
    </Accordion>
  );
}
