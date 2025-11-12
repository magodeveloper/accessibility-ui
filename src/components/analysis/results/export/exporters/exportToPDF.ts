import type { EnrichedAnalysisData } from '../../types/analysis-results.types';

/**
 * Genera un gráfico de dona (distribución por impacto) usando Chart.js
 */
async function generateImpactChart(data: EnrichedAnalysisData): Promise<string> {
  const { Chart } = await import('chart.js/auto');

  // Crear canvas temporal
  const canvas = document.createElement('canvas');
  canvas.width = 400;
  canvas.height = 400;

  // Preparar datos
  const impactCounts = {
    critical: data.allErrors.filter(e => e.impact === 'critical').length,
    serious: data.allErrors.filter(e => e.impact === 'serious').length,
    moderate: data.allErrors.filter(e => e.impact === 'moderate').length,
    minor: data.allErrors.filter(e => e.impact === 'minor').length,
  };

  const labels = ['Critical', 'Serious', 'Moderate', 'Minor'];
  const chartData = [
    impactCounts.critical,
    impactCounts.serious,
    impactCounts.moderate,
    impactCounts.minor,
  ];
  const colors = ['#ef4444', '#ea580c', '#f59e0b', '#3b82f6'];

  // Crear gráfico
  const chart = new Chart(canvas, {
    type: 'doughnut',
    data: {
      labels,
      datasets: [
        {
          data: chartData,
          backgroundColor: colors,
          borderWidth: 2,
          borderColor: '#ffffff',
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            font: { size: 14 },
            padding: 15,
          },
        },
        title: {
          display: true,
          text: 'Distribución de Impacto',
          font: { size: 18, weight: 'bold' },
          padding: { top: 10, bottom: 20 },
        },
      },
    },
  });

  // Convertir a imagen
  const imageData = canvas.toDataURL('image/png');
  chart.destroy();

  return imageData;
}

/**
 * Genera un gráfico de barras horizontales (top 5 issues) usando Chart.js
 */
async function generateTopIssuesChart(data: EnrichedAnalysisData): Promise<string> {
  const { Chart } = await import('chart.js/auto');

  // Crear canvas temporal
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 400;

  // Preparar datos - Top 5 para que sea legible
  const topIssues = data.topIssues.slice(0, 5);
  const labels = topIssues.map(issue => {
    // Truncar nombres largos
    const maxLength = 25;
    return issue.ruleId.length > maxLength
      ? issue.ruleId.substring(0, maxLength) + '...'
      : issue.ruleId;
  });
  const chartData = topIssues.map(issue => issue.count);

  // Colores según impacto
  const colors = topIssues.map(issue => {
    switch (issue.impact) {
      case 'critical':
        return '#ef4444';
      case 'serious':
        return '#ea580c';
      case 'moderate':
        return '#f59e0b';
      default:
        return '#3b82f6';
    }
  });

  // Crear gráfico
  const chart = new Chart(canvas, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        {
          label: 'Ocurrencias',
          data: chartData,
          backgroundColor: colors,
          borderWidth: 0,
        },
      ],
    },
    options: {
      responsive: false,
      indexAxis: 'y',
      plugins: {
        legend: {
          display: false,
        },
        title: {
          display: true,
          text: 'Top 5 Errores Más Frecuentes',
          font: { size: 18, weight: 'bold' },
          padding: { top: 10, bottom: 20 },
        },
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            precision: 0,
          },
        },
        y: {
          ticks: {
            font: { size: 11 },
          },
        },
      },
    },
  });

  // Convertir a imagen
  const imageData = canvas.toDataURL('image/png');
  chart.destroy();

  return imageData;
}

/**
 * Genera un gráfico de líneas (tendencia de errores por criterio WCAG) usando Chart.js
 */
