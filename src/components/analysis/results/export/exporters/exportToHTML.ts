import type { EnrichedAnalysisData } from '../../types/analysis-results.types';

/**
 * Exporta los datos de análisis a formato HTML con CSS embebido.
 *
 * Características:
 * - HTML5 completo con doctype
 * - CSS embebido responsive
 * - Tabla de top 10 errores más frecuentes
 * - Métricas principales visuales
 * - Resumen por categoría
 * - Diseño optimizado para impresión
 *
 * @param data - Datos de análisis enriquecidos
 * @param filename - Nombre del archivo a descargar (default: 'reporte-accesibilidad.html')
 */
export function exportToHTML(
  data: EnrichedAnalysisData,
  filename: string = 'reporte-accesibilidad.html',
): void {
  const html = `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Reporte de Accesibilidad - ${data.analysisId || 'Anónimo'}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px;
      background: #f5f5f5;
    }
    .container {
      background: white;
      border-radius: 8px;
      padding: 30px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    header {
      border-bottom: 3px solid #2563eb;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    h1 { color: #1e40af; font-size: 2em; margin-bottom: 10px; }
    h2 { color: #1e40af; font-size: 1.5em; margin: 30px 0 15px; border-bottom: 2px solid #e5e7eb; padding-bottom: 10px; }
    h3 { color: #374151; font-size: 1.2em; margin: 20px 0 10px; }
    .metadata {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 15px;
      margin-bottom: 30px;
    }
    .metadata-item {
      background: #f3f4f6;
      padding: 15px;
      border-radius: 6px;
    }
    .metadata-item strong { display: block; color: #6b7280; font-size: 0.9em; margin-bottom: 5px; }
    .metadata-item span { font-size: 1.3em; font-weight: bold; color: #1f2937; }
    .metrics {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 15px;
      margin-bottom: 30px;
    }
    .metric-card {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 20px;
      border-radius: 8px;
      text-align: center;
    }
    .metric-card.success { background: linear-gradient(135deg, #10b981 0%, #059669 100%); }
    .metric-card.warning { background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); }
    .metric-card.danger { background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); }
    .metric-value { font-size: 2.5em; font-weight: bold; margin: 10px 0; }
    .metric-label { font-size: 0.9em; opacity: 0.9; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
      background: white;
    }
    th, td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
    }
    th {
      background: #f3f4f6;
      font-weight: 600;
      color: #374151;
    }
    tr:hover { background: #f9fafb; }
    .badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.85em;
      font-weight: 600;
      text-transform: uppercase;
    }
    .badge-critical { background: #fee2e2; color: #991b1b; }
    .badge-serious { background: #fed7aa; color: #9a3412; }
    .badge-moderate { background: #fef3c7; color: #92400e; }
    .badge-minor { background: #dbeafe; color: #1e40af; }
    footer {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e5e7eb;
      text-align: center;
      color: #6b7280;
      font-size: 0.9em;
    }
    @media print {
      body { background: white; }
      .container { box-shadow: none; }
    }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>Reporte de Accesibilidad Web</h1>
      <p>Generado el ${new Date().toLocaleString('es-ES')}</p>
    </header>

    <section>
      <h2>Información General</h2>
      <div class="metadata">
        <div class="metadata-item">
          <strong>Tipo de Entrada</strong>
          <span>${data.metadata.inputType.toUpperCase()}</span>
        </div>
        <div class="metadata-item">
          <strong>Herramienta</strong>
          <span>${(() => {
            if (data.metadata.tool === 'both') return 'Ambas';
            if (data.metadata.tool === 'axe-core') return 'Axe Core';
            return 'IBM Equal Access';
          })()}</span>
        </div>
        <div class="metadata-item">
          <strong>Duración</strong>
          <span>${data.metadata.duration}ms</span>
        </div>
        <div class="metadata-item">
          <strong>ID Análisis</strong>
          <span>${data.analysisId || 'Anónimo'}</span>
        </div>
      </div>
    </section>

    <section>
      <h2>Métricas Principales</h2>
      <div class="metrics">
        <div class="metric-card ${(() => {
          if (data.metrics.accessibilityScore >= 80) return 'success';
          if (data.metrics.accessibilityScore >= 60) return 'warning';
          return 'danger';
        })()}">
          <div class="metric-label">Score de Accesibilidad</div>
          <div class="metric-value">${data.metrics.accessibilityScore}/100</div>
        </div>
        <div class="metric-card danger">
          <div class="metric-label">Total de Errores</div>
          <div class="metric-value">${data.metrics.totalIssues}</div>
          <div class="metric-label">${data.metrics.criticalIssues} críticos</div>
        </div>
        <div class="metric-card">
          <div class="metric-label">Tests Ejecutados</div>
          <div class="metric-value">${data.metrics.totalTests}</div>
          <div class="metric-label">${data.metrics.successRate.toFixed(1)}% exitosos</div>
        </div>
      </div>
    </section>

    <section>
      <h2>Errores por Prioridad</h2>
      <div class="metrics">
        <div class="metric-card danger">
          <div class="metric-label">Must Fix</div>
          <div class="metric-value">${data.groupedByPriority.mustFix.length}</div>
          <div class="metric-label">Critical + Serious</div>
        </div>
        <div class="metric-card warning">
          <div class="metric-label">Should Fix</div>
          <div class="metric-value">${data.groupedByPriority.shouldFix.length}</div>
          <div class="metric-label">Moderate</div>
        </div>
        <div class="metric-card success">
          <div class="metric-label">Could Fix</div>
          <div class="metric-value">${data.groupedByPriority.couldFix.length}</div>
          <div class="metric-label">Minor</div>
        </div>
      </div>
    </section>

    <section>
      <h2>Top 10 Errores Más Frecuentes</h2>
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Regla</th>
            <th>Impacto</th>
            <th>Ocurrencias</th>
            <th>Porcentaje</th>
          </tr>
        </thead>
        <tbody>
          ${data.topIssues
            .slice(0, 10)
            .map(
              (issue, index) => `
            <tr>
              <td>${index + 1}</td>
              <td><strong>${issue.ruleId}</strong><br><small>${issue.description}</small></td>
              <td><span class="badge badge-${issue.impact}">${issue.impact}</span></td>
              <td>${issue.count}</td>
              <td>${issue.percentage.toFixed(1)}%</td>
            </tr>
          `,
            )
            .join('')}
        </tbody>
      </table>
    </section>

    <section>
      <h2>Resumen por Categoría</h2>
      <table>
        <thead>
          <tr>
            <th>Categoría</th>
            <th>Cantidad</th>
            <th>Descripción</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Violations</strong></td>
            <td>${data.errorsByType.violations.length}</td>
            <td>Errores que deben corregirse</td>
          </tr>
          <tr>
            <td><strong>Incomplete</strong></td>
            <td>${data.errorsByType.incomplete.length}</td>
            <td>Necesitan revisión manual</td>
          </tr>
          <tr>
            <td><strong>Passes</strong></td>
            <td>${data.errorsByType.passes.length}</td>
            <td>Tests exitosos</td>
          </tr>
          <tr>
            <td><strong>Inapplicable</strong></td>
            <td>${data.errorsByType.inapplicable.length}</td>
            <td>No aplicables</td>
          </tr>
        </tbody>
      </table>
    </section>

    <footer>
      <p><strong>Reporte generado por Accessibility Analysis Tool</strong></p>
      <p>© 2025 - Este reporte es solo informativo y debe ser verificado por un especialista en accesibilidad web</p>
    </footer>
  </div>
</body>
</html>
  `;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
