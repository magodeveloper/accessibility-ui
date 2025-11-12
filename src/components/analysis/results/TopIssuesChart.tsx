/**
 * @fileoverview Componente de Visualización de Top Problemas de Accesibilidad con Gráfico de Barras
 *
 * @module components/analysis/results/TopIssuesChart
 *
 * @description
 * Componente de visualización que muestra los errores de accesibilidad más frecuentes
 * mediante un gráfico de barras horizontales interactivo construido con Recharts.
 * Permite identificar rápidamente las reglas WCAG que generan más violaciones.
 *
 * **Arquitectura del componente:**
 * ```
 * TopIssuesChart
 * ├── Container (rounded border, white bg)
 * │   ├── Header (título opcional)
 * │   └── ResponsiveContainer
 * │       └── BarChart (layout vertical)
 * │           ├── CartesianGrid (solo horizontal)
 * │           ├── XAxis (numérico - conteo)
 * │           ├── YAxis (categórico - nombres de reglas)
 * │           ├── Tooltip (hover con detalles)
 * │           └── Bar con Cells coloreadas
 * └── Estado Vacío (cuando no hay datos)
 * ```
 *
 * **Características principales:**
 * - **Gráfico horizontal**: Barras horizontales para mejor lectura de nombres largos
 * - **Top N items**: Muestra los errores más frecuentes ordenados por cantidad
 * - **Colores degradados**: Paleta de 10 colores (rojo → verde → azul)
 * - **Responsive**: Se adapta al ancho del contenedor padre
 * - **Tooltip interactivo**: Muestra ocurrencias y porcentaje al hacer hover
 * - **Truncamiento inteligente**: Acorta nombres largos para evitar overflow
 * - **Estado vacío**: Mensaje amigable cuando no hay datos
 * - **Personalizable**: Altura, título y color de barras configurables
 *
 * **Tipos de datos visualizados:**
 *
 * | Campo | Tipo | Propósito | Ejemplo |
 * |-------|------|-----------|---------|
 * | **name** | string | ID de la regla WCAG | 'color-contrast' |
 * | **value** | number | Cantidad de ocurrencias | 25 |
 * | **percentage** | number | % sobre total de errores | 35.5 |
 *
 * **Estructura de datos esperada:**
 * ```typescript
 * interface BarChartData {
 *   name: string;        // Identificador de la regla WCAG
 *   value: number;       // Conteo de violaciones
 *   percentage: number;  // Porcentaje del total
 * }
 * ```
 *
 * **Paleta de colores (BAR_COLORS):**
 *
 * Degradado de 10 colores con significado visual:
 * - **Rojo (#dc2626)**: Errores más frecuentes (alta prioridad)
 * - **Naranja (#ea580c)**: Errores frecuentes (prioridad media-alta)
 * - **Amarillo (#f59e0b, #eab308)**: Errores moderados
 * - **Lima/Verde (#84cc16, #22c55e, #10b981)**: Errores menos frecuentes
 * - **Teal/Cyan (#14b8a6, #06b6d4)**: Errores ocasionales
 * - **Azul (#0ea5e9)**: Errores raros
 *
 * Los colores se asignan cíclicamente usando módulo: `index % BAR_COLORS.length`
 *
 * **Algoritmo de truncamiento:**
 *
 * La función `truncateText()` recorta nombres largos para evitar overflow:
 * ```
 * Input: "color-contrast-enhanced-aaa", maxLength: 25
 * Output: "color-contrast-enhanced-..."
 * ```
 *
 * - Longitud por defecto: 30 caracteres
 * - YAxis usa 25 caracteres (ajustado al width de 140px)
 * - Añade "..." al final si se trunca
 * - Tooltip muestra nombre completo al hacer hover
 *
 * **Layout del gráfico:**
 *
 * - **Layout**: "vertical" (barras horizontales)
 * - **Margins**: { top: 5, right: 30, left: 150, bottom: 5 }
 *   - Left: 150px para acomodar nombres de reglas
 *   - Right: 30px para margen de valores
 * - **YAxis width**: 140px (espacio para texto truncado)
 * - **Grid**: Solo líneas horizontales (vertical=false)
 * - **Border radius**: [0, 4, 4, 0] (redondeado a la derecha)
 *
 * **Interactividad (Tooltip):**
 *
 * Al hacer hover sobre una barra:
 * ```
 * Label: "Regla: color-contrast"
 * Value: "25 ocurrencias (35.5%)"
 * Category: "Errores"
 * ```
 *
 * - **formatter**: Personaliza el formato del valor mostrado
 * - **labelFormatter**: Personaliza el formato del label (nombre de regla)
 * - Acceso a `props.payload.percentage` para mostrar porcentaje
 * - Internacionalizado con hook useTranslation
 *
 * **Estado vacío:**
 *
 * Cuando `data.length === 0`:
 * - Muestra contenedor con height fijo (h-64 = 256px)
 * - Mensaje centrado: "No hay datos para mostrar"
 * - Estilo: border gris, fondo gris claro (bg-gray-50)
 * - Return anticipado para evitar renderizar gráfico vacío
 *
 * **Responsive design:**
 *
 * - **ResponsiveContainer**: Se adapta al 100% del ancho del padre
 * - **Height**: Configurable mediante prop (default: 400px)
 * - **Adaptación móvil**:
 *   - Scroll horizontal si muchas barras
 *   - YAxis ajustada con truncamiento
 *   - Tooltip funciona bien en touch
 *
 * **Props configurables:**
 *
 * | Prop | Tipo | Default | Descripción |
 * |------|------|---------|-------------|
 * | **data** | BarChartData[] | - | Array de datos a visualizar (requerido) |
 * | **height** | number | 400 | Altura del gráfico en píxeles |
 * | **title** | string | undefined | Título opcional sobre el gráfico |
 * | **barColor** | string | BAR_COLORS | Color uniforme para todas las barras |
 *
 * **Casos de uso:**
 *
 * 1. **Dashboard principal**: Top 10 errores más frecuentes
 * 2. **Análisis detallado**: Visualizar distribución de problemas
 * 3. **Comparativas**: Evolución de errores entre análisis
 * 4. **Reportes**: Inclusión en PDFs exportados
 * 5. **Priorización**: Identificar qué reglas corregir primero
 *
 * @example
 * // Uso básico con datos predefinidos
 * ```tsx
 * import { TopIssuesChart } from '@/components/analysis/results';
 *
 * const topErrors = [
 *   { name: 'color-contrast', value: 25, percentage: 35.5 },
 *   { name: 'image-alt', value: 18, percentage: 25.7 },
 *   { name: 'link-name', value: 12, percentage: 17.1 },
 *   { name: 'button-name', value: 8, percentage: 11.4 },
 *   { name: 'label', value: 7, percentage: 10.0 }
 * ];
 *
 * <TopIssuesChart data={topErrors} />
 * ```
 *
 * @example
 * // Con título personalizado y altura ajustada
 * ```tsx
 * <TopIssuesChart
 *   data={topErrors}
 *   title="Top 5 Problemas Detectados"
 *   height={300}
 * />
 * ```
 *
 * @example
 * // Con color uniforme para todas las barras
 * ```tsx
 * <TopIssuesChart
 *   data={topErrors}
 *   title="Errores Críticos"
 *   barColor="#dc2626"  // Rojo para indicar alta prioridad
 *   height={350}
 * />
 * ```
 *
 * @example
 * // Procesamiento de datos desde resultados de análisis
 * ```tsx
 * import { useMemo } from 'react';
 *
 * const TopIssuesView = ({ violations }) => {
 *   const chartData = useMemo(() => {
 *     // Agrupar por ruleId y contar
 *     const grouped = violations.reduce((acc, item) => {
 *       acc[item.id] = (acc[item.id] || 0) + 1;
 *       return acc;
 *     }, {});
 *
 *     // Convertir a formato BarChartData
 *     const total = violations.length;
 *     return Object.entries(grouped)
 *       .map(([name, value]) => ({
 *         name,
 *         value: value as number,
 *         percentage: ((value as number) / total) * 100
 *       }))
 *       .sort((a, b) => b.value - a.value)
 *       .slice(0, 10); // Top 10
 *   }, [violations]);
 *
 *   return <TopIssuesChart data={chartData} title="Top 10 Errores" />;
 * };
 * ```
 *
 * @dependencies
 * - **recharts**: Librería de gráficos React
 *   - Bar, BarChart: Componentes base del gráfico
 *   - CartesianGrid: Grid de fondo
 *   - Cell: Para colorear barras individualmente
 *   - ResponsiveContainer: Adaptación responsive
 *   - Tooltip: Interactividad hover
 *   - XAxis, YAxis: Ejes del gráfico
 * - **react-i18next**: Hook useTranslation para i18n
 * - **@/types/analysis-results.types**: BarChartData interface
 *
 * @performance
 * - **Rendering**: O(n) donde n = cantidad de barras
 * - **Re-renders**: Solo cuando cambian props (data, height, title, barColor)
 * - **Memoization**: No necesaria, componente liviano
 * - **Optimización Recharts**: Usa virtualización interna
 * - **Truncamiento**: O(1) por nombre (substring operation)
 *
 * @accessibility
 * - **Semántica**: Contenedor con roles apropiados
 * - **Tooltip**: Información accesible via hover/focus
 * - **Colores**: Contraste suficiente en todos los colores de la paleta
 * - **Texto alternativo**: Nombres de reglas legibles en YAxis
 * - **Estado vacío**: Mensaje descriptivo cuando no hay datos
 * - **Responsive**: Adaptado para touch devices
 *
 * @technical
 * **Helpers implementados:**
 * - `truncateText(text, maxLength)`: Trunca strings largos
 *
 * **Constantes:**
 * - `BAR_COLORS`: Array de 10 colores hexadecimales
 *
 * **Configuración de Recharts:**
 * - Layout vertical para barras horizontales
 * - Grid solo horizontal (mejor lectura)
 * - Tooltip customizado con porcentajes
 * - Cells individuales con colores degradados
 * - Border radius solo a la derecha de las barras
 *
 * **Consideraciones de UX:**
 * - Barras horizontales facilitan lectura de nombres largos
 * - Tooltip muestra información completa al hover
 * - Colores indican visualmente frecuencia (rojo = más frecuente)
 * - Estado vacío evita confusión cuando no hay datos
 * - Título opcional permite contexto adicional
 * - Height configurable se adapta a diferentes layouts
 *
 * @see {@link TopIssuesChartProps} Props del componente
 * @see {@link BarChartData} Estructura de datos del gráfico
 * @see {@link AnalysisResults} Componente padre que consume este chart
 *
 * @author Accessibility Team
 * @version 2.0.0 (Converted to Material-UI)
 * @since 2024-11-09
 * @updated 2025-11-11 - Converted from Tailwind to Material-UI
 */

