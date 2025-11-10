/**
 * @fileoverview Sistema de Navegación por Tabs para Resultados de Análisis de Accesibilidad
 *
 * @module components/analysis/results/ResultsTabs
 *
 * @description
 * Componente de navegación por pestañas que organiza y presenta los resultados del análisis
 * de accesibilidad web en 4 categorías diferentes según su estado y necesidad de acción.
 *
 * **Arquitectura del componente:**
 * ```
 * ResultsTabs
 * ├── Navegación de Tabs (siempre visible)
 * │   ├── Tab Violations (errores)
 * │   ├── Tab Incomplete (revisión manual)
 * │   ├── Tab Passes (exitosos)
 * │   └── Tab Inapplicable (no aplicables)
 * └── Contenido del Tab Activo
 *     ├── Header (título + descripción + contadores)
 *     └── Lista de ErrorGroupCard agrupados por ruleId
 * ```
 *
 * **Características principales:**
 * - **Navegación por tabs**: 4 categorías con contadores en tiempo real
 * - **Agrupación inteligente**: Errores agrupados por ruleId (regla WCAG)
 * - **Estado persistente**: Mantiene tab activo entre re-renders
 * - **Callback de cambio**: Notifica al padre cuando cambia el tab
 * - **Estado vacío**: Mensaje amigable cuando no hay datos
 * - **Responsive**: Scroll horizontal en tabs para móviles
 * - **Accesibilidad**: ARIA labels, navegación por teclado, indicadores visuales
 *
 * **Categorías de resultados (tabs):**
 *
 * | Tab | Propósito | Acción Requerida | Color | Prioridad |
 * |-----|-----------|------------------|-------|-----------|
 * | **Violations** | Errores confirmados | Corregir obligatoriamente | Rojo | Alta |
 * | **Incomplete** | Requieren revisión | Verificar manualmente | Amarillo | Media |
 * | **Passes** | Tests exitosos | Ninguna (informativo) | Verde | - |
 * | **Inapplicable** | Reglas no aplicables | Ninguna (contexto) | Gris | - |
 *
 * **1. Violations (Violaciones)**
 * - **Descripción**: Errores detectados automáticamente por las herramientas
 * - **Significado**: Incumplimiento confirmado de criterios WCAG
 * - **Acción requerida**: DEBE corregirse antes de producción
 * - **Ejemplos**:
 *   - Imágenes sin atributo alt
 *   - Contraste de color insuficiente
 *   - Formularios sin labels
 *   - Enlaces sin texto descriptivo
 * - **Color**: Rojo (danger) - Indica urgencia
 * - **Prioridad**: Alta - Estos errores bloquean la accesibilidad
 *
 * **2. Incomplete (Revisión Manual)**
 * - **Descripción**: Tests que no pudieron completarse automáticamente
 * - **Significado**: Requieren verificación humana para determinar si son errores
 * - **Acción requerida**: DEBERÍA revisarse manualmente por experto
 * - **Ejemplos**:
 *   - Alternativas de texto que pueden ser vagas
 *   - Estructura de headings sospechosa
 *   - Posibles problemas de navegación
 *   - Controles que necesitan verificación de contexto
 * - **Color**: Amarillo (warning) - Indica precaución
 * - **Prioridad**: Media - No son errores confirmados pero merecen atención
 *
 * **3. Passes (Pasados)**
 * - **Descripción**: Tests que pasaron exitosamente
 * - **Significado**: Cumplimiento confirmado de criterios WCAG
 * - **Acción requerida**: Ninguna (solo informativo)
 * - **Ejemplos**:
 *   - Todas las imágenes tienen alt apropiado
 *   - Contraste suficiente en todos los elementos
 *   - Navegación por teclado funcional
 *   - Semántica HTML correcta
 * - **Color**: Verde (success) - Indica éxito
 * - **Utilidad**: Confirmar que ciertas áreas están bien implementadas
 *
 * **4. Inapplicable (No Aplicables)**
 * - **Descripción**: Reglas WCAG que no aplican al contenido analizado
 * - **Significado**: La página no contiene elementos afectados por estas reglas
 * - **Acción requerida**: Ninguna (solo contexto)
 * - **Ejemplos**:
 *   - Regla de videos si no hay videos en la página
 *   - Regla de audio si no hay audio
 *   - Regla de tablas si no hay tablas
 * - **Color**: Gris (neutral) - Indica información contextual
 * - **Utilidad**: Entender cobertura del análisis
 *
 * **Sistema de agrupación:**
 *
 * Los resultados se agrupan por `ruleId` (identificador de regla WCAG):
 *
 * ```
 * Input: [
 *   { id: 'color-contrast', nodes: [...] },
 *   { id: 'color-contrast', nodes: [...] },
 *   { id: 'image-alt', nodes: [...] }
 * ]
 *
 * Output: [
 *   { ruleId: 'color-contrast', items: [...], count: 2 },
 *   { ruleId: 'image-alt', items: [...], count: 1 }
 * ]
 * ```
 *
 * **Ventajas de agrupar por ruleId:**
 * - Evita duplicación visual de la misma regla
 * - Facilita identificar patrones de errores
 * - Permite priorizar correcciones por tipo de problema
 * - Reduce saturación visual en la UI
 * - Cada grupo muestra todos los nodos afectados
 *
 * **Flujo de interacción:**
 * ```
 * 1. Usuario hace clic en tab → handleTabChange se ejecuta
 * 2. Estado local actualiza activeTab
 * 3. Callback onTabChange notifica al padre (opcional)
 * 4. getActiveData() retorna datos según tab activo
 * 5. groupByRuleId() agrupa datos por regla
 * 6. Renderiza lista de ErrorGroupCard
 * ```
 *
 * **Contadores dinámicos:**
 * - Cada tab muestra cantidad total de items en badge
 * - Header muestra total de items + cantidad de reglas agrupadas
 * - Actualización automática cuando cambian las props
 * - Badge con colores según estado activo/inactivo
 *
 * **Estados del componente:**
 * - `activeTab`: Tab actualmente seleccionado (state local)
 * - `activeData`: Datos del tab activo (computed)
 * - `groupedData`: Datos agrupados por ruleId (computed)
 *
 * **Responsive design:**
 * - Desktop: Todos los tabs visibles horizontalmente
 * - Tablet/Mobile: Scroll horizontal en navegación de tabs
 * - Touch-friendly: Botones de tabs con padding adecuado
 * - Overflow-x-auto: Permite desplazamiento sin romper layout
 *
 * @example
 * // Uso básico con tab por defecto
 * ```tsx
 * import { ResultsTabs } from '@/components/analysis/results';
 *
 * <ResultsTabs
 *   violations={violations}
 *   incomplete={incomplete}
 *   passes={passes}
 *   inapplicable={inapplicable}
 * />
 * ```
 *
 * @example
 * // Con tab inicial personalizado y callback
 * ```tsx
 * const [currentTab, setCurrentTab] = useState<TabType>('incomplete');
 *
 * <ResultsTabs
 *   violations={violations}
 *   incomplete={incomplete}
 *   passes={passes}
 *   inapplicable={inapplicable}
 *   defaultTab="incomplete"
 *   onTabChange={(tab) => {
 *     setCurrentTab(tab);
 *     console.log('Navegó a tab:', tab);
 *   }}
 * />
 * ```
 *
 * @example
 * // Control externo del tab activo
 * ```tsx
 * const [activeTab, setActiveTab] = useState<TabType>('violations');
 *
 * // Botones externos
 * <button onClick={() => setActiveTab('passes')}>Ver pasados</button>
 *
 * // Tabs sincronizados
 * <ResultsTabs
 *   {...data}
 *   defaultTab={activeTab}
 *   onTabChange={setActiveTab}
 * />
 * ```
 *
 * @dependencies
 * - **react**: useState para estado del tab activo
 * - **ErrorGroupCard**: Componente hijo para mostrar grupos de errores
 * - **@/types/analysis.types**: GatewayAnalysisResultItem type
 *
 * @performance
 * - Agrupación: O(n) - Single pass por datos
 * - Re-renders: Solo cuando cambia activeTab o props
 * - Computed values: getActiveData() y groupByRuleId() ejecutados en render
 * - Map sobre tabs: O(1) - Solo 4 iteraciones
 *
 * @accessibility
 * - Navegación ARIA: aria-label="Tabs" en nav
 * - Estado activo: aria-current="page" en tab seleccionado
 * - Navegación por teclado: Botones nativos funcionales
 * - Indicadores visuales: Border-bottom en tab activo
 * - Colores contrastados: Cumple WCAG AA
 * - Semántica: nav > button para tabs
 *
 * @technical
 * **Helpers implementados:**
 * - `groupByRuleId()`: Agrupa items por identificador de regla
 * - `getActiveData()`: Switch que retorna datos según tab activo
 * - `handleTabChange()`: Actualiza estado y notifica al padre
 *
 * **Configuración de tabs (TAB_CONFIG):**
 * - Define labels, descripciones, colores por cada categoría
 * - Tipado con `as const` para type safety
 * - Usado para generar tabs dinámicamente
 * - Sin emojis (removidos para profesionalismo)
 *
 * **Consideraciones de UX:**
 * - Violations como tab por defecto (más importante)
 * - Badge con contadores siempre visible
 * - Descripción de cada categoría en header
 * - Mensaje amigable cuando no hay datos
 * - Colores semánticos consistentes con sistema
 * - Scroll horizontal en móviles sin perder tabs
 *
 * @see {@link ResultsTabsProps} Props del componente
 * @see {@link TabType} Tipos de tabs disponibles
 * @see {@link ErrorGroupCard} Componente hijo para grupos
 * @see {@link AnalysisResults} Componente padre que orquesta
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2024-11-09
 * @updated 2024-11-09 - Componente creado con sistema de tabs completo
 */