async function generateWCAGTrendChart(data: EnrichedAnalysisData): Promise<string> {
  const { Chart } = await import('chart.js/auto');

  // Crear canvas temporal
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 350;

  // Agrupar errores por criterio WCAG
  const wcagCriteria = new Map<string, number>();
  for (const error of data.allErrors) {
    if (error.wcag.criterion) {
      const current = wcagCriteria.get(error.wcag.criterion) || 0;
      wcagCriteria.set(error.wcag.criterion, current + 1);
    }
  }

  // Ordenar por número de errores y tomar top 8
  const sortedCriteria = Array.from(wcagCriteria.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const labels = sortedCriteria.map(([criterion]) => criterion);
  const chartData = sortedCriteria.map(([, count]) => count);

  // Crear gráfico
  const chart = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Número de Errores',
          data: chartData,
          borderColor: '#2563eb',
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointBackgroundColor: '#2563eb',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointHoverRadius: 7,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
        },
        title: {
          display: true,
          text: 'Errores por Criterio WCAG',
          font: { size: 18, weight: 'bold' },
          padding: { top: 10, bottom: 20 },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            precision: 0,
          },
          title: {
            display: true,
            text: 'Cantidad de Errores',
          },
        },
        x: {
          ticks: {
            font: { size: 10 },
            maxRotation: 45,
            minRotation: 45,
          },
          title: {
            display: true,
            text: 'Criterios WCAG',
          },
        },
      },
    },
  });

  // Convertir a imagen
  const imageData = canvas.toDataURL('image/png');
  chart.destroy();

  return imageData;
}

/**
 * Genera un gráfico de radar (cumplimiento por categoría) usando Chart.js
 */
async function generateComplianceRadarChart(data: EnrichedAnalysisData): Promise<string> {
  const { Chart } = await import('chart.js/auto');

  // Crear canvas temporal
  const canvas = document.createElement('canvas');
  canvas.width = 450;
  canvas.height = 450;

  // Calcular métricas de cumplimiento por categoría
  const totalTests = data.metrics.totalTests;
  const categories = [
    'Violations',
    'Incomplete',
    'Passes',
    'Critical',
    'Moderate',
    'WCAG A',
    'WCAG AA',
  ];

  // Calcular porcentajes (0-100)
  const scores = [
    100 - (data.errorsByType.violations.length / totalTests) * 100,
    100 - (data.errorsByType.incomplete.length / totalTests) * 100,
    (data.errorsByType.passes.length / totalTests) * 100,
    100 - (data.metrics.criticalIssues / totalTests) * 100,
    100 - (data.allErrors.filter(e => e.impact === 'moderate').length / totalTests) * 100,
    data.metrics.wcagCompliance.levelA.percentage,
    data.metrics.wcagCompliance.levelAA.percentage,
  ];

  // Crear gráfico
  const chart = new Chart(canvas, {
    type: 'radar',
    data: {
      labels: categories,
      datasets: [
        {
          label: 'Cumplimiento (%)',
          data: scores,
          borderColor: '#10b981',
          backgroundColor: 'rgba(16, 185, 129, 0.2)',
          borderWidth: 3,
          pointRadius: 5,
          pointBackgroundColor: '#10b981',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointHoverRadius: 7,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
        },
        title: {
          display: true,
          text: 'Radar de Cumplimiento por Categoría',
          font: { size: 18, weight: 'bold' },
          padding: { top: 10, bottom: 20 },
        },
      },
      scales: {
        r: {
          beginAtZero: true,
          max: 100,
          ticks: {
            stepSize: 20,
            callback: function (value) {
              return value + '%';
            },
          },
          pointLabels: {
            font: { size: 11 },
          },
        },
      },
    },
  });

  // Convertir a imagen
  const imageData = canvas.toDataURL('image/png');
  chart.destroy();

  return imageData;
}

/**
 * Genera un gráfico de área (distribución por herramienta) usando Chart.js
 */
