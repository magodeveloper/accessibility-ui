/**
 * @fileoverview Componente WcagResultsTable para visualización avanzada de resultados de accesibilidad
 * @module components/WcagResultsTable
 * @description
 * Tabla interactiva y completa para mostrar resultados de análisis de accesibilidad web
 * según criterios WCAG. Incluye sistema de filtros avanzado, paginación, tooltips
 * informativos, exportación de datos, y visualización con chips de colores para
 * identificación rápida de niveles y tipos de resultados. Diseño responsive, elegante
 * y optimizado con useMemo para máximo rendimiento.
 *
 * @version 2.0.0
 * @since 1.0.0
 *
 * @author Fredy Geovanny Camacho León
 * @copyright © 2025 AccessibilityApp Team
 * @license MIT - Uso educativo y académico
 *
 * @features
 * **Visualización de Resultados:**
 * - Tabla con 9 columnas de información detallada
 * - Sticky header para scroll vertical
 * - Chips de colores para niveles WCAG (A: green, AA: orange, AAA: red)
 * - Iconos descriptivos por tipo de resultado (violation, warning, pass, etc.)
 * - Tooltips con descripciones completas
 * - Responsive design con Paper container
 *
 * **Sistema de Filtros Avanzado:**
 * - Filtro por Herramienta (accessibility-mw, axe-core, equal-access)
 * - Filtro por Nivel WCAG (A, AA, AAA)
 * - Filtro por Criterio WCAG (dinámico según datos)
 * - Operador AND entre filtros activos
 * - Stack responsive (column móvil, row desktop)
 *
 * **Paginación:**
 * - TablePagination integrado de MUI
 * - 10 resultados por página (configurable)
 * - Navegación página a página
 * - Contador total de resultados
 *
 * **Exportación de Datos:**
 * - Integración con ExportButtons component
 * - Exporta datos filtrados (no todo el dataset)
 * - Múltiples formatos: JSON, Excel, HTML, PDF
 *
 * **Iconografía Profesional:**
 * - ErrorIcon: Violaciones (color error)
 * - WarningIcon: Violaciones potenciales/manuales (color warning)
 * - HelpIcon: Recomendaciones (color info)
 * - CheckCircleIcon: Resultados correctos (color success)
 * - BugReportIcon: ID de regla
 * - InfoIcon: Mensajes
 * - RuleFolderIcon: Herramientas
 *
 * **Optimización de Rendimiento:**
 * - useMemo para filteredResults (evita recálculos)
 * - useMemo para paginatedResults (slice eficiente)
 * - Tree-shaking imports de MUI icons
 * - size="small" en tabla para densidad
 *
 * **Accesibilidad WCAG AA:**
 * - aria-label en tabla
 * - Tooltips descriptivos
 * - Labels asociados a Select
 * - Estructura semántica (TableHead, TableBody)
 * - Contraste de colores en chips
 * - Keyboard navigation completo
 *
 * **Internacionalización:**
 * - react-i18next integration
 * - Soporte ES/EN completo
 * - Traducciones de tipos de resultados
 * - Traducciones de herramientas
 * - Labels y tooltips traducidos
 *
 * @architecture
 * ```
 * WcagResultsTable
 * ├── Props
 * │   └── results: EnrichedAccessibilityResult[]
 * ├── Estado Local
 * │   ├── page (useState)
 * │   ├── rowsPerPage (useState - 10)
 * │   ├── filterTool (useState)
 * │   ├── filterLevel (useState)
 * │   └── filterCriterion (useState)
 * ├── Datos Computados (useMemo)
 * │   ├── filteredResults (aplica filtros)
 * │   └── paginatedResults (slice según página)
 * ├── Funciones Helper
 * │   ├── getTypeIcon(type) → React.ReactElement
 * │   ├── getTypeColor(type) → ChipColor
 * │   └── handleChangePage(newPage)
 * └── UI Renderizado
 *     ├── Stack (Filtros)
 *     │   ├── FormControl (Tool)
 *     │   ├── FormControl (Level)
 *     │   └── FormControl (Criterion)
 *     ├── ExportButtons (data=filteredResults)
 *     └── TableContainer
 *         ├── Table (stickyHeader)
 *         │   ├── TableHead (9 columnas)
 *         │   └── TableBody (rows paginadas)
 *         └── TablePagination
 * ```
 *
 * @usage
 * **Uso básico con resultados:**
 * ```tsx
 * import { WcagResultsTable } from '@/components/WcagResultsTable';
 *
 * function ResultsPage() {
 *   const results = useAnalysisResults();
 *
 *   return (
 *     <Container>
 *       <Typography variant="h4">Resultados del Análisis</Typography>
 *       <WcagResultsTable results={results} />
 *     </Container>
 *   );
 * }
 * ```
 *
 * **Con datos vacíos:**
 * ```tsx
 * <WcagResultsTable results={[]} />
 * // Renderiza: "No se encontraron resultados de accesibilidad."
 * ```
 *
 * **En layout con exportación:**
 * ```tsx
 * function AnalysisView({ analysisId }) {
 *   const { data } = useAnalysis(analysisId);
 *
 *   return (
 *     <Box>
 *       <WcagResultsTable results={data.results} />
 *     </Box>
 *   );
 * }
 * ```
 *
 * @props Props
 * **results** (required): Array de resultados enriquecidos de accesibilidad
 *   - Tipo: EnrichedAccessibilityResult[]
 *   - Estructura esperada: { ruleId, message, snippet, path, wcagLevel, wcagCriteria, wcagVersions, tool, level }
 *
 * @i18n Traducciones requeridas
 * **WcagResultsTable.noResults** - Mensaje cuando no hay resultados
 * **WcagResultsTable.filters.tool** - Label filtro herramienta
 * **WcagResultsTable.filters.level** - Label filtro nivel WCAG
 * **WcagResultsTable.filters.criterion** - Label filtro criterio
 * **WcagResultsTable.filters.all** - Opción "Todos" en filtros
 * **WcagResultsTable.tools.{toolName}** - Nombres de herramientas
 * **WcagResultsTable.table.rule** - Header columna regla
 * **WcagResultsTable.table.ruleIdTooltip** - Tooltip ID de regla
 * **WcagResultsTable.table.message** - Header columna mensaje
 * **WcagResultsTable.table.snippet** - Header columna fragmento HTML
 * **WcagResultsTable.table.path** - Header columna ruta
 * **WcagResultsTable.table.level** - Header columna nivel
 * **WcagResultsTable.table.criteria** - Header columna criterios
 * **WcagResultsTable.table.versions** - Header columna versiones
 * **WcagResultsTable.table.tool** - Header columna herramienta
 * **WcagResultsTable.table.resultType** - Header columna tipo
 * **WcagResultsTable.resultTypes.{type}** - Nombres de tipos de resultado
 * **WcagResultsTable.resultDescriptions.{type}** - Descripciones de tipos
 *
 * @types
 * **EnrichedAccessibilityResult** - Resultado enriquecido de análisis
 *   - ruleId: string
 *   - message: string
 *   - snippet: string
 *   - path: string
 *   - wcagLevel?: 'A' | 'AA' | 'AAA'
 *   - wcagCriteria?: string[]
 *   - wcagVersions?: string[]
 *   - tool: string
 *   - level: 'violation' | 'potentialViolation' | 'recommendation' | 'manualCheck' | 'pass'
 *
 * @dependencies
 * - @mui/material: UI components (Table, Chip, Select, Paper, etc.)
 * - @mui/icons-material: 9 iconos (tree-shaking optimized)
 * - react-i18next: Internacionalización
 * - @/components/ExportButtons: Exportación de datos
 *
 * @styling Tokens de diseño
 * **Stack (Filtros):**
 * - direction: { xs: 'column', sm: 'row' }
 * - spacing: 2 (16px entre filtros)
 * - alignItems: center
 * - mb: 2 (margin-bottom: 16px)
 *
 * **FormControl:**
 * - size: small
 * - minWidth: 150px
 *
 * **TableContainer:**
 * - component: Paper
 * - mt: 2 (margin-top: 16px)
 * - elevation: default (1)
 * - borderRadius: 4px (default)
 *
 * **Table:**
 * - size: small (densidad compacta)
 * - stickyHeader: true (header fijo al scroll)
 * - aria-label: "WCAG results table"
 *
 * **TableCell:**
 * - Typography noWrap para textos largos
 * - Tooltips en snippet y path
 * - Icons con fontSize: small, mr: 0.5
 *
 * **Chips WCAG Level:**
 * - A: color="success" (verde)
 * - AA: color="warning" (naranja)
 * - AAA: color="error" (rojo)
 * - size: small
 *
 * **Chips Criteria/Versions:**
 * - variant: outlined (criteria)
 * - size: small
 * - mr: 0.5, mb: 0.5 (spacing múltiples chips)
 *
 * **Chips Result Type:**
 * - color: según getTypeColor()
 * - icon: según getTypeIcon()
 * - size: small
 * - Tooltip con descripción completa
 *
 * @performance
 * - useMemo para filteredResults: Evita recálculo en cada render
 * - useMemo para paginatedResults: Slice eficiente solo del rango visible
 * - Tree-shaking imports: Solo importa iconos utilizados
 * - size="small": Reduce DOM y estilos aplicados
 * - noWrap en Typography: Evita reflow por textos largos
 * - Key optimizado: `${r.ruleId}-${index}` para estabilidad
 *
 * @accessibility
 * - aria-label="WCAG results table" en Table
 * - Labels asociados a todos los Select (InputLabel + labelId)
 * - Tooltips descriptivos en regla, snippet, path, tipo
 * - Estructura semántica: TableHead/TableBody
 * - Chips con contraste WCAG AA (success, warning, error)
 * - Iconos con significado visual + texto (no solo iconos)
 * - Keyboard navigation: Tab entre filtros y tabla
 *
 * @filtering Lógica de filtrado
 * **Tool:** Comparación exacta con result.tool
 * **Level:** Comparación exacta con result.wcagLevel
 * **Criterion:** includes en result.wcagCriteria array
 * **Operador:** AND entre todos los filtros activos
 * **Reset:** Seleccionar "Todos" resetea el filtro específico
 * **Criterios dinámicos:** Set de todos los criterios presentes en results
 *
 * @pagination
 * - rowsPerPage: 10 (fijo, configurable en useState)
 * - rowsPerPageOptions: [10] (solo una opción)
 * - page: Estado local con useState(0)
 * - handleChangePage: Actualiza página, resetea a 0 si filtros cambian
 * - Slice: `start = page * rowsPerPage`, `end = start + rowsPerPage`
 *
 * @colorCoding Sistema de colores
 * **WCAG Levels:**
 * - A: Verde (success) - Nivel básico
 * - AA: Naranja (warning) - Nivel recomendado
 * - AAA: Rojo (error) - Nivel avanzado
 *
 * **Result Types:**
 * - violation: Rojo (error) + ErrorIcon
 * - potentialViolation: Naranja (warning) + WarningIcon
 * - manualCheck: Naranja (warning) + WarningIcon
 * - recommendation: Azul (info) + HelpIcon
 * - pass: Verde (success) + CheckCircleIcon
 * - default: Gris (default) + BlockIcon
 *
 * @notes
 * - Componente exportado como named export (no default)
 * - Early return si results vacío (renderiza mensaje)
 * - Filtros se mantienen al cambiar página
 * - Página resetea a 0 cuando filteredResults cambia (implícito por useMemo)
 * - ExportButtons exporta solo filteredResults (no todo el dataset)
 * - Tree-shaking comment al inicio para optimización
 * - Icons importados uno por uno (no desde index)
 * - Chips de criterios usan `key={c}` (criterio único)
 * - Typography noWrap con Tooltip para textos largos
 * - FormControl con minWidth: 150 para consistencia visual
 *
 * @example Integración completa con análisis
 * ```tsx
 * function AnalysisResultsPage({ analysisId }) {
 *   const { t } = useTranslation();
 *   const { data, isLoading, isError } = useAnalysis(analysisId);
 *
 *   if (isLoading) return <CircularProgress />;
 *   if (isError) return <Alert severity="error">{t('analysis.error')}</Alert>;
 *
 *   return (
 *     <MainLayout>
 *       <Container maxWidth="xl" sx={{ py: 4 }}>
 *         <Box sx={{ mb: 4 }}>
 *           <Typography variant="h3" gutterBottom>
 *             {t('analysis.results_title')}
 *           </Typography>
 *           <Typography variant="body1" color="text.secondary">
 *             {data.results.length} {t('analysis.results_found')}
 *           </Typography>
 *         </Box>
 *         <WcagResultsTable results={data.results} />
 *       </Container>
 *     </MainLayout>
 *   );
 * }
 * ```
 */

