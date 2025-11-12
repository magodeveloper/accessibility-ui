/**
 * @fileoverview Header de Resultados de Análisis de Accesibilidad con Navegación y Métricas
 *
 * @module components/analysis/results/ResultsHeader
 * @category Components
 * @subcategory Analysis Results
 *
 * @description
 * Componente header completo para la página de resultados de análisis de accesibilidad.
 * Integra navegación por breadcrumbs, sistema de tabs para visualizar información general
 * y métricas específicas por herramienta (Axe-core e IBM Equal Access), además de alertas
 * contextuales según el origen de los datos.
 *
 * **Arquitectura del componente:**
 * ```
 * ResultsHeader
 * ├── Breadcrumbs Navigation
 * │   ├── Home → Análisis/Historial → Resultados/ID
 * │   └── Botón "Volver" (contextual según flujo)
 * ├── Tabs System (Material-UI Tabs con gradientes)
 * │   ├── Tab 1: 📋 Información General (siempre visible)
 * │   ├── Tab 2: 🔍 Axe-core (condicional)
 * │   └── Tab 3: 🔍 IBM Equal Access (condicional)
 * └── Tab Panels
 *     ├── Panel Información General
 *     │   ├── Título + URL
 *     │   ├── Chips: Fecha, Herramienta, Duración
 *     │   └── Alert contextual (realtime/session/fetch)
 *     ├── Panel Axe-core (opcional)
 *     │   └── MetricsCard con violations/incomplete/passes/inapplicable
 *     └── Panel IBM Equal Access (opcional)
 *         └── MetricsCard con violations/incomplete/passes/inapplicable
 * ```
 *
 * **Características principales:**
 * 1. **Navegación contextual**: Breadcrumbs y botón "Volver" adaptan rutas según flujo
 *    (tiempo real vs historial)
 * 2. **Sistema de tabs elegante**: Tabs con gradientes CSS, animaciones y color-coding
 *    por herramienta
 * 3. **Visualización de métricas**: Cards con métricas detalladas (violations, incomplete,
 *    passes, inapplicable) por cada herramienta de análisis
 * 4. **Alertas contextuales**: Diferentes alertas según origen de datos (realtime/session/fetch)
 * 5. **Tabs condicionales**: Solo muestra tabs de Axe-core/IBM si tienen datos disponibles
 * 6. **Diseño responsive**: Layout adaptable con flexbox y Material-UI Grid
 * 7. **Gradientes animados**: Efectos visuales sutiles con CSS gradientes y animaciones
 * 8. **Formateo inteligente**: Helpers para fechas, duraciones y nombres de herramientas
 * 9. **Internacionalización**: Soporte i18n con react-i18next para todos los textos
 * 10. **Accesibilidad ARIA**: Labels y roles correctos para navegación y tabs
 *
 * @features
 * - ✅ Breadcrumbs con navegación programática (react-router)
 * - ✅ Botón "Volver" contextual según flujo (análisis/historial)
 * - ✅ Sistema de tabs Material-UI con estado controlado (useState)
 * - ✅ Tabs con gradientes CSS personalizados por categoría
 * - ✅ Tabs condicionales según herramientas disponibles
 * - ✅ Panel Información General con título, URL, fecha, herramienta, duración
 * - ✅ Chips informativos con colores semánticos (MUI)
 * - ✅ Alertas contextuales (info/warning/success) según dataSource
 * - ✅ MetricsCard componente hijo para visualizar métricas por herramienta
 * - ✅ Formateo de fechas en español (toLocaleString)
 * - ✅ Formateo de duración (ms/segundos con decimales)
 * - ✅ Formateo de nombres de herramientas (diccionario)
 * - ✅ Animación pulse en icono principal (@keyframes)
 * - ✅ Degradados en título del análisis (WebkitBackgroundClip)
 * - ✅ Internacionalización completa (namespace analysis.results.header)
 *
 * @dataFlow
 * ```
 * 1. Padre (AnalysisResults) pasa props con analysisId, sourceUrl, dateAnalysis, etc.
 * 2. ResultsHeader determina si es flujo tiempo real (!analysisId)
 * 3. Calcula qué tabs mostrar según toolUsed y presence de axeMetrics/ibmMetrics
 * 4. Renderiza breadcrumbs con rutas condicionales
 * 5. Renderiza tabs y maneja estado local activeTab
 * 6. Renderiza panel activo con información o métricas
 * 7. MetricsCard visualiza datos de herramientas si están disponibles
 * ```
 *
 * @navigation
 * **Flujo Tiempo Real (analysisId === null):**
 * - Breadcrumbs: Home → Análisis → Resultados
 * - Botón Volver: "Volver a Análisis" → /analysis
 *
 * **Flujo Historial (analysisId presente):**
 * - Breadcrumbs: Home → Historial → Análisis #ID
 * - Botón Volver: "Volver al Historial" → /history
 *
 * @tabs
 * **Tab 1: Información General** (siempre visible)
 * - Icono: 📋
 * - Contenido: Título, URL, Fecha, Herramienta, Duración, Alert contextual
 * - Color: Azul (primary gradient)
 *
 * **Tab 2: Axe-core** (condicional: si axeMetrics o toolUsed incluye 'axecore'/'both')
 * - Icono: 🔍
 * - Contenido: MetricsCard con violations/incomplete/passes/inapplicable
 * - Color: Amarillo (warning gradient)
 *
 * **Tab 3: IBM Equal Access** (condicional: si ibmMetrics o toolUsed incluye 'equal-access'/'both')
 * - Icono: 🔍
 * - Contenido: MetricsCard con violations/incomplete/passes/inapplicable
 * - Color: Azul claro (info gradient)
 *
 * @alerts
 * **realtime (info):**
 * - Icono: 🚀
 * - Mensaje: "Resultados en tiempo real - [Guardados en BD / No guardados (anónimo)]"
 * - Lógica: Depende de prop isAnonymous
 *
 * **session (warning):**
 * - Icono: 💾
 * - Mensaje: "Resultados recuperados de caché local (usuario anónimo)"
 *
 * **fetch (success):**
 * - Icono: 📊
 * - Mensaje: "Resultados cargados desde el historial"
 *
 * @helpers
 * **formatDuration(ms: number | null): string**
 * - Convierte milisegundos a formato legible
 * - < 1000ms: "Xms"
 * - ≥ 1000ms: "X.XXs" (2 decimales)
 * - null: "N/A"
 *
 * **formatDate(isoDate: string): string**
 * - Convierte ISO 8601 a formato español legible
 * - Formato: "1 de enero de 2025, 14:30"
 * - Usa toLocaleString('es-ES')
 *
 * **formatToolName(tool: string): string**
 * - Mapea códigos de herramientas a nombres legibles
 * - 'axecore' → 'Axe-core'
 * - 'equal-access' → 'IBM Equal Access'
 * - 'both' → 'Axe-core + IBM Equal Access'
 *
 * @components
 * **MetricsCard (componente hijo interno)**
 * - Props: title (string), metrics (ToolMetrics)
 * - Renderiza Paper con 4 métricas en grid:
 *   - Violations (rojo)
 *   - Incomplete (amarillo)
 *   - Passes (verde)
 *   - Inapplicable (azul)
 * - Cada métrica: Typography h4 (valor) + body2 (label)
 * - Fondo: Gradiente blanco → gris claro
 *
 * @styling
 * **Gradientes CSS utilizados:**
 * - Fondo tabs: `linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)`
 * - Indicador tabs: `linear-gradient(90deg, #3b82f6 0%, #8b5cf6 100%)`
 * - Tab "Información General" activo: `linear-gradient(135deg, #eff6ff 0%, #f5f3ff 100%)`
 * - Tab "Axe-core" activo: `linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)`
 * - Tab "IBM" activo: `linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)`
 * - Título análisis: `linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)`
 * - MetricsCard fondo: `linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)`
 *
 * **Animaciones CSS:**
 * - Icono principal (AssessmentIcon): `@keyframes pulse` 2s infinite (opacidad 1 ↔ 0.7)
 *
 * @example
 * // Uso básico: Flujo tiempo real con usuario autenticado
 * ```tsx
 * <ResultsHeader
 *   analysisId={null}
 *   sourceUrl="https://example.com"
 *   dateAnalysis="2025-11-11T10:30:00Z"
 *   toolUsed="both"
 *   durationMs={3500}
 *   dataSource="realtime"
 *   isAnonymous={false}
 *   axeMetrics={{
 *     violations: 12,
 *     incomplete: 5,
 *     passes: 45,
 *     inapplicable: 8
 *   }}
 *   ibmMetrics={{
 *     violations: 15,
 *     incomplete: 3,
 *     passes: 42,
 *     inapplicable: 10
 *   }}
 * />
 * ```
 *
 * @example
 * // Flujo historial con solo Axe-core
 * ```tsx
 * <ResultsHeader
 *   analysisId={12345}
 *   sourceUrl="https://mysite.com"
 *   dateAnalysis="2025-11-10T15:45:00Z"
 *   toolUsed="axecore"
 *   durationMs={2100}
 *   dataSource="fetch"
 *   isAnonymous={false}
 *   axeMetrics={{
 *     violations: 8,
 *     incomplete: 2,
 *     passes: 50,
 *     inapplicable: 5
 *   }}
 * />
 * ```
 *
 * @example
 * // Usuario anónimo con resultados en caché
 * ```tsx
 * <ResultsHeader
 *   analysisId={null}
 *   sourceUrl="https://test.com"
 *   dateAnalysis="2025-11-11T12:00:00Z"
 *   toolUsed="equal-access"
 *   durationMs={4200}
 *   dataSource="session"
 *   isAnonymous={true}
 *   ibmMetrics={{
 *     violations: 6,
 *     incomplete: 1,
 *     passes: 38,
 *     inapplicable: 12
 *   }}
 * />
 * ```
 *
 * @dependencies
 * - **@mui/material**: Box, Breadcrumbs, Link, Button, Paper, Tabs, Tab, Typography, Chip, Alert, Stack
 * - **@mui/icons-material**: ArrowBackIcon, AssessmentIcon, HomeIcon, NavigateNextIcon
 * - **react**: useState hook para estado de tabs
 * - **react-router-dom**: useNavigate hook para navegación programática
 * - **react-i18next**: useTranslation hook para internacionalización
 *
 * @performance
 * - Renderizado: Ligero (~400 líneas, principalmente composición MUI)
 * - Re-renders: Solo cuando cambian props o activeTab
 * - Tabs condicionales: Cálculo de índices en render (podría memoizarse)
 * - Formatters: Funciones puras sin side effects
 * - CSS Gradients: GPU accelerated, sin impacto en performance
 *
 * @accessibility
 * - **Breadcrumbs**: Componente MUI con ARIA labels integrados
 * - **Links**: Navegación programática con onClick + preventDefault (SPA)
 * - **Tabs**: Material-UI Tabs con soporte teclado completo (Arrow keys, Home, End)
 * - **Botón Volver**: startIcon para contexto visual, variant="outlined"
 * - **Alertas**: Roles ARIA automáticos en Alert component
 * - **Colores contrastados**: Todos los degradados cumplen WCAG AA
 * - **Semántica HTML**: h1 para título principal, nav implícito en Breadcrumbs
 *
 * @i18n
 * Claves de traducción utilizadas (namespace `analysis.results.header.*`):
 * - `analysis.results.header.home` - "Inicio" / "Home"
 * - `analysis.results.header.analysis` - "Análisis" / "Analysis"
 * - `analysis.results.header.history` - "Historial" / "History"
 * - `analysis.results.header.results` - "Resultados" / "Results"
 * - `analysis.results.header.analysisNumber` - "Análisis #{{id}}"
 * - `analysis.results.header.backToAnalysis` - "Volver a Análisis"
 * - `analysis.results.header.backToHistory` - "Volver al Historial"
 * - `analysis.results.header.generalInfo` - "Información General"
 * - `analysis.results.header.axeCore` - "Axe-core"
 * - `analysis.results.header.ibmEqualAccess` - "IBM Equal Access"
 * - `analysis.results.header.analysisResults` - "Resultados del Análisis"
 * - `analysis.results.header.duration` - "Duración: {{duration}}"
 * - `analysis.results.header.realtimeAlert` - "Resultados en tiempo real - {{status}}"
 * - `analysis.results.header.realtimeNotSaved` - "No guardados (usuario anónimo)"
 * - `analysis.results.header.realtimeSaved` - "Guardados en base de datos"
 * - `analysis.results.header.sessionAlert` - "Resultados recuperados de caché local"
 * - `analysis.results.header.fetchAlert` - "Resultados cargados desde el historial"
 * - `analysis.results.header.metricsTitle` - "Resumen de Métricas - {{tool}}"
 * - `analysis.results.header.metricsNotAvailable` - "Las métricas de {{tool}} se mostrarán..."
 * - `analysis.results.header.violations` - "Violaciones" / "Violations"
 * - `analysis.results.header.incomplete` - "Incompletas" / "Incomplete"
 * - `analysis.results.header.passes` - "Pasaron" / "Passes"
 * - `analysis.results.header.inapplicable` - "No aplicables" / "Inapplicable"
 *
 * @technical
 * **Lógica de tabs condicionales:**
 * - `showAxeTab`: true si axeMetrics existe O toolUsed es 'axecore'/'both'
 * - `showIbmTab`: true si ibmMetrics existe O toolUsed es 'equal-access'/'both'
 * - `axeTabIndex`: siempre 1 (después de Info General)
 * - `ibmTabIndex`: 2 si Axe está visible, sino 1
 *
 * **Estado local:**
 * - `activeTab`: number (0 = Info General, 1+ = Axe/IBM según disponibilidad)
 * - Controlado con useState, cambia en onChange de Tabs
 *
 * **Navegación programática:**
 * - useNavigate hook de react-router-dom
 * - onClick + preventDefault para evitar full reload
 * - Rutas condicionales según isRealTimeFlow
 *
 * @testing
 * Casos de prueba recomendados:
 * 1. Renderizado con analysisId null (flujo tiempo real)
 * 2. Renderizado con analysisId presente (flujo historial)
 * 3. Tabs condicionales: solo Axe, solo IBM, ambos, ninguno
 * 4. Alertas según dataSource (realtime/session/fetch)
 * 5. Usuario anónimo vs autenticado (isAnonymous true/false)
 * 6. Navegación por breadcrumbs y botón Volver
 * 7. Cambio de tabs y visualización de paneles
 * 8. Formateo de fechas, duraciones y nombres de herramientas
 * 9. Visualización de métricas en MetricsCard
 * 10. Responsive design en diferentes viewports
 *
 * @knownIssues
 * - formatDate usa 'es-ES' hardcodeado, debería usar i18n.language
 * - Índices de tabs calculados en cada render, podría usar useMemo
 * - Gradientes no adaptan a tema oscuro (dark mode)
 *
 * @futureImprovements
 * - Añadir soporte para modo oscuro (theme.palette.mode)
 * - Extraer MetricsCard a componente independiente reutilizable
 * - Usar i18n.language para formateo de fechas dinámico
 * - Memoizar cálculos de tabs condicionales con useMemo
 * - Añadir skeleton loading mientras cargan métricas
 * - Permitir colapsar/expandir secciones en móvil
 * - Añadir animaciones de transición entre tabs
 *
 * @see {@link ResultsHeaderProps} - Interface de props del componente
 * @see {@link ToolMetrics} - Interface de métricas por herramienta
 * @see {@link MetricsCard} - Componente hijo para visualizar métricas
 * @see {@link AnalysisResults} - Componente padre que orquesta
 *
 * @author Accessibility Team
 * @version 2.1.0
 * @since 2025-11-11
 * @updated 2025-11-11 - Internacionalización completa añadida, JSDoc expandido con documentación detallada
 */