async function generateToolDistributionChart(data: EnrichedAnalysisData): Promise<string> {
  const { Chart } = await import('chart.js/auto');

  // Crear canvas temporal
  const canvas = document.createElement('canvas');
  canvas.width = 600;
  canvas.height = 350;

  // Agrupar errores por herramienta y nivel de impacto
  const axeErrors = data.allErrors.filter(e => e.tool === 'axe-core');
  const ibmErrors = data.allErrors.filter(e => e.tool === 'equal-access');

  const impacts = ['critical', 'serious', 'moderate', 'minor'];
  const labels = ['Critical', 'Serious', 'Moderate', 'Minor'];

  const axeData = impacts.map(impact => axeErrors.filter(e => e.impact === impact).length);
  const ibmData = impacts.map(impact => ibmErrors.filter(e => e.impact === impact).length);

  // Crear gráfico
  const chart = new Chart(canvas, {
    type: 'line',
    data: {
      labels,
      datasets: [
        {
          label: 'Axe Core',
          data: axeData,
          borderColor: '#8b5cf6',
          backgroundColor: 'rgba(139, 92, 246, 0.3)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointBackgroundColor: '#8b5cf6',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
        },
        {
          label: 'IBM Equal Access',
          data: ibmData,
          borderColor: '#06b6d4',
          backgroundColor: 'rgba(6, 182, 212, 0.3)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointRadius: 5,
          pointBackgroundColor: '#06b6d4',
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
        },
      ],
    },
    options: {
      responsive: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
        },
        title: {
          display: true,
          text: 'Distribución de Errores por Herramienta',
          font: { size: 18, weight: 'bold' },
          padding: { top: 10, bottom: 20 },
        },
      },
      scales: {
        y: {
          beginAtZero: true,
          stacked: false,
          ticks: {
            precision: 0,
          },
          title: {
            display: true,
            text: 'Cantidad de Errores',
          },
        },
        x: {
          title: {
            display: true,
            text: 'Nivel de Impacto',
          },
        },
      },
      interaction: {
        intersect: false,
        mode: 'index',
      },
    },
  });

  // Convertir a imagen
  const imageData = canvas.toDataURL('image/png');
  chart.destroy();

  return imageData;
}

/**
 * Exporta los datos de análisis a formato PDF con jsPDF y gráficos Chart.js.
 *
 * Características:
 * - Importación dinámica de jsPDF y Chart.js (reduce bundle size)
 * - Formato A4 portrait con márgenes de 20mm
 * - Header con gradiente azul
 * - Secciones: Información General, Métricas, Prioridad, Gráficos, Top 10, Categorías
 * - 5 gráficos Chart.js inline: Donut, Barras, Líneas, Radar, Área
 * - Paginación automática con checkPageBreak
 * - Footer con número de página en todas las páginas
 *
 * @param data - Datos de análisis enriquecidos
 * @param filename - Nombre del archivo a descargar
 */
