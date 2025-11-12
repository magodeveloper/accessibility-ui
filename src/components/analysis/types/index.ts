/**
 * @fileoverview Analysis Types - Barrel Export para Tipos de Exportación y Gráficos
 * @version 2.1.0
 * @description
 * Este archivo actúa como punto de entrada centralizado para todos los tipos TypeScript,
 * interfaces y constantes relacionadas con el sistema de análisis de accesibilidad.
 * Facilita importaciones limpias y evita imports directos de archivos individuales.
 *
 * ## Tipos Disponibles
 *
 * ### export.types - Sistema de Exportación
 * Tipos e interfaces para exportación de análisis en múltiples formatos.
 *
 * **Tipos Principales:**
 * - **ExportFormat**: 'json' | 'csv' | 'excel' | 'html' | 'pdf'
 * - **ExportColumn**: Configuración de columnas exportables
 * - **ExportHistoryItem**: Item del historial de exportaciones
 *
 * **Constantes:**
 * - **AVAILABLE_COLUMNS**: Array de 10 columnas con metadata
 * - **FORMAT_COLORS**: Paleta de colores por formato (badges, chips)
 *
 * **Uso Típico:**
 * ```typescript
 * import type { ExportFormat, ExportColumn } from '@/components/analysis/types';
 * import { AVAILABLE_COLUMNS, FORMAT_COLORS } from '@/components/analysis/types';
 *
 * const handleExport = (format: ExportFormat) => {
 *   const colors = FORMAT_COLORS[format.toUpperCase()];
 *   // Lógica de exportación
 * };
 * ```
 *
 * ### chart.types - Configuración de Gráficos
 * Tipos y constantes para generación de gráficos Chart.js.
 *
 * **Constantes:**
 * - **CHART_COLORS**: Paleta de colores para gráficos (critical, serious, moderate, minor)
 * - **BASE_CHART_OPTIONS**: Opciones base de Chart.js optimizadas para PDF
 *
 * **Uso Típico:**
 * ```typescript
 * import { CHART_COLORS, BASE_CHART_OPTIONS } from '@/components/analysis/types';
 *
 * const chartData = {
 *   datasets: [{
 *     backgroundColor: [
 *       CHART_COLORS.critical,
 *       CHART_COLORS.serious,
 *       CHART_COLORS.moderate,
 *       CHART_COLORS.minor
 *     ]
 *   }]
 * };
 *
 * const chart = new Chart(ctx, {
 *   type: 'doughnut',
 *   data: chartData,
 *   options: BASE_CHART_OPTIONS
 * });
 * ```
 *
 * ## Arquitectura de Importación
 *
 * ### Antes (sin barrel export)
 * ```typescript
 * import type { ExportFormat } from '@/components/analysis/types/export.types';
 * import type { ExportColumn } from '@/components/analysis/types/export.types';
 * import { CHART_COLORS } from '@/components/analysis/types/chart.types';
 * import { BASE_CHART_OPTIONS } from '@/components/analysis/types/chart.types';
 * ```
 *
 * ### Después (con barrel export)
 * ```typescript
 * import type { ExportFormat, ExportColumn } from '@/components/analysis/types';
 * import { CHART_COLORS, BASE_CHART_OPTIONS } from '@/components/analysis/types';
 * ```
 *
 * ## Organización de Tipos
 *
 * ### Por Funcionalidad
 * - **export.types**: Todo relacionado con exportaciones (formatos, columnas, historial)
 * - **chart.types**: Todo relacionado con gráficos Chart.js (colores, opciones)
 *
 * ### Por Categoría
 * - **Types**: ExportFormat, ExportColumn, ExportHistoryItem
 * - **Constants**: AVAILABLE_COLUMNS, FORMAT_COLORS, CHART_COLORS, BASE_CHART_OPTIONS
 *
 * ## Tree-Shaking
 *
 * El uso de `export *` permite a los bundlers modernos (Vite, webpack) realizar
 * tree-shaking efectivo, eliminando tipos y constantes no utilizados del bundle final.
 *
 * **Ejemplo con Vite:**
 * ```typescript
 * // Si solo importas CHART_COLORS
 * import { CHART_COLORS } from '@/components/analysis/types';
 *
 * // AVAILABLE_COLUMNS, FORMAT_COLORS, BASE_CHART_OPTIONS NO se incluyen en el bundle
 * ```
 *
 * **Bundle Size Optimization:**
 * - **Tipos TypeScript**: 0 KB en runtime (eliminados en compilación)
 * - **Constantes**: Solo las importadas se incluyen en bundle
 * - **Dead code elimination**: Vite elimina exports no usados
 *
 * ## Convenciones de Nomenclatura
 *
 * ### Tipos (PascalCase)
 * - **ExportFormat**: Tipo union de strings
 * - **ExportColumn**: Interface de objeto
 * - **ExportHistoryItem**: Interface de objeto
 *
 * ### Constantes (UPPER_SNAKE_CASE)
 * - **AVAILABLE_COLUMNS**: Array de configuración
 * - **FORMAT_COLORS**: Record de colores
 * - **CHART_COLORS**: Record de colores
 * - **BASE_CHART_OPTIONS**: Objeto de configuración
 *
 * ### Archivos (kebab-case.types.ts)
 * - **export.types.ts**: Tipos de exportación
 * - **chart.types.ts**: Tipos de gráficos
 *
 * ## Casos de Uso Combinados
 *
 * ### Exportar PDF con Gráficos
 * ```typescript
 * import type { ExportFormat } from '@/components/analysis/types';
 * import { CHART_COLORS, BASE_CHART_OPTIONS } from '@/components/analysis/types';
 * import { jsPDF } from 'jspdf';
 * import { Chart } from 'chart.js';
 *
 * const exportToPDF = (data: any[]) => {
 *   const format: ExportFormat = 'pdf';
 *
 *   // Crear gráfico
 *   const chart = new Chart(ctx, {
 *     type: 'doughnut',
 *     data: {
 *       datasets: [{
 *         backgroundColor: [
 *           CHART_COLORS.critical,
 *           CHART_COLORS.serious
 *         ]
 *       }]
 *     },
 *     options: BASE_CHART_OPTIONS
 *   });
 *
 *   // Generar PDF
 *   const pdf = new jsPDF();
 *   const imgData = canvas.toDataURL('image/png');
 *   pdf.addImage(imgData, 'PNG', 10, 10, 190, 100);
 *   pdf.save('analisis.pdf');
 * };
 * ```
 *
 * ### Selector de Columnas con Colores
 * ```typescript
 * import type { ExportColumn, ExportFormat } from '@/components/analysis/types';
 * import { AVAILABLE_COLUMNS, FORMAT_COLORS } from '@/components/analysis/types';
 *
 * const ColumnSelector = ({ format }: { format: ExportFormat }) => {
 *   const colors = FORMAT_COLORS[format.toUpperCase()];
 *
 *   return (
 *     <div>
 *       <span className={`${colors.bg} ${colors.text} px-2 py-1 rounded`}>
 *         {format.toUpperCase()}
 *       </span>
 *
 *       {AVAILABLE_COLUMNS.map((col: ExportColumn) => (
 *         <Checkbox
 *           key={col.id}
 *           label={col.label}
 *           disabled={col.required}
 *         />
 *       ))}
 *     </div>
 *   );
 * };
 * ```
 *
 * ## Extensibilidad
 *
 * Para agregar nuevos tipos relacionados con análisis:
 *
 * 1. Crear archivo `newTypes.types.ts` en esta carpeta
 * 2. Definir tipos/interfaces/constantes con JSDoc completo
 * 3. Agregar `export * from './newTypes.types';` aquí
 * 4. Usar desde cualquier componente: `import { NewType } from '@/components/analysis/types';`
 *
 * **Ejemplos de Futuros Tipos:**
 * - **filter.types.ts**: Tipos para filtros de análisis
 * - **summary.types.ts**: Tipos para resúmenes y métricas
 * - **wcag.types.ts**: Tipos para criterios WCAG
 * - **report.types.ts**: Tipos para reportes completos
 *
 * ## Testing
 *
 * Los tests deben importar tipos desde este barrel export para garantizar
 * que los imports de producción funcionan correctamente:
 *
 * ```typescript
 * // ✅ Correcto - importar desde barrel
 * import type { ExportFormat } from '@/components/analysis/types';
 * import { CHART_COLORS } from '@/components/analysis/types';
 *
 * // ❌ Evitar - importar directamente
 * import type { ExportFormat } from '@/components/analysis/types/export.types';
 * import { CHART_COLORS } from '@/components/analysis/types/chart.types';
 * ```
 *
 * ### Validación de Tipos
 * ```typescript
 * import type { ExportFormat } from '@/components/analysis/types';
 *
 * // Type guard
 * const isExportFormat = (value: unknown): value is ExportFormat => {
 *   return typeof value === 'string' &&
 *     ['json', 'csv', 'excel', 'html', 'pdf'].includes(value);
 * };
 *
 * // Usage
 * if (isExportFormat(userInput)) {
 *   handleExport(userInput);
 * }
 * ```
 *
 * ## Performance
 *
 * ### Import Cost
 * - **Tipos**: 0 bytes (eliminados en compilación)
 * - **AVAILABLE_COLUMNS**: ~1 KB (array de 10 objetos)
 * - **FORMAT_COLORS**: ~500 bytes (5 objetos pequeños)
 * - **CHART_COLORS**: ~200 bytes (8 colores hex)
 * - **BASE_CHART_OPTIONS**: ~300 bytes (objeto config)
 * - **Total runtime**: ~2 KB (solo si se importan todas las constantes)
 *
 * ### Lazy Loading
 * ```typescript
 * // Importar solo cuando se necesite
 * const ExportButton = lazy(() =>
 *   import('@/components/analysis/ResultsExportButtons').then(module => ({
 *     default: module.ResultsExportButtons
 *   }))
 * );
 *
 * // Los tipos se cargan pero no afectan bundle (0 KB)
 * ```
 *
 * ## Mejoras Futuras
 *
 * - [ ] Tipos para validación Zod/Yup
 * - [ ] Tipos para transformaciones de datos
 * - [ ] Tipos para configuración de reportes
 * - [ ] Tipos para templates personalizados
 * - [ ] Tipos para webhooks de exportación
 * - [ ] Tipos para batch exports
 * - [ ] Tipos para scheduled exports
 * - [ ] Tipos para export permissions/ACL
 *
 * @module components/analysis/types
 * @category Types
 * @subcategory Barrel
 *
 * @author Accessibility Platform Team
 * @since 1.0.0
 * @lastModified 2025-11-12
 *
 * @see {@link export.types} - Tipos de sistema de exportación
 * @see {@link chart.types} - Tipos de configuración de gráficos
 * @see {@link ResultsExportButtons} - Componente que usa tipos de exportación
 * @see {@link ImpactDistributionChart} - Componente que usa tipos de gráficos
 *
 * @example
 * // Importar múltiples tipos y constantes
 * import type { ExportFormat, ExportColumn } from '@/components/analysis/types';
 * import { AVAILABLE_COLUMNS, CHART_COLORS } from '@/components/analysis/types';
 *
 * const MyComponent = () => {
 *   const format: ExportFormat = 'pdf';
 *   const columns = AVAILABLE_COLUMNS.filter(col => col.required);
 *   const chartColor = CHART_COLORS.critical;
 * };
 *
 * @example
 * // Importar solo lo necesario (tree-shaking)
 * import { CHART_COLORS } from '@/components/analysis/types';
 *
 * const ChartComponent = () => {
 *   // Solo CHART_COLORS se incluye en el bundle
 *   return <Chart colors={[CHART_COLORS.critical, CHART_COLORS.serious]} />;
 * };
 *
 * @example
 * // Type guard con tipos importados
 * import type { ExportFormat } from '@/components/analysis/types';
 *
 * const validateFormat = (input: string): input is ExportFormat => {
 *   return ['json', 'csv', 'excel', 'html', 'pdf'].includes(input);
 * };
 */

export * from './export.types';
export * from './chart.types';