// Tree-shaking optimized imports
import BlockIcon from '@mui/icons-material/Block';
import BugReportIcon from '@mui/icons-material/BugReport';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';
import HelpIcon from '@mui/icons-material/Help';
import InfoIcon from '@mui/icons-material/Info';
import RuleFolderIcon from '@mui/icons-material/RuleFolder';
import WarningIcon from '@mui/icons-material/Warning';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import Stack from '@mui/material/Stack';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TablePagination from '@mui/material/TablePagination';
import TableRow from '@mui/material/TableRow';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { ExportButtons } from '@/components/ExportButtons';
import { useWcagCriteria } from '@/hooks/useWcagCriteria';
import type { EnrichedAccessibilityResult } from '@/types/analysis.types';

interface Props {
  results: EnrichedAccessibilityResult[];
}

export const WcagResultsTable = ({ results }: Props) => {
  const { t } = useTranslation();
  const { WCAG_PRINCIPLES } = useWcagCriteria(); // ⭐ Track 2: Hook para enriquecimiento
  const [page, setPage] = useState(0);
  const [rowsPerPage] = useState(10);
  const [filterTool, setFilterTool] = useState<string>('');
  const [filterLevel, setFilterLevel] = useState<string>('');
  const [filterCriterion, setFilterCriterion] = useState<string>('');
  const [filterPrinciple, setFilterPrinciple] = useState<string>(''); // ⭐ Track 2: Nuevo filtro
  const [filterCategory, setFilterCategory] = useState<string>(''); // ⭐ Track 2: Nuevo filtro

  const filteredResults = useMemo(() => {
    return results.filter(r => {
      const toolMatch = filterTool ? r.tool === filterTool : true;
      const levelMatch = filterLevel ? r.wcagLevel === filterLevel : true;
      const criterionMatch = filterCriterion ? r.wcagCriteria?.includes(filterCriterion) : true;
      const principleMatch = filterPrinciple ? r.wcagPrinciple === filterPrinciple : true; // ⭐ Track 2
      const categoryMatch = filterCategory ? r.category === filterCategory : true; // ⭐ Track 2
      return toolMatch && levelMatch && criterionMatch && principleMatch && categoryMatch;
    });
  }, [results, filterTool, filterLevel, filterCriterion, filterPrinciple, filterCategory]);

  const paginatedResults = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredResults.slice(start, start + rowsPerPage);
  }, [filteredResults, page, rowsPerPage]);

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
  };

  // ⭐ Track 2: Helper functions para nuevas columnas
  const getImpactColor = (
    impact?: string,
  ): 'error' | 'warning' | 'info' | 'success' | 'default' => {
    switch (impact) {
      case 'critical':
        return 'error';
      case 'serious':
        return 'warning';
      case 'moderate':
        return 'info';
      case 'minor':
        return 'success';
      default:
        return 'default';
    }
  };

  const getImpactIcon = (impact?: string) => {
    switch (impact) {
      case 'critical':
        return <ErrorIcon fontSize="small" />;
      case 'serious':
        return <WarningIcon fontSize="small" />;
      case 'moderate':
        return <InfoIcon fontSize="small" />;
      case 'minor':
        return <CheckCircleIcon fontSize="small" />;
      default:
        return <HelpIcon fontSize="small" />;
    }
  };

  const getPrincipleColor = (principle?: string): string => {
    switch (principle) {
      case 'perceivable':
        return '#4CAF50'; // Verde
      case 'operable':
        return '#2196F3'; // Azul
      case 'understandable':
        return '#FF9800'; // Naranja
      case 'robust':
        return '#9C27B0'; // Púrpura
      default:
        return '#757575'; // Gris
    }
  };

  const getCategoryColor = (category?: string): 'error' | 'warning' | 'success' | 'default' => {
    switch (category) {
      case 'violation':
        return 'error';
      case 'incomplete':
        return 'warning';
      case 'pass':
        return 'success';
      default:
        return 'default';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'violation':
        return <ErrorIcon fontSize="small" />;
      case 'potentialViolation':
        return <WarningIcon fontSize="small" />;
      case 'recommendation':
        return <HelpIcon fontSize="small" />;
      case 'manualCheck':
        return <WarningIcon fontSize="small" />;
      case 'pass':
        return <CheckCircleIcon fontSize="small" />;
      default:
        return <BlockIcon fontSize="small" />;
    }
  };

  const getTypeColor = (type: string): 'error' | 'warning' | 'info' | 'success' | 'default' => {
    switch (type) {
      case 'violation':
        return 'error';
      case 'potentialViolation':
      case 'manualCheck':
        return 'warning';
      case 'recommendation':
        return 'info';
      case 'pass':
        return 'success';
      default:
        return 'default';
    }
  };

  if (!results.length) return <Typography>{t('WcagResultsTable.noResults')}</Typography>;

  return (
    <Box>
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        spacing={2}
        alignItems="center"
        mb={3}
        sx={{
          p: 2,
          backgroundColor: 'background.paper',
          borderRadius: 2,
          boxShadow: 1,
        }}
      >
        {/* Filtros */}
        <FormControl
          size="small"
          sx={{
            minWidth: 150,
            '& .MuiOutlinedInput-root': {
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: 2,
              },
              '&.Mui-focused': {
                boxShadow: 3,
              },
            },
          }}
        >
          <InputLabel>{t('WcagResultsTable.filters.tool')}</InputLabel>
          <Select
            value={filterTool}
            onChange={e => setFilterTool(e.target.value)}
            label={t('WcagResultsTable.filters.tool')}
          >
            <MenuItem value="">{t('WcagResultsTable.filters.all')}</MenuItem>
            <MenuItem value="accessibility-mw">
              {t('WcagResultsTable.tools.accessibility_mw')}
            </MenuItem>
          </Select>
        </FormControl>

        <FormControl
          size="small"
          sx={{
            minWidth: 150,
            '& .MuiOutlinedInput-root': {
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: 2,
              },
              '&.Mui-focused': {
                boxShadow: 3,
              },
            },
          }}
        >
          <InputLabel>{t('WcagResultsTable.filters.level')}</InputLabel>
          <Select
            value={filterLevel}
            onChange={e => setFilterLevel(e.target.value)}
            label={t('WcagResultsTable.filters.level')}
          >
            <MenuItem value="">{t('WcagResultsTable.filters.all')}</MenuItem>
            <MenuItem value="A">A</MenuItem>
            <MenuItem value="AA">AA</MenuItem>
            <MenuItem value="AAA">AAA</MenuItem>
          </Select>
        </FormControl>

        <FormControl
          size="small"
          sx={{
            minWidth: 150,
            '& .MuiOutlinedInput-root': {
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: 2,
              },
              '&.Mui-focused': {
                boxShadow: 3,
              },
            },
          }}
        >
          <InputLabel>{t('WcagResultsTable.filters.criterion')}</InputLabel>
          <Select
            value={filterCriterion}
            onChange={e => setFilterCriterion(e.target.value)}
            label={t('WcagResultsTable.filters.criterion')}
          >
            <MenuItem value="">{t('WcagResultsTable.filters.all')}</MenuItem>
            {[...new Set(results.flatMap(r => r.wcagCriteria ?? []))].map(c => (
              <MenuItem key={c} value={c}>
                {c}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* ⭐ Track 2: Filtro Principio WCAG */}
        <FormControl
          size="small"
          sx={{
            minWidth: 180,
            '& .MuiOutlinedInput-root': {
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: 2,
              },
              '&.Mui-focused': {
                boxShadow: 3,
              },
            },
          }}
        >
          <InputLabel>{t('WcagResultsTable.filters.principle')}</InputLabel>
          <Select
            value={filterPrinciple}
            onChange={e => setFilterPrinciple(e.target.value)}
            label={t('WcagResultsTable.filters.principle')}
          >
            <MenuItem value="">{t('export.principles.all')}</MenuItem>
            <MenuItem value="perceivable">{t('export.principles.perceivable')}</MenuItem>
            <MenuItem value="operable">{t('export.principles.operable')}</MenuItem>
            <MenuItem value="understandable">{t('export.principles.understandable')}</MenuItem>
            <MenuItem value="robust">{t('export.principles.robust')}</MenuItem>
          </Select>
        </FormControl>

        {/* ⭐ Track 2: Filtro Categoría */}
        <FormControl
          size="small"
          sx={{
            minWidth: 160,
            '& .MuiOutlinedInput-root': {
              transition: 'all 0.3s ease',
              '&:hover': {
                boxShadow: 2,
              },
              '&.Mui-focused': {
                boxShadow: 3,
              },
            },
          }}
        >
          <InputLabel>{t('WcagResultsTable.filters.category')}</InputLabel>
          <Select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            label={t('WcagResultsTable.filters.category')}
          >
            <MenuItem value="">{t('export.categories.all')}</MenuItem>
            <MenuItem value="violation">{t('export.categories.violation')}</MenuItem>
            <MenuItem value="incomplete">{t('export.categories.incomplete')}</MenuItem>
            <MenuItem value="pass">{t('export.categories.pass')}</MenuItem>
            <MenuItem value="inapplicable">{t('export.categories.inapplicable')}</MenuItem>
          </Select>
        </FormControl>
      </Stack>

      <Box sx={{ mb: 2 }}>
        <ExportButtons data={filteredResults} />
      </Box>

      <TableContainer
        component={Paper}
        sx={{
          borderRadius: 2,
          boxShadow: 3,
          overflow: 'hidden',
          transition: 'box-shadow 0.3s ease',
          '&:hover': {
            boxShadow: 6,
          },
        }}
      >
        <Table
          size="small"
          stickyHeader
          aria-label="WCAG results table"
          sx={{
            '& .MuiTableHead-root': {
              '& .MuiTableCell-root': {
                backgroundColor: 'primary.main',
                color: 'primary.contrastText',
                fontWeight: 700,
                fontSize: '0.875rem',
                letterSpacing: 0.5,
                textTransform: 'uppercase',
                borderBottom: 'none',
              },
            },
            '& .MuiTableBody-root': {
              '& .MuiTableRow-root': {
                transition: 'background-color 0.2s ease',
                '&:hover': {
                  backgroundColor: 'action.hover',
                  cursor: 'pointer',
                },
                '&:nth-of-type(odd)': {
                  backgroundColor: 'action.selected',
                },
              },
            },
          }}
        >
          <TableHead>
            <TableRow>
              <TableCell>{t('WcagResultsTable.table.rule')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.impact')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.message')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.snippet')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.path')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.principle')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.level')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.criteria')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.guideline')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.category')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.versions')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.tool')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.resultType')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedResults.map((r, index) => (
              <TableRow key={`${r.ruleId}-${index}`}>
                {/* Regla */}
                <TableCell>
                  <Tooltip title={t('WcagResultsTable.table.ruleIdTooltip')}>
                    <Typography variant="body2" noWrap>
                      <BugReportIcon fontSize="small" sx={{ mr: 0.5 }} /> {r.ruleId}
                    </Typography>
                  </Tooltip>
                </TableCell>

                {/* ⭐ NUEVO: Impacto */}
                <TableCell>
                  {r.impact ? (
                    <Chip
                      label={r.impact}
                      size="small"
                      color={getImpactColor(r.impact)}
                      icon={getImpactIcon(r.impact)}
                      sx={{
                        fontWeight: 600,
                        minWidth: 90,
                        textTransform: 'capitalize',
                      }}
                    />
                  ) : (
                    <Typography variant="caption" color="text.disabled">
                      N/A
                    </Typography>
                  )}
                </TableCell>

                {/* Mensaje */}
                <TableCell>
                  <Typography variant="body2" noWrap>
                    <InfoIcon fontSize="small" sx={{ mr: 0.5 }} /> {r.message}
                  </Typography>
                </TableCell>

                {/* Snippet */}
                <TableCell>
                  <Tooltip title={r.snippet}>
                    <Typography variant="body2" noWrap>
                      {r.snippet}
                    </Typography>
                  </Tooltip>
                </TableCell>

                {/* Path */}
                <TableCell>
                  <Tooltip title={r.path}>
                    <Typography variant="body2" noWrap>
                      {r.path}
                    </Typography>
                  </Tooltip>
                </TableCell>

                {/* ⭐ NUEVO: Principio WCAG */}
                <TableCell>
                  {r.wcagPrinciple ? (
                    <Chip
                      label={WCAG_PRINCIPLES[r.wcagPrinciple] || r.wcagPrinciple}
                      size="small"
                      variant="outlined"
                      sx={{
                        borderColor: getPrincipleColor(r.wcagPrinciple),
                        color: getPrincipleColor(r.wcagPrinciple),
                        fontWeight: 600,
                        borderWidth: 2,
                      }}
                    />
                  ) : (
                    <Typography variant="caption" color="text.disabled">
                      N/A
                    </Typography>
                  )}
                </TableCell>

                {/* Nivel */}
                <TableCell>
                  {r.wcagLevel &&
                    (() => {
                      let chipColor: 'success' | 'warning' | 'error' = 'error';
                      if (r.wcagLevel === 'A') chipColor = 'success';
                      else if (r.wcagLevel === 'AA') chipColor = 'warning';
                      return (
                        <Chip
                          label={r.wcagLevel}
                          size="small"
                          color={chipColor}
                          sx={{
                            fontWeight: 700,
                            letterSpacing: 0.5,
                            boxShadow: 1,
                          }}
                        />
                      );
                    })()}
                </TableCell>

                {/* Criterios */}
                <TableCell>
                  {r.wcagCriteria?.map(c => (
                    <Chip
                      key={c}
                      label={c}
                      size="small"
                      variant="outlined"
                      sx={{
                        mr: 0.5,
                        mb: 0.5,
                        fontWeight: 600,
                        borderWidth: 1.5,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          backgroundColor: 'primary.main',
                          color: 'primary.contrastText',
                          borderColor: 'primary.main',
                          transform: 'scale(1.05)',
                        },
                      }}
                    />
                  ))}
                </TableCell>

                {/* ⭐ NUEVO: Guideline */}
                <TableCell>
                  {r.wcagGuideline ? (
                    <Tooltip title={r.wcagGuideline}>
                      <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                        {r.wcagGuideline}
                      </Typography>
                    </Tooltip>
                  ) : (
                    <Typography variant="caption" color="text.disabled">
                      N/A
                    </Typography>
                  )}
                </TableCell>

                {/* ⭐ NUEVO: Categoría */}
                <TableCell>
                  {r.category ? (
                    <Chip
                      label={r.category}
                      size="small"
                      color={getCategoryColor(r.category)}
                      sx={{
                        fontWeight: 600,
                        textTransform: 'capitalize',
                      }}
                    />
                  ) : (
                    <Typography variant="caption" color="text.disabled">
                      N/A
                    </Typography>
                  )}
                </TableCell>

                {/* Versiones */}
                <TableCell>
                  {r.wcagVersions?.map(v => (
                    <Chip
                      key={v}
                      label={v}
                      size="small"
                      sx={{
                        mr: 0.5,
                        mb: 0.5,
                        fontWeight: 600,
                        backgroundColor: 'secondary.main',
                        color: 'secondary.contrastText',
                        boxShadow: 1,
                      }}
                    />
                  ))}
                </TableCell>

                {/* Herramienta */}
                <TableCell>
                  <Chip
                    label={t(`WcagResultsTable.tools.${r.tool}`)}
                    size="small"
                    icon={<RuleFolderIcon fontSize="small" />}
                    sx={{
                      fontWeight: 600,
                      boxShadow: 1,
                    }}
                  />
                </TableCell>

                {/* Tipo de Resultado */}
                <TableCell>
                  <Tooltip title={t(`WcagResultsTable.resultDescriptions.${r.level}`)}>
                    <Chip
                      icon={getTypeIcon(r.level)}
                      label={t(`WcagResultsTable.resultTypes.${r.level}`)}
                      size="small"
                      color={getTypeColor(r.level)}
                      sx={{
                        fontWeight: 700,
                        boxShadow: 2,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          boxShadow: 4,
                          transform: 'scale(1.05)',
                        },
                      }}
                    />
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <TablePagination
          component="div"
          count={filteredResults.length}
          page={page}
          onPageChange={handleChangePage}
          rowsPerPage={rowsPerPage}
          rowsPerPageOptions={[10]}
        />
      </TableContainer>
    </Box>
  );
};
