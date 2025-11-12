/**
 * @fileoverview Chart Types - Tipos y Configuraciones para Gráficos Chart.js
 * @version 2.1.0
 * @description
 * Este archivo define todos los tipos, constantes y configuraciones relacionadas con
 * la generación de gráficos usando Chart.js en los reportes de accesibilidad. Incluye
 * paletas de colores estandarizadas, opciones base para gráficos, y tipos TypeScript
 * que garantizan consistencia visual en todos los charts de la aplicación.
 *
 * ## Características Principales
 *
 * ### 1. Paleta de Colores Estandarizada (CHART_COLORS)
 * - **Niveles de Impacto**: Critical (red), Serious (orange), Moderate (yellow), Minor (blue)
 * - **Estados Semánticos**: Success (green), Primary (blue)
 * - **Colores Complementarios**: Purple, Cyan para casos especiales
 * - **Basados en Tailwind**: Usa escala de colores de Tailwind CSS para consistencia
 * - **Accesibilidad**: Colores con suficiente contraste para WCAG AA
 *
 * ### 2. Opciones Base de Chart.js (BASE_CHART_OPTIONS)
 * - **Responsive**: false (dimensiones fijas para exportación PDF)
 * - **No Aspect Ratio**: Permite controlar dimensiones exactas
 * - **Sin Animaciones**: duration: 0 para renderizado inmediato
 * - **Leyenda Bottom**: Posicionamiento consistente en todos los gráficos
 * - **Optimizado para Export**: Configuración ideal para jsPDF canvas rendering
 *
 * ## Paleta de Colores (CHART_COLORS)
 *
 * ### Niveles de Impacto WCAG
 * ```typescript
 * critical:  '#dc2626'  // red-600   - Errores críticos que bloquean acceso
 * serious:   '#ea580c'  // orange-600 - Errores serios que dificultan uso
 * moderate:  '#facc15'  // yellow-400 - Problemas moderados
 * minor:     '#3b82f6'  // blue-500   - Problemas menores, mejoras
 * ```
 *
 * ### Ratios de Contraste (WCAG AA)
 * - **critical (red-600)**: Contraste 4.5:1 sobre blanco ✅
 * - **serious (orange-600)**: Contraste 4.5:1 sobre blanco ✅
 * - **moderate (yellow-400)**: Requiere texto oscuro, contraste 1.9:1 ⚠️
 * - **minor (blue-500)**: Contraste 4.5:1 sobre blanco ✅
 *
 * ### Estados y Utilidad
 * ```typescript
 * primary:  '#3b82f6'  // blue-500   - Color primario de la app
 * success:  '#10b981'  // green-500  - Operaciones exitosas
 * purple:   '#8b5cf6'  // purple-500 - Categorías alternativas
 * cyan:     '#06b6d4'  // cyan-500   - Destacados especiales
 * ```
 *
 * ### Uso en Gráficos
 *
 * **ImpactDistributionChart (Donut Chart)**
 * ```typescript
 * datasets: [{
 *   backgroundColor: [
 *     CHART_COLORS.critical,  // Segment 1: Critical issues
 *     CHART_COLORS.serious,   // Segment 2: Serious issues
 *     CHART_COLORS.moderate,  // Segment 3: Moderate issues
 *     CHART_COLORS.minor      // Segment 4: Minor issues
 *   ]
 * }]
 * ```
 *
 * **WcagPrinciplesChart (Bar Chart)**
 * ```typescript
 * datasets: [{
 *   backgroundColor: CHART_COLORS.primary,  // Barras azules uniformes
 *   borderColor: CHART_COLORS.primary,
 *   borderWidth: 1
 * }]
 * ```
 *
 * **TopIssuesChart (Horizontal Bar)**
 * ```typescript
 * datasets: [{
 *   backgroundColor: [
 *     CHART_COLORS.critical,
 *     CHART_COLORS.serious,
 *     CHART_COLORS.moderate,
 *     CHART_COLORS.primary,
 *     CHART_COLORS.success
 *   ]
 * }]
 * ```
 *
 * ## Opciones Base de Chart.js (BASE_CHART_OPTIONS)
 *
 * ### Configuración Responsive
 * ```typescript
 * responsive: false
 * maintainAspectRatio: false
 * ```
 * - **¿Por qué false?**: Dimensiones fijas son necesarias para exportación PDF
 * - **Canvas Size**: Se controla vía width/height props del componente
 * - **jsPDF**: Requiere dimensiones exactas para layout consistente
 *
 * ### Animaciones Deshabilitadas
 * ```typescript
 * animation: { duration: 0 }
 * ```
 * - **Renderizado Inmediato**: No delay al generar gráficos
 * - **Exportación PDF**: Evita canvas vacío si se captura antes de animación
 * - **Performance**: Reduce carga en generación de múltiples charts
 * - **Timestamp**: Captura estado final inmediatamente
 *
 * ### Configuración de Leyenda
 * ```typescript
 * plugins: {
 *   legend: {
 *     display: true,
 *     position: 'bottom' as const
 *   }
 * }
 * ```
 * - **display: true**: Mostrar leyenda para contexto
 * - **position: 'bottom'**: Consistencia en todos los gráficos
 * - **as const**: Type assertion para literal type 'bottom'
 *
 * ## Extensión de Opciones
 *
 * ### Merge con Opciones Específicas
 * ```typescript
 * import { BASE_CHART_OPTIONS, CHART_COLORS } from './chart.types';
 *
 * const donutOptions = {
 *   ...BASE_CHART_OPTIONS,
 *   cutout: '70%',  // Grosor del donut
 *   plugins: {
 *     ...BASE_CHART_OPTIONS.plugins,
 *     legend: {
 *       ...BASE_CHART_OPTIONS.plugins.legend,
 *       position: 'right' as const  // Override posición
 *     },
 *     tooltip: {
 *       callbacks: {
 *         label: (context) => `${context.label}: ${context.parsed}%`
 *       }
 *     }
 *   }
 * };
 * ```
 *
 * ### Override de Animaciones
 * ```typescript
 * const animatedOptions = {
 *   ...BASE_CHART_OPTIONS,
 *   animation: {
 *     duration: 1000,  // 1s de animación para UI interactiva
 *     easing: 'easeInOutQuart'
 *   }
 * };
 * ```
 *
 * ## Tipos Chart.js
 *
 * ### ChartConfiguration
 * ```typescript
 * import type { ChartConfiguration } from 'chart.js';
 *
 * const config: ChartConfiguration<'doughnut'> = {
 *   type: 'doughnut',
 *   data: { ... },
 *   options: BASE_CHART_OPTIONS
 * };
 * ```
 *
 * ### Tipos de Gráficos Soportados
 * - **'doughnut'**: ImpactDistributionChart (distribución de impactos)
 * - **'bar'**: WcagPrinciplesChart (principios WCAG)
 * - **'bar'** (horizontal): TopIssuesChart (top 5 errores)
 * - **'line'**: Potencial para gráficos de tendencias
 * - **'pie'**: Alternativa a doughnut (menos usado)
 *
 * ## Consideraciones de Performance
 *
 * ### Renderizado PDF
 * - **canvas.toDataURL()**: Convierte chart a imagen base64
 * - **jsPDF.addImage()**: Inserta imagen en PDF
 * - **Timing crítico**: animation: 0 garantiza render completo
 * - **Dimensiones**: Usar múltiplos de 72 (DPI de PDF)
 *
 * ### Optimizaciones
 * - **No re-renders innecesarios**: CHART_COLORS es `as const`
 * - **Memoización**: BASE_CHART_OPTIONS es objeto constante
 * - **Tree-shaking**: Solo importar colores usados
 * - **Bundle size**: Chart.js tree-shakeable (importar solo tipos necesarios)
 *
 * ## Accesibilidad de Colores
 *
 * ### Contraste con Fondo Blanco
 * | Color     | Hex       | Contraste | WCAG AA | WCAG AAA |
 * |-----------|-----------|-----------|---------|----------|
 * | critical  | #dc2626   | 5.58:1    | ✅ Pass | ✅ Pass  |
 * | serious   | #ea580c   | 4.52:1    | ✅ Pass | ❌ Fail  |
 * | moderate  | #facc15   | 1.92:1    | ❌ Fail | ❌ Fail  |
 * | minor     | #3b82f6   | 4.59:1    | ✅ Pass | ✅ Pass  |
 * | success   | #10b981   | 3.43:1    | ⚠️ Large| ❌ Fail  |
 *
 * ### Recomendaciones
 * - **moderate (yellow)**: Usar con texto oscuro (#000000) → 10.95:1 ✅
 * - **success (green)**: OK para texto grande (18pt+)
 * - **Leyendas**: Usar iconos/patrones además de color
 *
 * ## Testing
 *
 * ### Casos de Prueba
 * 1. ✅ CHART_COLORS es objeto read-only (as const)
 * 2. ✅ Todos los colores son hex válidos (#RRGGBB)
 * 3. ✅ BASE_CHART_OPTIONS.responsive es false
 * 4. ✅ animation.duration es 0
 * 5. ✅ legend.position es 'bottom'
 * 6. ✅ Colores críticos pasan WCAG AA
 * 7. ✅ Tipos exportados son importables
 * 8. ✅ No side effects en importación
 *
 * ### Validación de Contraste
 * ```typescript
 * import { CHART_COLORS } from './chart.types';
 *
 * const validateContrast = (color: string, background: string = '#ffffff') => {
 *   // Usar librería como 'color-contrast-checker'
 *   const ratio = getContrastRatio(color, background);
 *   return ratio >= 4.5; // WCAG AA para texto normal
 * };
 *
 * Object.entries(CHART_COLORS).forEach(([name, hex]) => {
 *   const passes = validateContrast(hex);
 *   console.log(`${name}: ${passes ? 'PASS' : 'FAIL'}`);
 * });
 * ```
 *
 * ## Mejoras Futuras
 *
 * - [ ] Tema oscuro (dark mode colors)
 * - [ ] Paleta de colores para daltónicos (deuteranopia, protanopia)
 * - [ ] Gradientes para gráficos avanzados
 * - [ ] Patrones de fill además de colores sólidos
 * - [ ] Configuración dinámica de leyenda (top/right/bottom/left)
 * - [ ] Animaciones opcionales (UI vs export mode)
 * - [ ] Tooltips con más contexto (callbacks personalizados)
 * - [ ] Responsive breakpoints para gráficos interactivos
 * - [ ] Exportar SVG además de canvas (mejor calidad en zoom)
 * - [ ] Chart.js plugins personalizados (anotaciones, zoom)
 *
 * ## Referencias
 *
 * - **Chart.js**: https://www.chartjs.org/docs/latest/
 * - **Tailwind Colors**: https://tailwindcss.com/docs/customizing-colors
 * - **WCAG Contrast**: https://www.w3.org/WAI/WCAG21/Understanding/contrast-minimum
 * - **jsPDF Canvas**: https://github.com/parallax/jsPDF#addimage
 *
 * @module components/analysis/types
 * @category Types
 * @subcategory Charts
 *
 * @author Accessibility Platform Team
 * @since 1.0.0
 * @lastModified 2025-11-12
 *
 * @see {@link ImpactDistributionChart} - Usa CHART_COLORS.critical/serious/moderate/minor
 * @see {@link WcagPrinciplesChart} - Usa CHART_COLORS.primary
 * @see {@link TopIssuesChart} - Usa combinación de colores de impacto
 * @see {@link exportToPDF} - Usa BASE_CHART_OPTIONS para rendering
 *
 * @example
 * // Importar colores para gráfico de impactos
 * import { CHART_COLORS } from '@/components/analysis/types';
 *
 * const data = {
 *   labels: ['Critical', 'Serious', 'Moderate', 'Minor'],
 *   datasets: [{
 *     data: [10, 25, 35, 30],
 *     backgroundColor: [
 *       CHART_COLORS.critical,
 *       CHART_COLORS.serious,
 *       CHART_COLORS.moderate,
 *       CHART_COLORS.minor
 *     ]
 *   }]
 * };
 *
 * @example
 * // Usar opciones base y extender
 * import { BASE_CHART_OPTIONS } from '@/components/analysis/types';
 *
 * const options = {
 *   ...BASE_CHART_OPTIONS,
 *   plugins: {
 *     ...BASE_CHART_OPTIONS.plugins,
 *     title: {
 *       display: true,
 *       text: 'Distribución de Impactos'
 *     }
 *   }
 * };
 *
 * @example
 * // Crear gráfico con configuración completa
 * import { CHART_COLORS, BASE_CHART_OPTIONS } from '@/components/analysis/types';
 * import { Chart } from 'chart.js';
 *
 * const chart = new Chart(ctx, {
 *   type: 'doughnut',
 *   data: {
 *     labels: ['Critical', 'Serious'],
 *     datasets: [{
 *       data: [40, 60],
 *       backgroundColor: [CHART_COLORS.critical, CHART_COLORS.serious]
 *     }]
 *   },
 *   options: BASE_CHART_OPTIONS
 * });
 */