export async function exportToPDF(data: EnrichedAnalysisData, filename: string): Promise<void> {
  // Importación dinámica para reducir bundle size
  const { jsPDF } = await import('jspdf');

  // Crear documento PDF en formato A4
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Configuración de colores (como tuplas para TypeScript)
  const primaryColor: [number, number, number] = [37, 99, 235]; // blue-600
  const successColor: [number, number, number] = [16, 185, 129]; // green-500
  const warningColor: [number, number, number] = [245, 158, 11]; // amber-500
  const dangerColor: [number, number, number] = [239, 68, 68]; // red-500
  const grayColor: [number, number, number] = [107, 114, 128]; // gray-500
  const darkColor: [number, number, number] = [31, 41, 55]; // gray-800

  // Dimensiones
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  let yPosition = margin;

  // Helper para agregar nueva página si es necesario
  const checkPageBreak = (requiredSpace: number) => {
    if (yPosition + requiredSpace > pageHeight - margin) {
      doc.addPage();
      yPosition = margin;
      return true;
    }
    return false;
  };

  // ========== HEADER ==========
  doc.setFillColor(...primaryColor);
  doc.rect(0, 0, pageWidth, 40, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.setFont('helvetica', 'bold');
  doc.text('Reporte de Accesibilidad Web', margin, 20);

  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Generado: ${new Date().toLocaleString('es-ES')}`, margin, 30);

  yPosition = 50;

  // ========== INFORMACIÓN GENERAL ==========
  doc.setTextColor(...darkColor);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('Información General', margin, yPosition);
  yPosition += 10;

  // Determinar nombre de herramienta para PDF
  let pdfToolName: string;
  if (data.metadata.tool === 'both') {
    pdfToolName = 'Ambas';
  } else if (data.metadata.tool === 'axe-core') {
    pdfToolName = 'Axe Core';
  } else {
    pdfToolName = 'IBM Equal Access';
  }

  // Grid de metadata
  const metadataItems = [
    {
      label: 'ID Análisis',
      value: data.analysisId || 'Anónimo',
    },
    {
      label: 'Tipo de Entrada',
      value: data.metadata.inputType.toUpperCase(),
    },
    {
      label: 'Herramienta',
      value: pdfToolName,
    },
    {
      label: 'Duración',
      value: `${data.metadata.duration}ms`,
    },
  ];

  doc.setFontSize(9);
  const boxWidth = (contentWidth - 10) / 2;
  const boxHeight = 15;

  for (const [index, item] of metadataItems.entries()) {
    const col = index % 2;
    const row = Math.floor(index / 2);
    const x = margin + col * (boxWidth + 10);
    const y = yPosition + row * (boxHeight + 5);

    // Fondo gris
    doc.setFillColor(243, 244, 246);
    doc.roundedRect(x, y, boxWidth, boxHeight, 2, 2, 'F');

    // Label
    doc.setTextColor(...grayColor);
    doc.setFont('helvetica', 'normal');
    doc.text(item.label, x + 3, y + 5);

    // Value
    doc.setTextColor(...darkColor);
    doc.setFont('helvetica', 'bold');
    doc.text(String(item.value), x + 3, y + 11);
  }

  yPosition += Math.ceil(metadataItems.length / 2) * (boxHeight + 5) + 10;

  // ========== MÉTRICAS PRINCIPALES ==========
  checkPageBreak(50);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkColor);
  doc.text('Métricas Principales', margin, yPosition);
  yPosition += 10;

  // Determinar color del score para PDF
  let scoreMetricColor: [number, number, number];
  if (data.metrics.accessibilityScore >= 80) {
    scoreMetricColor = successColor;
  } else if (data.metrics.accessibilityScore >= 60) {
    scoreMetricColor = warningColor;
  } else {
    scoreMetricColor = dangerColor;
  }

  const metrics = [
    {
      label: 'Score de Accesibilidad',
      value: `${data.metrics.accessibilityScore}/100`,
      color: scoreMetricColor,
    },
    {
      label: 'Total de Errores',
      value: data.metrics.totalIssues.toString(),
      sublabel: `${data.metrics.criticalIssues} críticos`,
      color: dangerColor,
    },
    {
      label: 'Tests Ejecutados',
      value: data.metrics.totalTests.toString(),
      sublabel: `${data.metrics.successRate.toFixed(1)}% exitosos`,
      color: primaryColor,
    },
  ];

  const metricBoxWidth = (contentWidth - 20) / 3;
  const metricBoxHeight = 25;

  for (const [index, metric] of metrics.entries()) {
    const x = margin + index * (metricBoxWidth + 10);
    const y = yPosition;

    // Fondo con color
    doc.setFillColor(...metric.color);
    doc.roundedRect(x, y, metricBoxWidth, metricBoxHeight, 3, 3, 'F');

    // Label
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(metric.label, x + metricBoxWidth / 2, y + 5, {
      align: 'center',
    });

    // Value
    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(metric.value, x + metricBoxWidth / 2, y + 14, {
      align: 'center',
    });

    // Sublabel
    if (metric.sublabel) {
      doc.setFontSize(7);
      doc.setFont('helvetica', 'normal');
      doc.text(metric.sublabel, x + metricBoxWidth / 2, y + 20, {
        align: 'center',
      });
    }
  }

  yPosition += metricBoxHeight + 15;

  // ========== ERRORES POR PRIORIDAD ==========
  checkPageBreak(40);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkColor);
  doc.text('Errores por Prioridad', margin, yPosition);
  yPosition += 10;

  const priorities = [
    {
      label: 'Must Fix',
      value: data.groupedByPriority.mustFix.length,
      sublabel: 'Critical + Serious',
      color: dangerColor,
    },
    {
      label: 'Should Fix',
      value: data.groupedByPriority.shouldFix.length,
      sublabel: 'Moderate',
      color: warningColor,
    },
    {
      label: 'Could Fix',
      value: data.groupedByPriority.couldFix.length,
      sublabel: 'Minor',
      color: successColor,
    },
  ];

  for (const [index, priority] of priorities.entries()) {
    const x = margin + index * (metricBoxWidth + 10);
    const y = yPosition;

    doc.setFillColor(...priority.color);
    doc.roundedRect(x, y, metricBoxWidth, metricBoxHeight, 3, 3, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.text(priority.label, x + metricBoxWidth / 2, y + 5, {
      align: 'center',
    });

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.text(priority.value.toString(), x + metricBoxWidth / 2, y + 14, {
      align: 'center',
    });

    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.text(priority.sublabel, x + metricBoxWidth / 2, y + 20, {
      align: 'center',
    });
  }

  yPosition += metricBoxHeight + 15;

  // ========== GRÁFICOS ==========
  // Generar gráficos de forma asíncrona
  try {
    checkPageBreak(90);

    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...darkColor);
    doc.text('Visualizaciones y Análisis Gráfico', margin, yPosition);
    yPosition += 10;

    // === GRÁFICO 1: Distribución de Impacto (Dona) ===
    const impactChartImage = await generateImpactChart(data);
    const chartWidth = 80;
    const chartHeight = 80;

    // Centrar el gráfico
    const chartX = margin + (contentWidth - chartWidth) / 2;
    doc.addImage(impactChartImage, 'PNG', chartX, yPosition, chartWidth, chartHeight);
    yPosition += chartHeight + 10;

    // === GRÁFICO 2: Top 5 Errores (Barras Horizontales) ===
    checkPageBreak(90);

    const topIssuesChartImage = await generateTopIssuesChart(data);
    const topChartWidth = contentWidth;
    const topChartHeight = 70;

    doc.addImage(topIssuesChartImage, 'PNG', margin, yPosition, topChartWidth, topChartHeight);
    yPosition += topChartHeight + 15;

    // === GRÁFICO 3: Tendencia por Criterio WCAG (Líneas) ===
    checkPageBreak(90);

    const wcagTrendImage = await generateWCAGTrendChart(data);
    const wcagChartWidth = contentWidth;
    const wcagChartHeight = 65;

    doc.addImage(wcagTrendImage, 'PNG', margin, yPosition, wcagChartWidth, wcagChartHeight);
    yPosition += wcagChartHeight + 15;

    // === GRÁFICO 4: Radar de Cumplimiento ===
    checkPageBreak(90);

    const radarChartImage = await generateComplianceRadarChart(data);
    const radarChartWidth = 80;
    const radarChartHeight = 80;

    // Centrar el gráfico radar
    const radarChartX = margin + (contentWidth - radarChartWidth) / 2;
    doc.addImage(radarChartImage, 'PNG', radarChartX, yPosition, radarChartWidth, radarChartHeight);
    yPosition += radarChartHeight + 10;

    // === GRÁFICO 5: Distribución por Herramienta (Área) ===
    // Solo mostrar si hay datos de ambas herramientas
    const hasAxeData = data.allErrors.some(e => e.tool === 'axe-core');
    const hasIbmData = data.allErrors.some(e => e.tool === 'equal-access');

    if (hasAxeData && hasIbmData) {
      checkPageBreak(90);

      const toolDistImage = await generateToolDistributionChart(data);
      const toolChartWidth = contentWidth;
      const toolChartHeight = 65;

      doc.addImage(toolDistImage, 'PNG', margin, yPosition, toolChartWidth, toolChartHeight);
      yPosition += toolChartHeight + 15;
    }
  } catch (error) {
    console.error('Error generando gráficos para PDF:', error);
    // Continuar sin gráficos si hay error
  }

  // ========== TOP 10 ERRORES ==========
  checkPageBreak(100);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkColor);
  doc.text('Top 10 Errores Más Frecuentes', margin, yPosition);
  yPosition += 10;

  // Tabla header
  doc.setFillColor(243, 244, 246);
  doc.rect(margin, yPosition, contentWidth, 8, 'F');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkColor);
  doc.text('#', margin + 2, yPosition + 5);
  doc.text('Regla', margin + 10, yPosition + 5);
  doc.text('Impacto', margin + 90, yPosition + 5);
  doc.text('Ocurr.', margin + 120, yPosition + 5);
  doc.text('%', margin + 140, yPosition + 5);

  yPosition += 10;

  // Tabla rows
  for (const [index, issue] of data.topIssues.slice(0, 10).entries()) {
    checkPageBreak(15);

    if (index % 2 === 0) {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, yPosition - 3, contentWidth, 10, 'F');
    }

    doc.setFontSize(7);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...darkColor);

    // Número
    doc.text(`${index + 1}`, margin + 2, yPosition + 3);

    // Regla (truncada si es muy larga)
    const ruleText =
      issue.ruleId.length > 30 ? issue.ruleId.substring(0, 30) + '...' : issue.ruleId;
    doc.text(ruleText, margin + 10, yPosition + 3);

    // Impacto - determinar color
    let impactColor: [number, number, number];
    if (issue.impact === 'critical') {
      impactColor = dangerColor;
    } else if (issue.impact === 'serious') {
      impactColor = [234, 88, 12]; // orange-700
    } else if (issue.impact === 'moderate') {
      impactColor = warningColor;
    } else {
      impactColor = primaryColor;
    }

    doc.setTextColor(...impactColor);
    doc.setFont('helvetica', 'bold');
    doc.text(issue.impact.toUpperCase(), margin + 90, yPosition + 3);

    // Ocurrencias
    doc.setTextColor(...darkColor);
    doc.setFont('helvetica', 'normal');
    doc.text(issue.count.toString(), margin + 120, yPosition + 3);

    // Porcentaje
    doc.text(`${issue.percentage.toFixed(1)}%`, margin + 140, yPosition + 3);

    yPosition += 10;
  }

  yPosition += 5;

  // ========== RESUMEN POR CATEGORÍA ==========
  checkPageBreak(60);

  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkColor);
  doc.text('Resumen por Categoría', margin, yPosition);
  yPosition += 10;

  const categories = [
    {
      name: 'Violations',
      count: data.errorsByType.violations.length,
      desc: 'Errores que deben corregirse',
    },
    {
      name: 'Incomplete',
      count: data.errorsByType.incomplete.length,
      desc: 'Necesitan revisión manual',
    },
    {
      name: 'Passes',
      count: data.errorsByType.passes.length,
      desc: 'Tests exitosos',
    },
    {
      name: 'Inapplicable',
      count: data.errorsByType.inapplicable.length,
      desc: 'No aplicables',
    },
  ];

  // Tabla header
  doc.setFillColor(243, 244, 246);
  doc.rect(margin, yPosition, contentWidth, 8, 'F');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(...darkColor);
  doc.text('Categoría', margin + 2, yPosition + 5);
  doc.text('Cantidad', margin + 70, yPosition + 5);
  doc.text('Descripción', margin + 100, yPosition + 5);

  yPosition += 10;

  for (const [index, category] of categories.entries()) {
    checkPageBreak(10);

    if (index % 2 === 0) {
      doc.setFillColor(249, 250, 251);
      doc.rect(margin, yPosition - 3, contentWidth, 10, 'F');
    }

    doc.setFontSize(8);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...darkColor);
    doc.text(category.name, margin + 2, yPosition + 3);

    doc.setFont('helvetica', 'normal');
    doc.text(category.count.toString(), margin + 70, yPosition + 3);
    doc.text(category.desc, margin + 100, yPosition + 3);

    yPosition += 10;
  }

  // ========== FOOTER ==========
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const totalPages = (doc as any).internal.getNumberOfPages();

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);

    // Línea separadora
    doc.setDrawColor(...grayColor);
    doc.setLineWidth(0.5);
    doc.line(margin, pageHeight - 15, pageWidth - margin, pageHeight - 15);

    // Texto del footer
    doc.setFontSize(8);
    doc.setTextColor(...grayColor);
    doc.setFont('helvetica', 'normal');
    doc.text('Reporte generado por Accessibility Analysis Tool', pageWidth / 2, pageHeight - 10, {
      align: 'center',
    });

    // Número de página
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - margin, pageHeight - 10, {
      align: 'right',
    });
  }

  // Guardar el PDF
  doc.save(filename);
}