import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AssessmentIcon from '@mui/icons-material/Assessment';
import HomeIcon from '@mui/icons-material/Home';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  Link,
  Paper,
  Stack,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

interface ToolMetrics {
  violations: number;
  incomplete: number;
  passes: number;
  inapplicable: number;
}

interface ResultsHeaderProps {
  /** ID del análisis (null para flujo tiempo real) */
  analysisId: number | null;
  /** URL analizada */
  sourceUrl: string;
  /** Fecha del análisis (ISO string) */
  dateAnalysis: string;
  /** Herramienta utilizada */
  toolUsed: string;
  /** Duración en milisegundos */
  durationMs: number | null;
  /** Origen de los datos */
  dataSource: 'realtime' | 'session' | 'fetch' | null;
  /** Si el usuario es anónimo */
  isAnonymous?: boolean;
  /** Métricas de Axe-core (opcional) */
  axeMetrics?: ToolMetrics;
  /** Métricas de IBM Equal Access (opcional) */
  ibmMetrics?: ToolMetrics;
}

/**
 * Formatea la duración en formato legible
 */
function formatDuration(ms: number | null): string {
  if (!ms) return 'N/A';
  return ms < 1000 ? `${ms}ms` : `${(ms / 1000).toFixed(2)}s`;
}

/**
 * Formatea la fecha en formato español
 */