import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { GatewayAnalysisResultItem } from '@/types/analysis.types';

import { ErrorGroupCard } from './ErrorGroupCard';

/**
 * Tipo de tab disponible
 */
export type TabType = 'violations' | 'incomplete' | 'passes' | 'inapplicable';

/**
 * Props para ResultsTabs
 */
export interface ResultsTabsProps {
  /** Errores (violations) */
  violations: GatewayAnalysisResultItem[];
  /** Necesitan revisión manual (incomplete) */
  incomplete: GatewayAnalysisResultItem[];
  /** Tests pasados (passes) */
  passes: GatewayAnalysisResultItem[];
  /** No aplicables (inapplicable) */
  inapplicable: GatewayAnalysisResultItem[];
  /** Tab activo por defecto */
  defaultTab?: TabType;
  /** Callback cuando cambia el tab */
  onTabChange?: (tab: TabType) => void;
}

/**
 * Configuración de tabs con internacionalización
 */
const getTabConfig = (t: (key: string) => string) =>
  ({
    violations: {
      label: t('results.tabs.violations.label'),
      icon: '🔴',
      description: t('results.tabs.violations.description'),
      color: 'border-red-500 text-red-700 bg-red-50',
      activeColor: 'border-red-600 bg-red-600 text-white',
    },
    incomplete: {
      label: t('results.tabs.incomplete.label'),
      icon: '🟡',
      description: t('results.tabs.incomplete.description'),
      color: 'border-yellow-500 text-yellow-700 bg-yellow-50',
      activeColor: 'border-yellow-600 bg-yellow-600 text-white',
    },
    passes: {
      label: t('results.tabs.passes.label'),
      icon: '🟢',
      description: t('results.tabs.passes.description'),
      color: 'border-green-500 text-green-700 bg-green-50',
      activeColor: 'border-green-600 bg-green-600 text-white',
    },
    inapplicable: {
      label: t('results.tabs.inapplicable.label'),
      icon: '⚪',
      description: t('results.tabs.inapplicable.description'),
      color: 'border-gray-400 text-gray-700 bg-gray-50',
      activeColor: 'border-gray-600 bg-gray-600 text-white',
    },
  }) as const;