import { Box, Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import type { BarChartData } from '@/types/analysis-results.types';

/**
 * Props para TopIssuesChart
 */
export interface TopIssuesChartProps {
  /** Datos para el gráfico de barras */
  data: BarChartData[];
  /** Altura del gráfico en píxeles */
  height?: number;
  /** Título opcional del gráfico */
  title?: string;
  /** Color de las barras */
  barColor?: string;
}

/**
 * Paleta de colores para las barras (degradado de rojo a naranja)
 */
const BAR_COLORS = [
  '#dc2626', // red-600
  '#ea580c', // orange-600
  '#f59e0b', // amber-500
  '#eab308', // yellow-500
  '#84cc16', // lime-500
  '#22c55e', // green-500
  '#10b981', // emerald-500
  '#14b8a6', // teal-500
  '#06b6d4', // cyan-500
  '#0ea5e9', // sky-500
];

/**
 * Trunca el texto del nombre si es muy largo
 */
const truncateText = (text: string, maxLength: number = 30): string => {
  return text.length > maxLength ? `${text.substring(0, maxLength)}...` : text;
};

/**
 * Gráfico de barras para top errores
 */
export function TopIssuesChart({
  data,
  height = 400,
  title,
  barColor,
}: Readonly<TopIssuesChartProps>) {
  const { t } = useTranslation();

  if (data.length === 0) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: 256,
          borderRadius: 1,
          border: 1,
          borderColor: 'divider',
          bgcolor: 'grey.50',
        }}
      >
        <Typography variant="body2" color="text.secondary">
          {t('results.chart.noData')}
        </Typography>
      </Box>
    );
  }

  return (
    <Paper
      elevation={1}
      sx={{
        borderRadius: 1,
        border: 1,
        borderColor: 'divider',
        p: 2,
      }}
    >
      {title && (
        <Typography variant="h6" sx={{ mb: 2 }}>
          {title}
        </Typography>
      )}

      <ResponsiveContainer width="100%" height={height}>
        <BarChart
          data={data}
          layout="vertical"
          margin={{ top: 5, right: 30, left: 150, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
          <XAxis type="number" />
          <YAxis
            type="category"
            dataKey="name"
            width={140}
            tickFormatter={(value: string) => truncateText(value, 25)}
          />
          <Tooltip
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: number, _name: string, props: any) => [
              `${value} ${t('results.chart.occurrences')} (${(props.payload.percentage as number)?.toFixed(1)}%)`,
              t('results.chart.errors'),
            ]}
            labelFormatter={(label: string) => `${t('results.chart.rule')}: ${label}`}
          />
          <Bar dataKey="value" radius={[0, 4, 4, 0]}>
            {data.map((_entry, index) => (
              <Cell
                key={`bar-${data[index]?.name || index}`}
                fill={barColor || BAR_COLORS[index % BAR_COLORS.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Paper>
  );
}
