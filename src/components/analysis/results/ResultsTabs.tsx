/**
 * @file ResultsTabs.tsx
 * @description Sistema de tabs para navegar entre categorías de resultados
 *
 * @component ResultsTabs
 * @description Tabs para categorizar resultados por tipo:
 * - violations: Errores que deben corregirse
 * - incomplete: Necesitan revisión manual
 * - passes: Tests pasados
 * - inapplicable: No aplicables
 *
 * @example
 * ```tsx
 * <ResultsTabs
 *   violations={violations}
 *   incomplete={incomplete}
 *   passes={passes}
 *   inapplicable={inapplicable}
 *   activeTab="violations"
 *   onTabChange={(tab) => setActiveTab(tab)}
 * />
 * ```
 *
 * @created 2025-11-09
 * @author Accessibility Analysis Team
 */

import { useState } from 'react';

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
 * Configuración de tabs
 */
const TAB_CONFIG = {
  violations: {
    label: 'Violaciones',
    icon: '🔴',
    description: 'Errores que deben corregirse',
    color: 'border-red-500 text-red-700 bg-red-50',
    activeColor: 'border-red-600 bg-red-600 text-white',
  },
  incomplete: {
    label: 'Revisión Manual',
    icon: '🟡',
    description: 'Necesitan verificación humana',
    color: 'border-yellow-500 text-yellow-700 bg-yellow-50',
    activeColor: 'border-yellow-600 bg-yellow-600 text-white',
  },
  passes: {
    label: 'Pasados',
    icon: '🟢',
    description: 'Tests exitosos',
    color: 'border-green-500 text-green-700 bg-green-50',
    activeColor: 'border-green-600 bg-green-600 text-white',
  },
  inapplicable: {
    label: 'No Aplicables',
    icon: '⚪',
    description: 'Reglas que no aplican',
    color: 'border-gray-400 text-gray-700 bg-gray-50',
    activeColor: 'border-gray-600 bg-gray-600 text-white',
  },
} as const;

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
  const [activeTab, setActiveTab] = useState<TabType>(defaultTab);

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
            <p className="text-sm text-gray-600">Total</p>
            <p className="text-2xl font-bold">{activeData.length}</p>
            <p className="text-xs text-gray-500">{groupedData.length} reglas</p>
          </div>
        </div>

        {/* Lista de errores agrupados */}
        {groupedData.length === 0 ? (
          <div className="rounded-lg border border-gray-200 bg-gray-50 p-12 text-center">
            <p className="text-lg font-medium text-gray-600">
              No hay {TAB_CONFIG[activeTab].label.toLowerCase()} para mostrar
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