/**
 * Agrupa errores por id (ruleId)
 */
const groupByRuleId = (items: GatewayAnalysisResultItem[]) => {
  const groups = new Map<string, GatewayAnalysisResultItem[]>();

  for (const item of items) {
    const existing = groups.get(item.id);
    if (existing) {
      existing.push(item);
    } else {
      groups.set(item.id, [item]);
    }
  }

  return Array.from(groups.entries()).map(([ruleId, items]) => ({
    ruleId,
    items,
    count: items.length,
  }));
};

/**
 * Componente de tabs para resultados
 */
export function ResultsTabs({
  violations,
  incomplete,
  passes,
  inapplicable,
  defaultTab = 'violations',
  onTabChange,
}: Readonly<ResultsTabsProps>) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabType>(defaultTab);

  const TAB_CONFIG = getTabConfig(t);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  // Obtener datos del tab activo
  const getActiveData = () => {
    switch (activeTab) {
      case 'violations':
        return violations;
      case 'incomplete':
        return incomplete;
      case 'passes':
        return passes;
      case 'inapplicable':
        return inapplicable;
      default:
        return [];
    }
  };

  const activeData = getActiveData();
  const groupedData = groupByRuleId(activeData);

  return (
    <div className="space-y-6">
      {/* Tabs Navigation */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-2 overflow-x-auto" aria-label="Tabs">
          {(Object.keys(TAB_CONFIG) as TabType[]).map(tab => {
            const config = TAB_CONFIG[tab];
            let count = 0;
            if (tab === 'violations') count = violations.length;
            else if (tab === 'incomplete') count = incomplete.length;
            else if (tab === 'passes') count = passes.length;
            else count = inapplicable.length;

            const isActive = activeTab === tab;

            return (
              <button
                key={tab}
                onClick={() => handleTabChange(tab)}
                className={`
                  flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors
                  ${
                    isActive
                      ? 'border-blue-600 text-blue-600'
                      : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-800'
                  }
                `}
                aria-current={isActive ? 'page' : undefined}
              >
                <span className="text-lg">{config.icon}</span>
                <span>{config.label}</span>
                <span
                  className={`
                    rounded-full px-2 py-0.5 text-xs font-semibold
                    ${isActive ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-700'}
                  `}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-4">
        {/* Header con descripción */}
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold">{TAB_CONFIG[activeTab].label}</h3>
            <p className="mt-1 text-sm text-gray-600">{TAB_CONFIG[activeTab].description}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600">{t('results.tabs.total')}</p>
            <p className="text-2xl font-bold">{activeData.length}</p>
            <p className="text-xs text-gray-500">
              {groupedData.length} {t('results.tabs.rules')}
            </p>
          </div>
        </div>

        {/* Lista de errores agrupados */}
        {groupedData.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-12 text-center">
            <p className="text-lg font-medium text-gray-600">
              {t('results.tabs.noData', { tab: TAB_CONFIG[activeTab].label.toLowerCase() })}
            </p>
            <p className="mt-2 text-sm text-gray-500">{TAB_CONFIG[activeTab].description}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {groupedData.map(group => (
              <ErrorGroupCard
                key={group.ruleId}
                ruleId={group.ruleId}
                items={group.items}
                count={group.count}
                type={activeTab}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
