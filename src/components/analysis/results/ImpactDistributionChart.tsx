/**
 * @fileoverview Gráfico de Donut para Distribución de Impactos de Accesibilidad
 *
 * @module components/analysis/results/ImpactDistributionChart
 *
 * @description
 * Componente de visualización que muestra la distribución proporcional de errores de accesibilidad
 * agrupados por nivel de impacto (crítico, grave, moderado, menor) mediante un gráfico de donut interactivo.
 * **CONVERTIDO A MATERIAL-UI** - Sin Tailwind CSS.
 *
 * **Características principales:**
 * - **Gráfico de donut**: Visualización circular con centro hueco para mejor legibilidad
 * - **Codificación por colores**: Cada nivel de impacto tiene su color distintivo (rojo, naranja, amarillo, azul)
 * - **Interactividad**: Tooltips al hacer hover mostrando valores absolutos y porcentajes
 * - **Leyenda dinámica**: Lista de impactos con conteos y porcentajes en la parte inferior
 * - **Labels internos**: Valores y porcentajes mostrados directamente en cada segmento
 * - **Estado vacío**: Mensaje amigable cuando no hay datos para visualizar
 * - **Responsive**: Se adapta automáticamente al tamaño del contenedor
 * - **Filtrado inteligente**: Excluye automáticamente categorías con valor 0
 * - **Material-UI nativo**: Usa Paper, Box, Typography de MUI
 *
 * **Estructura visual:**
 * ```
 * ┌─────────────────────────────────────┐
 * │ Distribución por Impacto            │ ← Título opcional (Typography)
 * │                                     │
 * │         ╭─────────╮                 │
 * │      ╭──┤ Critical├──╮              │
 * │     │   │  5 (20%) │  │             │
 * │    │    ╰─────────╯   │            │
 * │   │   Serious 12 (48%) │           │
 * │    │                   │            │
 * │     │  Moderate 8 (32%)│            │
 * │      ╰─────────────────╯            │
 * │                                     │
 * │ ■ Critical: 5 (20%)                 │ ← Leyenda
 * │ ■ Serious: 12 (48%)                 │
 * │ ■ Moderate: 8 (32%)                 │
 * └─────────────────────────────────────┘
 * ```
 *
 * **Mapeo de colores por impacto:**
 * - `critical` → #dc2626 (Rojo oscuro) - Máxima prioridad
 * - `serious` → #ea580c (Naranja) - Alta prioridad
 * - `moderate` → #facc15 (Amarillo) - Prioridad media
 * - `minor` → #3b82f6 (Azul) - Prioridad baja
 *
 * **Tecnologías utilizadas:**
 * - Recharts 2.x para renderizado de gráficos
 * - Material-UI v5 para containers y typography
 * - ResponsiveContainer para adaptabilidad
 * - PieChart con innerRadius para efecto donut
 * - Tooltip personalizado con formato de porcentajes
 * - Legend con formatter customizado
 *
 * **Casos de uso:**
 * 1. Dashboard de resumen de análisis
 * 2. Informes ejecutivos con métricas visuales
 * 3. Comparación rápida de distribución de severidad
 * 4. Identificación visual de problemas críticos
 *
 * @example
 * // Uso básico con datos de impacto (Material-UI)
 * ```tsx
 * const impactData = [
 *   { name: 'Critical', value: 5, color: '#dc2626', percentage: 20 },
 *   { name: 'Serious', value: 12, color: '#ea580c', percentage: 48 },
 *   { name: 'Moderate', value: 8, color: '#facc15', percentage: 32 }
 * ];
 *
 * <ImpactDistributionChart data={impactData} />
 * ```
 *
 * @example
 * // Con título y altura personalizada
 * ```tsx
 * <ImpactDistributionChart
 *   data={impactData}
 *   title="Distribución por Impacto"
 *   height={400}
 * />
 * ```
 *
 * @example
 * // Datos vacíos (muestra estado vacío con MUI)
 * ```tsx
 * <ImpactDistributionChart data={[]} />
 * // Renderiza Paper con mensaje "No hay datos para mostrar"
 * ```
 *
 * @see {@link ResultsSummary} Componente padre que contiene este gráfico
 * @see {@link TopIssuesChart} Gráfico complementario de barras
 * @see {@link PieChartData} Tipo de dato para cada segmento del gráfico
 *
 * @author Accessibility Team
 * @version 2.0.0 (Converted to Material-UI)
 * @since 2024-11-09
 * @updated 2025-11-11
 */

import { Box, Paper, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

import type { PieChartData } from '@/types/analysis-results.types';

/**
 * Props para ImpactDistributionChart
 */
export interface ImpactDistributionChartProps {
  /** Datos para el gráfico de donut */
  data: PieChartData[];
  /** Altura del gráfico en píxeles */
  height?: number;
  /** Título opcional del gráfico */
  title?: string;
}

/**
 * Renderiza el label personalizado dentro del gráfico
 */
const renderLabel = (entry: PieChartData) => {
  return `${entry.value} (${entry.percentage?.toFixed(1)}%)`;
};

/**
 * Gráfico de donut para distribución de impactos
 */
export function ImpactDistributionChart({
  data,
  height = 300,
  title,
}: Readonly<ImpactDistributionChartProps>) {
  const { t } = useTranslation();

  // Filtrar datos con valor 0 para no mostrarlos
  const filteredData = data.filter(item => item.value > 0);

  if (filteredData.length === 0) {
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
          {t('analysis.results.charts.impact.noData', 'No hay datos para mostrar')}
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
        <PieChart>
          <Pie
            data={filteredData as never}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={renderLabel as never}
            outerRadius={100}
            innerRadius={60}
            fill="#8884d8"
            dataKey="value"
            paddingAngle={2}
          >
            {filteredData.map((entry, index) => (
              <Cell key={`pie-${entry.name}-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(value: number, _name: string, props: any) => [
              t('analysis.results.charts.impact.tooltip', '{{value}} errores ({{percentage}}%)', {
                value,
                percentage: (props.payload.percentage as number)?.toFixed(1),
              }),
              props.payload.name as string,
            ]}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            formatter={(_value, entry: any) => {
              const item = filteredData.find(d => d.name === entry.payload.name);
              return `${item?.name}: ${item?.value} (${item?.percentage?.toFixed(1)}%)`;
            }}
          />
        </PieChart>
      </ResponsiveContainer>
    </Paper>
  );
}