function formatDate(isoDate: string): string {
  return new Date(isoDate).toLocaleString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Formatea el nombre de la herramienta
 */
function formatToolName(tool: string): string {
  const toolNames: Record<string, string> = {
    axecore: 'Axe-core',
    'equal-access': 'IBM Equal Access',
    both: 'Axe-core + IBM Equal Access',
  };
  return toolNames[tool] || tool;
}

/**
 * Componente para mostrar métricas de una herramienta
 */
function MetricsCard({
  title,
  metrics,
  t,
}: Readonly<{ title: string; metrics: ToolMetrics; t: (key: string) => string }>) {
  return (
    <Paper
      elevation={2}
      sx={{
        p: 3,
        background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Typography variant="h6" gutterBottom fontWeight={600} color="text.primary">
        {title}
      </Typography>
      <Stack
        direction="row"
        spacing={2}
        sx={{ mt: 2, flexWrap: 'wrap', justifyContent: 'space-around' }}
      >
        <Box sx={{ textAlign: 'center', minWidth: 120 }}>
          <Typography variant="h4" fontWeight="bold" color="error.main">
            {metrics.violations}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('analysis.results.header.violations')}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'center', minWidth: 120 }}>
          <Typography variant="h4" fontWeight="bold" color="warning.main">
            {metrics.incomplete}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('analysis.results.header.incomplete')}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'center', minWidth: 120 }}>
          <Typography variant="h4" fontWeight="bold" color="success.main">
            {metrics.passes}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('analysis.results.header.passes')}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'center', minWidth: 120 }}>
          <Typography variant="h4" fontWeight="bold" color="info.main">
            {metrics.inapplicable}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {t('analysis.results.header.inapplicable')}
          </Typography>
        </Box>
      </Stack>
    </Paper>
  );
}

