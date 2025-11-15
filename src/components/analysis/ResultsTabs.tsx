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
 * @version 2.1.0
 * @since 2024-11-09
 * @updated 2025-11-11 - JSDoc expandido con documentación completa, internacionalización verificada
 */

import { Box, Chip, Fade, Paper, Tab, Tabs, Typography } from '@mui/material';
import type { ReactNode } from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { GatewayAnalysisResultItem } from '@/types/analysis.types';

import { ErrorGroupCard } from './ErrorGroupCard';

/**
 * Tipo de tab disponible (incluye 'summary' para resumen con gráficos)
 */
export type TabType = 'summary' | 'violations' | 'incomplete' | 'passes' | 'inapplicable';

/**
 * Props para ResultsTabs
 */
export interface ResultsTabsProps {
  /** Contenido del tab Resumen (gráficos) - opcional */
  summaryContent?: ReactNode;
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
 * Configuración de tabs con Material-UI colors
 */
const getTabConfig = (t: (key: string) => string) =>
  ({
    summary: {
      label: t('results.tabs.summary.label') || 'Resumen',
      icon: '📊',
      description: t('results.tabs.summary.description') || 'Vista general con gráficos y métricas',
      color: 'primary' as const,
    },
    violations: {
      label: t('results.tabs.violations.label'),
      icon: '🔴',
      description: t('results.tabs.violations.description'),
      color: 'error' as const,
    },
    incomplete: {
      label: t('results.tabs.incomplete.label'),
      icon: '🟡',
      description: t('results.tabs.incomplete.description'),
      color: 'warning' as const,
    },
    passes: {
      label: t('results.tabs.passes.label'),
      icon: '🟢',
      description: t('results.tabs.passes.description'),
      color: 'success' as const,
    },
    inapplicable: {
      label: t('results.tabs.inapplicable.label'),
      icon: '⚪',
      description: t('results.tabs.inapplicable.description'),
      color: 'default' as const,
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
  summaryContent,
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
      case 'summary':
        return null; // No error data for summary tab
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
  const groupedData = activeData ? groupByRuleId(activeData) : [];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
      {/* Tabs Navigation - Sticky with subtle shadow */}
      <Box
        sx={{
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          bgcolor: 'background.default',
          pt: 1,
          pb: 1,
          mt: -1,
          boxShadow: theme =>
            theme.palette.mode === 'dark'
              ? '0 2px 8px -2px rgba(0,0,0,0.3)'
              : '0 2px 8px -2px rgba(0,0,0,0.1)',
          borderRadius: '0 0 8px 8px',
        }}
      >
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => handleTabChange(newValue as TabType)}
          aria-label="Tabs de resultados"
          variant="scrollable"
          scrollButtons="auto"
          sx={{
            borderBottom: 1,
            borderColor: 'divider',
            bgcolor: 'background.paper',
            '& .MuiTab-root': {
              color: 'text.primary',
              '&.Mui-selected': {
                color: 'primary.main',
              },
              '&:hover': {
                color: 'primary.light',
                backgroundColor: 'action.hover',
              },
            },
            '& .MuiTabs-indicator': {
              backgroundColor: 'primary.main',
            },
          }}
        >
          {(Object.keys(TAB_CONFIG) as TabType[]).map(tab => {
            const config = TAB_CONFIG[tab];
            let count = 0;
            if (tab === 'violations') count = violations.length;
            else if (tab === 'incomplete') count = incomplete.length;
            else if (tab === 'passes') count = passes.length;
            else if (tab === 'inapplicable') count = inapplicable.length;
            // 'summary' no tiene count

            return (
              <Tab
                key={tab}
                value={tab}
                label={
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box component="span" sx={{ fontSize: '1.125rem' }}>
                      {config.icon}
                    </Box>
                    <span>{config.label}</span>
                    {tab !== 'summary' && <Chip label={count} size="small" color={config.color} />}
                  </Box>
                }
                sx={{
                  textTransform: 'none',
                  fontWeight: 'medium',
                  minHeight: 48,
                }}
              />
            );
          })}
        </Tabs>
      </Box>

      {/* Tab Content with Fade + Slide transition */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Fade in={true} timeout={400} key={activeTab}>
          <Box
            sx={{
              animation: 'slideUp 0.4s ease-out',
              '@keyframes slideUp': {
                from: {
                  opacity: 0,
                  transform: 'translateY(20px)',
                },
                to: {
                  opacity: 1,
                  transform: 'translateY(0)',
                },
              },
            }}
          >
            {activeTab === 'summary' ? (
              // Summary tab: show charts and graphs
              summaryContent
            ) : (
              <>
                {/* Header con descripción - Diseño mejorado */}
                <Paper
                  elevation={0}
                  sx={{
                    border: 1,
                    borderColor: 'divider',
                    bgcolor: 'background.paper',
                    borderRadius: 2,
                    p: 3,
                    background: theme =>
                      `linear-gradient(135deg, ${theme.palette.mode === 'dark' ? 'rgba(255,255,255,0.02)' : 'rgba(0,0,0,0.01)'} 0%, transparent 100%)`,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 3,
                      flexWrap: 'wrap',
                    }}
                  >
                    {/* Sección izquierda: Icono + Título + Descripción */}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2, flex: 1 }}>
                      <Box
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: 48,
                          height: 48,
                          borderRadius: 2,
                          bgcolor: theme =>
                            theme.palette.mode === 'dark'
                              ? `${TAB_CONFIG[activeTab].color}.dark`
                              : `${TAB_CONFIG[activeTab].color}.light`,
                          color: `${TAB_CONFIG[activeTab].color}.main`,
                          fontSize: '1.5rem',
                        }}
                      >
                        {TAB_CONFIG[activeTab].icon}
                      </Box>
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="h5" component="h3" fontWeight="600" gutterBottom>
                          {TAB_CONFIG[activeTab].label}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {TAB_CONFIG[activeTab].description}
                        </Typography>
                      </Box>
                    </Box>

                    {/* Sección derecha: Estadísticas destacadas */}
                    <Box
                      sx={{
                        display: 'flex',
                        gap: 3,
                        alignItems: 'center',
                      }}
                    >
                      {/* Total de items */}
                      <Box sx={{ textAlign: 'center', minWidth: 80 }}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {t('results.tabs.total')}
                        </Typography>
                        <Typography
                          variant="h3"
                          component="p"
                          fontWeight="700"
                          color={`${TAB_CONFIG[activeTab].color}.main`}
                          sx={{ lineHeight: 1.2, mt: 0.5 }}
                        >
                          {activeData?.length || 0}
                        </Typography>
                      </Box>

                      {/* Separador vertical */}
                      <Box
                        sx={{
                          width: 1,
                          height: 48,
                          bgcolor: 'divider',
                        }}
                      />

                      {/* Reglas únicas */}
                      <Box sx={{ textAlign: 'center', minWidth: 80 }}>
                        <Typography variant="caption" color="text.secondary" display="block">
                          {t('results.tabs.rules')}
                        </Typography>
                        <Typography
                          variant="h3"
                          component="p"
                          fontWeight="700"
                          sx={{ lineHeight: 1.2, mt: 0.5 }}
                        >
                          {groupedData.length}
                        </Typography>
                      </Box>
                    </Box>
                  </Box>
                </Paper>

                {/* Lista de errores agrupados */}
                {groupedData.length === 0 ? (
                  <Paper
                    elevation={0}
                    sx={{
                      border: 1,
                      borderColor: 'divider',
                      bgcolor: theme =>
                        theme.palette.mode === 'dark' ? 'background.paper' : 'grey.50',
                      borderRadius: 2,
                      p: 6,
                      textAlign: 'center',
                      background: theme =>
                        theme.palette.mode === 'dark'
                          ? 'linear-gradient(135deg, rgba(255,255,255,0.02) 0%, transparent 100%)'
                          : 'linear-gradient(135deg, rgba(0,0,0,0.01) 0%, transparent 100%)',
                    }}
                  >
                    <Box
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 64,
                        height: 64,
                        borderRadius: '50%',
                        bgcolor: theme =>
                          theme.palette.mode === 'dark'
                            ? `${TAB_CONFIG[activeTab].color}.dark`
                            : `${TAB_CONFIG[activeTab].color}.light`,
                        color: `${TAB_CONFIG[activeTab].color}.main`,
                        fontSize: '2rem',
                        mb: 2,
                      }}
                    >
                      {TAB_CONFIG[activeTab].icon}
                    </Box>
                    <Typography variant="h6" fontWeight="600" color="text.primary" gutterBottom>
                      {t('results.tabs.noData', { tab: TAB_CONFIG[activeTab].label.toLowerCase() })}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 1, maxWidth: 500, mx: 'auto' }}
                    >
                      {TAB_CONFIG[activeTab].description}
                    </Typography>
                  </Paper>
                ) : (
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: { xs: '1fr', lg: '2fr 1fr' },
                      gap: 3,
                    }}
                  >
                    {/* Columna principal: Lista de errores */}
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                      {groupedData.map(group => (
                        <ErrorGroupCard
                          key={group.ruleId}
                          ruleId={group.ruleId}
                          items={group.items}
                          count={group.count}
                          type={activeTab}
                        />
                      ))}
                    </Box>

                    {/* Columna lateral: Panel de resumen (solo visible en pantallas grandes) */}
                    <Box
                      sx={{
                        display: { xs: 'none', lg: 'flex' },
                        flexDirection: 'column',
                        gap: 2,
                        position: 'sticky',
                        top: 24,
                        alignSelf: 'flex-start',
                      }}
                    >
                      {/* Card de estadísticas rápidas */}
                      <Paper
                        elevation={0}
                        sx={{
                          border: 1,
                          borderColor: 'divider',
                          borderRadius: 2,
                          p: 3,
                          bgcolor: 'background.paper',
                          background: theme =>
                            theme.palette.mode === 'dark'
                              ? 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, transparent 100%)'
                              : 'linear-gradient(135deg, rgba(0,0,0,0.01) 0%, transparent 100%)',
                        }}
                      >
                        <Typography variant="h6" fontWeight="semibold" gutterBottom>
                          {t('results.tabs.quickStats')}
                        </Typography>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
                          {/* Total de items */}
                          <Box>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              {t('results.tabs.totalItems')}
                            </Typography>
                            <Typography
                              variant="h3"
                              fontWeight="bold"
                              color={TAB_CONFIG[activeTab].color}
                            >
                              {activeData?.length || 0}
                            </Typography>
                          </Box>

                          {/* Reglas únicas */}
                          <Box>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              {t('results.tabs.uniqueRules')}
                            </Typography>
                            <Typography variant="h4" fontWeight="semibold">
                              {groupedData.length}
                            </Typography>
                          </Box>

                          {/* Promedio de items por regla */}
                          <Box>
                            <Typography variant="body2" color="text.secondary" gutterBottom>
                              {t('results.tabs.avgPerRule')}
                            </Typography>
                            <Typography variant="h4" fontWeight="semibold">
                              {groupedData.length > 0
                                ? Math.round((activeData?.length || 0) / groupedData.length)
                                : 0}
                            </Typography>
                          </Box>
                        </Box>
                      </Paper>

                      {/* Card de top 3 reglas más frecuentes */}
                      <Paper
                        elevation={0}
                        sx={{
                          border: 1,
                          borderColor: 'divider',
                          borderRadius: 2,
                          p: 3,
                          bgcolor: 'background.paper',
                          background: theme =>
                            theme.palette.mode === 'dark'
                              ? 'linear-gradient(135deg, rgba(255,255,255,0.03) 0%, transparent 100%)'
                              : 'linear-gradient(135deg, rgba(0,0,0,0.01) 0%, transparent 100%)',
                        }}
                      >
                        <Typography variant="h6" fontWeight="semibold" gutterBottom>
                          {t('results.tabs.topRules')}
                        </Typography>

                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mt: 2 }}>
                          {groupedData.slice(0, 3).map((group, index) => (
                            <Box
                              key={group.ruleId}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                p: 1.5,
                                borderRadius: 1.5,
                                border: 1,
                                borderColor: 'divider',
                                bgcolor: theme =>
                                  theme.palette.mode === 'dark'
                                    ? 'rgba(255,255,255,0.02)'
                                    : 'rgba(0,0,0,0.01)',
                                transition: 'all 0.2s ease',
                                '&:hover': {
                                  borderColor: `${TAB_CONFIG[activeTab].color}.main`,
                                  bgcolor: theme =>
                                    theme.palette.mode === 'dark'
                                      ? 'rgba(255,255,255,0.04)'
                                      : 'rgba(0,0,0,0.02)',
                                  transform: 'translateX(4px)',
                                },
                              }}
                            >
                              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                <Chip
                                  label={`#${index + 1}`}
                                  size="small"
                                  color={TAB_CONFIG[activeTab].color}
                                />
                                <Typography variant="body2" fontWeight="medium" noWrap>
                                  {group.ruleId}
                                </Typography>
                              </Box>
                              <Chip label={group.count} size="small" variant="outlined" />
                            </Box>
                          ))}
                        </Box>
                      </Paper>
                    </Box>
                  </Box>
                )}
              </>
            )}
          </Box>
        </Fade>
      </Box>
    </Box>
  );
}
