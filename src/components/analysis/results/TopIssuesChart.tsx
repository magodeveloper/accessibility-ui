/**
 * @file TopIssuesChart.tsx
 * @description Gráfico de barras horizontales mostrando los errores más frecuentes
 *
 * @component TopIssuesChart
 * @description Utiliza Recharts para crear un gráfico de barras que muestra
 * los top N errores más comunes con sus conteos
 *
 * @example
 * ```tsx
 * const data = [
 *   { name: 'color-contrast', value: 25, percentage: 35.5 },
 *   { name: 'image-alt', value: 18, percentage: 25.7 }
 * ];
 * <TopIssuesChart data={data} />
 * ```
 *
 * @created 2025-11-09
 * @author Accessibility Analysis Team
 */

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
  if (data.length === 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-gray-50">
        <p className="text-sm text-gray-600">No hay datos para mostrar</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      {title && <h3 className="mb-4 text-lg font-semibold">{title}</h3>}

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
              `${value} ocurrencias (${(props.payload.percentage as number)?.toFixed(1)}%)`,
              'Errores',
            ]}
            labelFormatter={(label: string) => `Regla: ${label}`}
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
    </div>
  );
}