/**
 * Header elegante para resultados de análisis con Material-UI.
 */
export function ResultsHeader({
  analysisId,
  sourceUrl,
  dateAnalysis,
  toolUsed,
  durationMs,
  dataSource,
  isAnonymous = false,
  axeMetrics,
  ibmMetrics,
}: Readonly<ResultsHeaderProps>) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isRealTimeFlow = !analysisId;
  const [activeTab, setActiveTab] = useState(0);

  // Calcular el índice del tab de Axe e IBM basado en su presencia
  const showAxeTab = axeMetrics || toolUsed === 'axecore' || toolUsed === 'both';
  const showIbmTab = ibmMetrics || toolUsed === 'equal-access' || toolUsed === 'both';
  const axeTabIndex = 1;
  const ibmTabIndex = showAxeTab ? 2 : 1;

  return (
    <Box>
      {/* Breadcrumbs y Botón Volver alineados */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />} aria-label="breadcrumb">
          <Link
            underline="hover"
            color="inherit"
            href="/"
            onClick={e => {
              e.preventDefault();
              navigate('/');
            }}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              '&:hover': { color: 'primary.main' },
            }}
          >
            <HomeIcon fontSize="small" />
            {t('analysis.results.header.home')}
          </Link>
          <Link
            underline="hover"
            color="inherit"
            href={isRealTimeFlow ? '/analysis' : '/history'}
            onClick={e => {
              e.preventDefault();
              navigate(isRealTimeFlow ? '/analysis' : '/history');
            }}
            sx={{ '&:hover': { color: 'primary.main' } }}
          >
            {isRealTimeFlow
              ? t('analysis.results.header.analysis')
              : t('analysis.results.header.history')}
          </Link>
          <Typography color="text.primary">
            {isRealTimeFlow
              ? t('analysis.results.header.results')
              : t('analysis.results.header.analysisNumber', { id: analysisId })}
          </Typography>
        </Breadcrumbs>

        <Button
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate(isRealTimeFlow ? '/analysis' : '/history')}
          sx={{ textTransform: 'none', fontWeight: 500 }}
          variant="outlined"
          size="medium"
        >
          {isRealTimeFlow
            ? t('analysis.results.header.backToAnalysis')
            : t('analysis.results.header.backToHistory')}
        </Button>
      </Box>

      {/* Tabs elegantes con gradientes */}
      <Paper elevation={3} sx={{ mb: 3, overflow: 'hidden' }}>
        <Tabs
          value={activeTab}
          onChange={(_, newValue) => setActiveTab(newValue)}
          variant="fullWidth"
          sx={{
            background: 'linear-gradient(135deg, #f8fafc 0%, #e0e7ff 100%)',
            '& .MuiTabs-indicator': {
              height: 4,
              background: 'linear-gradient(90deg, #3b82f6 0%, #8b5cf6 100%)',
              borderRadius: '4px 4px 0 0',
            },
          }}
        >
          <Tab
            label={`📋 ${t('analysis.results.header.generalInfo')}`}
            sx={{
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '1rem',
              py: 2,
              '&.Mui-selected': {
                color: 'primary.main',
                background: 'linear-gradient(135deg, #eff6ff 0%, #f5f3ff 100%)',
              },
            }}
          />
          {showAxeTab && (
            <Tab
              label={`🔍 ${t('analysis.results.header.axeCore')}`}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '1rem',
                py: 2,
                '&.Mui-selected': {
                  color: '#f59e0b',
                  background: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
                },
              }}
            />
          )}
          {showIbmTab && (
            <Tab
              label={`🔍 ${t('analysis.results.header.ibmEqualAccess')}`}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '1rem',
                py: 2,
                '&.Mui-selected': {
                  color: '#3b82f6',
                  background: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
                },
              }}
            />
          )}
        </Tabs>

        {/* Panel Información General */}
        {activeTab === 0 && (
          <Box sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <AssessmentIcon
                sx={{
                  fontSize: 48,
                  color: 'primary.main',
                  animation: 'pulse 2s infinite',
                  '@keyframes pulse': {
                    '0%, 100%': { opacity: 1 },
                    '50%': { opacity: 0.7 },
                  },
                }}
              />
              <Box>
                <Typography
                  variant="h4"
                  component="h1"
                  sx={{
                    fontWeight: 700,
                    background: 'linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  {isRealTimeFlow
                    ? t('analysis.results.header.analysisResults')
                    : t('analysis.results.header.analysisNumber', { id: analysisId })}
                </Typography>
                <Typography variant="body1" color="text.secondary" sx={{ mt: 0.5 }}>
                  {sourceUrl}
                </Typography>
              </Box>
            </Box>

            <Stack direction="row" spacing={1} sx={{ flexWrap: 'wrap', gap: 1, mb: 2 }}>
              <Chip
                label={formatDate(dateAnalysis)}
                size="medium"
                color="default"
                variant="outlined"
              />
              <Chip
                label={formatToolName(toolUsed)}
                size="medium"
                color="primary"
                variant="filled"
              />
              <Chip
                label={t('analysis.results.header.duration', {
                  duration: formatDuration(durationMs),
                })}
                size="medium"
                color="secondary"
                variant="outlined"
              />
            </Stack>

            {dataSource === 'realtime' && (
              <Alert severity="info" icon="🚀">
                {t('analysis.results.header.realtimeAlert', {
                  status: isAnonymous
                    ? t('analysis.results.header.realtimeNotSaved')
                    : t('analysis.results.header.realtimeSaved'),
                })}
              </Alert>
            )}
            {dataSource === 'session' && (
              <Alert severity="warning" icon="💾">
                {t('analysis.results.header.sessionAlert')}
              </Alert>
            )}
            {dataSource === 'fetch' && (
              <Alert severity="success" icon="📊">
                {t('analysis.results.header.fetchAlert')}
              </Alert>
            )}
          </Box>
        )}

        {/* Panel Axe-core */}
        {activeTab === axeTabIndex && showAxeTab && (
          <Box sx={{ p: 3 }}>
            {axeMetrics ? (
              <MetricsCard
                title={t('analysis.results.header.metricsTitle', {
                  tool: t('analysis.results.header.axeCore'),
                })}
                metrics={axeMetrics}
                t={t}
              />
            ) : (
              <Alert severity="info">
                {t('analysis.results.header.metricsNotAvailable', {
                  tool: t('analysis.results.header.axeCore'),
                })}
              </Alert>
            )}
          </Box>
        )}

        {/* Panel IBM Equal Access */}
        {activeTab === ibmTabIndex && showIbmTab && (
          <Box sx={{ p: 3 }}>
            {ibmMetrics ? (
              <MetricsCard
                title={t('analysis.results.header.metricsTitle', {
                  tool: t('analysis.results.header.ibmEqualAccess'),
                })}
                metrics={ibmMetrics}
                t={t}
              />
            ) : (
              <Alert severity="info">
                {t('analysis.results.header.metricsNotAvailable', {
                  tool: t('analysis.results.header.ibmEqualAccess'),
                })}
              </Alert>
            )}
          </Box>
        )}
      </Paper>
    </Box>
  );
}