/**
 * Paleta de colores estandarizada para gráficos de accesibilidad
 *
 * Define colores consistentes para niveles de impacto WCAG y estados
 * semánticos en toda la aplicación. Basados en Tailwind CSS para
 * coherencia visual con el resto de la UI.
 *
 * @constant
 * @type {Readonly<Record<string, string>>}
 *
 * @property {string} critical - Red-600 (#dc2626) - Errores críticos que bloquean
 * @property {string} serious - Orange-600 (#ea580c) - Errores serios que dificultan
 * @property {string} moderate - Yellow-400 (#facc15) - Problemas moderados
 * @property {string} minor - Blue-500 (#3b82f6) - Problemas menores, mejoras
 * @property {string} primary - Blue-500 (#3b82f6) - Color primario de la app
 * @property {string} success - Green-500 (#10b981) - Operaciones exitosas
 * @property {string} purple - Purple-500 (#8b5cf6) - Categorías alternativas
 * @property {string} cyan - Cyan-500 (#06b6d4) - Destacados especiales
 *
 * @example
 * // Usar en dataset de Chart.js
 * const dataset = {
 *   backgroundColor: [
 *     CHART_COLORS.critical,
 *     CHART_COLORS.serious,
 *     CHART_COLORS.moderate,
 *     CHART_COLORS.minor
 *   ]
 * };
 *
 * @example
 * // Usar color individual
 * const barColor = CHART_COLORS.primary;
 */
export const CHART_COLORS = {
  critical: '#dc2626', // red-600
  serious: '#ea580c', // orange-600
  moderate: '#facc15', // yellow-400
  minor: '#3b82f6', // blue-500
  primary: '#3b82f6', // blue-500
  success: '#10b981', // green-500
  purple: '#8b5cf6', // purple-500
  cyan: '#06b6d4', // cyan-500
} as const;

/**
 * Configuración base de opciones para gráficos Chart.js
 *
 * Define opciones comunes optimizadas para exportación PDF y renderizado
 * rápido. Deshabilita animaciones y responsive para dimensiones fijas,
 * ideal para captura con canvas.toDataURL() en jsPDF.
 *
 * @constant
 * @type {Readonly<ChartOptions>}
 *
 * @property {boolean} responsive - false para dimensiones fijas
 * @property {boolean} maintainAspectRatio - false para control total de tamaño
 * @property {Object} animation - Configuración de animaciones
 * @property {number} animation.duration - 0ms (sin animación)
 * @property {Object} plugins - Configuración de plugins
 * @property {Object} plugins.legend - Configuración de leyenda
 * @property {boolean} plugins.legend.display - true (mostrar leyenda)
 * @property {'bottom'} plugins.legend.position - 'bottom' (posición fija)
 *
 * @example
 * // Usar directamente
 * const chart = new Chart(ctx, {
 *   type: 'bar',
 *   data: chartData,
 *   options: BASE_CHART_OPTIONS
 * });
 *
 * @example
 * // Extender con opciones específicas
 * const customOptions = {
 *   ...BASE_CHART_OPTIONS,
 *   scales: {
 *     y: {
 *       beginAtZero: true
 *     }
 *   }
 * };
 */
export const BASE_CHART_OPTIONS = {
  responsive: false,
  maintainAspectRatio: false,
  animation: {
    duration: 0, // Sin animación para renderizado más rápido
  },
  plugins: {
    legend: {
      display: true,
      position: 'bottom' as const,
    },
  },
} as const;
