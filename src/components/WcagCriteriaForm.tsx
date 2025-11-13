/**
 * @fileoverview Componente WcagCriteriaForm para exploración y filtrado de criterios WCAG
 * @module components/WcagCriteriaForm
 * @description
 * Componente interactivo que permite explorar, filtrar y visualizar los criterios de las
 * Pautas de Accesibilidad para el Contenido Web (WCAG). Proporciona filtros avanzados
 * por principio, versión, nivel y búsqueda de texto, con una interfaz de tarjetas
 * responsive y accesible. Integrado con react-i18next para soporte multiidioma completo.
 *
 * @version 2.0.0
 * @since 1.0.0
 *
 * @author Fredy Geovanny Camacho León
 * @copyright © 2025 AccessibilityApp Team
 * @license MIT - Uso educativo y académico
 *
 * @features
 * **Exploración de Criterios WCAG:**
 * - Visualización completa de criterios WCAG 2.0, 2.1, 2.2
 * - Tarjetas con información detallada (guideline, descripción)
 * - Diseño responsive con Grid MUI (12 cols móvil, 6 cols desktop)
 * - Elevación y border-radius para profundidad visual
 *
 * **Sistema de Filtros Avanzado:**
 * - Filtro por Principio (Perceptible, Operable, Comprensible, Robusto)
 * - Filtro por Versión WCAG (2.0, 2.1, 2.2)
 * - Filtro por Nivel (A, AA, AAA)
 * - Búsqueda de texto libre (guideline + descripción)
 *
 * **Integración con Hooks:**
 * - useWcagCriteria: Carga de datos desde API/store
 * - useTranslation: Internacionalización react-i18next
 * - useState: Manejo local de filtros
 *
 * **Estados de Carga:**
 * - Loading: Mensaje traducido durante carga
 * - Error: Mensaje de error traducido
 * - Success: Renderizado de criterios filtrados
 *
 * **Accesibilidad WCAG AA:**
 * - role="region" en cada tarjeta
 * - aria-label descriptivo con guideline
 * - Estructura semántica (h3 en títulos)
 * - Labels asociados a Select/TextField
 * - Iconos decorativos (AccessibilityNew, FilterAlt)
 *
 * **Internacionalización:**
 * - react-i18next integration
 * - Soporte ES/EN completo
 * - Traducciones de principios WCAG
 * - Filtros y labels traducidos
 *
 * @architecture
 * ```
 * WcagCriteriaForm
 * ├── Estado Local
 * │   └── filters (useState)
 * │       ├── principle: WCAGPrinciple | ''
 * │       ├── version: WCAGVersion | ''
 * │       ├── level: WCAGLevel | ''
 * │       └── search: string
 * ├── Hook de Datos
 * │   └── useWcagCriteria()
 * │       ├── criteria: WCAGCriterion[]
 * │       ├── isLoading: boolean
 * │       └── isError: boolean
 * ├── Filtrado Local
 * │   └── filteredCriteria (computed)
 * │       ├── matchesPrinciple
 * │       ├── matchesVersion
 * │       ├── matchesLevel
 * │       └── matchesSearch
 * └── UI Renderizado
 *     ├── Box (Filtros)
 *     │   ├── FormControl (Principio)
 *     │   ├── FormControl (Versión)
 *     │   ├── FormControl (Nivel)
 *     │   └── TextField (Búsqueda)
 *     └── Grid (Resultados)
 *         └── Paper[] (Tarjetas de criterios)
 *             ├── Typography h6 (Guideline)
 *             ├── Typography body2 (Descripción)
 *             └── Box (Metadatos)
 * ```
 *
 * @usage
 * **Uso básico en página:**
 * ```tsx
 * import { WcagCriteriaForm } from '@/components/WcagCriteriaForm';
 *
 * function WcagPage() {
 *   return (
 *     <Container>
 *       <Typography variant="h4">{t('wcag.title')}</Typography>
 *       <WcagCriteriaForm />
 *     </Container>
 *   );
 * }
 * ```
 *
 * **Con layout personalizado:**
 * ```tsx
 * <Box sx={{ p: 3 }}>
 *   <WcagCriteriaForm />
 * </Box>
 * ```
 *
 * **En tabs de navegación:**
 * ```tsx
 * <Tabs value={tab}>
 *   <Tab label="Análisis" />
 *   <Tab label="Criterios WCAG" />
 * </Tabs>
 * <TabPanel value={tab} index={1}>
 *   <WcagCriteriaForm />
 * </TabPanel>
 * ```
 *
 * @i18n Traducciones requeridas
 * **wcag.loading** - Mensaje durante carga de criterios
 * **wcag.error** - Mensaje de error al cargar
 * **wcag.filters.principle** - Label filtro de principio
 * **wcag.filters.version** - Label filtro de versión
 * **wcag.filters.level** - Label filtro de nivel
 * **wcag.filters.search** - Placeholder búsqueda
 * **wcag.filters.all** - Opción "Todos" en selects
 * **wcag.principles.perceivable** - Principio Perceptible
 * **wcag.principles.operable** - Principio Operable
 * **wcag.principles.understandable** - Principio Comprensible
 * **wcag.principles.robust** - Principio Robusto
 * **wcag.labels.version** - Label de versión en tarjeta
 * **wcag.labels.level** - Label de nivel en tarjeta
 * **wcag.labels.principle** - Label de principio en tarjeta
 *
 * @types
 * **WCAGPrinciple** - 'perceivable' | 'operable' | 'understandable' | 'robust'
 * **WCAGVersion** - '2.0' | '2.1' | '2.2'
 * **WCAGLevel** - 'A' | 'AA' | 'AAA'
 * **filters** - { principle, version, level, search }
 *
 * @dependencies
 * - @mui/material: UI components (Box, Paper, Select, TextField, etc.)
 * - @mui/icons-material: AccessibilityNew, FilterAlt
 * - react-i18next: Internacionalización
 * - @/hooks/useWcagCriteria: Hook personalizado para datos WCAG
 *
 * @styling Tokens de diseño
 * **Contenedor Principal:**
 * - display: flex, flexDirection: column
 * - gap: 3 (24px entre secciones)
 *
 * **Box de Filtros:**
 * - display: flex, flexWrap: wrap
 * - gap: 2 (16px entre filtros)
 *
 * **FormControl/TextField:**
 * - fullWidth: true
 * - mt: 1.5 (margin-top: 12px)
 *
 * **Grid Container:**
 * - spacing: 2 (16px entre tarjetas)
 *
 * **Grid Item:**
 * - xs: 12 (full-width móvil)
 * - md: 6 (2 columnas desktop)
 *
 * **Paper (Tarjeta):**
 * - elevation: 3
 * - borderRadius: 3 (24px)
 * - p: 2 (padding: 16px)
 * - height: 100% (igual altura)
 * - display: flex, flexDirection: column
 * - justifyContent: space-between
 *
 * **Typography Título:**
 * - variant: h6
 * - component: h3 (semántica)
 * - display: flex, alignItems: center
 * - gap: 1 (8px entre icono y texto)
 *
 * **Typography Descripción:**
 * - variant: body2
 * - mt: 1 (margin-top: 8px)
 * - color: text.secondary
 *
 * **Box Metadatos:**
 * - mt: 2 (margin-top: 16px)
 * - display: flex, justifyContent: space-between
 * - flexWrap: wrap
 * - gap: 1 (8px entre items)
 *
 * **Typography Metadatos:**
 * - variant: caption
 * - strong para labels
 *
 * @performance
 * - Filtrado local eficiente con Array.filter
 * - No usa React.memo (componente simple sin props)
 * - useState para filtros locales (no global)
 * - useWcagCriteria cachea datos (implementación del hook)
 *
 * @accessibility
 * - role="region" en cada tarjeta con aria-label descriptivo
 * - Estructura semántica: h3 en títulos de tarjetas
 * - Labels asociados a todos los Select (labelId + id)
 * - TextField con label visible
 * - Iconos decorativos sin aria-label
 * - Color de texto secundario para descripciones (buen contraste)
 * - Responsive: accesible en móvil y desktop
 *
 * @filtering Lógica de filtrado
 * **Principio:** Comparación exacta con criterion.principle
 * **Versión:** Comparación exacta con criterion.version
 * **Nivel:** Comparación exacta con criterion.level
 * **Búsqueda:** Case-insensitive, busca en guideline y description
 * **Operador:** AND entre todos los filtros activos
 * **Resultado:** Array vacío si no hay coincidencias (Grid renderiza vacío)
 *
 * @stateManagement
 * - Estado local con useState (no necesita global)
 * - Filtros: { principle, version, level, search }
 * - handleFilterChange: Función genérica para actualizar cualquier filtro
 * - Filtros independientes: resetear uno no afecta los demás
 *
 * @errorHandling
 * - isLoading: Renderiza mensaje de carga traducido
 * - isError: Renderiza mensaje de error con color="error"
 * - No hay try-catch (useWcagCriteria maneja errores)
 * - Early return para estados loading/error
 *
 * @notes
 * - Componente exportado como named export (no default)
 * - No recibe props (autocontenido con hook)
 * - Filtros se resetean al desmontar componente
 * - Grid vacío si no hay resultados (sin mensaje "no results")
 * - Traducciones de principios deben estar en minúsculas en datos
 * - useWcagCriteria debe retornar { criteria, isLoading, isError }
 * - Tarjetas tienen altura uniforme (height: 100%)
 * - Metadatos en caption para jerarquía visual clara
 *
 */

import AccessibilityNew from '@mui/icons-material/AccessibilityNew';
import FilterAlt from '@mui/icons-material/FilterAlt';
import Box from '@mui/material/Box';
import FormControl from '@mui/material/FormControl';
import Grid from '@mui/material/Grid';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Select from '@mui/material/Select';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useWcagCriteria } from '@/hooks/useWcagCriteria';
import type { WCAGLevel, WCAGVersion } from '@/types/common.types';

export const WcagCriteriaForm = () => {
  const { t, i18n } = useTranslation();
  const { criteria, isLoading, isError, refreshCriteria, WCAG_PRINCIPLES } = useWcagCriteria();

  const [filters, setFilters] = useState<{
    principle: string;
    version: WCAGVersion | '';
    level: WCAGLevel | '';
    search: string;
  }>({
    principle: '',
    version: '',
    level: '',
    search: '',
  });

  // Refrescar criterios cuando cambia el idioma
  useEffect(() => {
    refreshCriteria();
  }, [i18n.language, refreshCriteria]);

  // Obtener valores únicos de los criterios cargados
  const uniqueValues = useMemo(() => {
    const principles = [...new Set(criteria.map(c => c.principle))].sort();
    const versions = [...new Set(criteria.map(c => c.version))].sort();
    const levels = [...new Set(criteria.map(c => c.level))].sort();

    return { principles, versions, levels };
  }, [criteria]);

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const filteredCriteria = useMemo(() => {
    return criteria.filter(c => {
      const matchesPrinciple = filters.principle ? c.principle === filters.principle : true;
      const matchesVersion = filters.version ? c.version === filters.version : true;
      const matchesLevel = filters.level ? c.level === filters.level : true;
      const matchesSearch = filters.search
        ? c.guideline.toLowerCase().includes(filters.search.toLowerCase()) ||
          c.description.toLowerCase().includes(filters.search.toLowerCase())
        : true;
      return matchesPrinciple && matchesVersion && matchesLevel && matchesSearch;
    });
  }, [criteria, filters]);

  if (isLoading) return <Typography>{t('wcag.loading')}</Typography>;
  if (isError) return <Typography color="error">{t('wcag.error')}</Typography>;

  return (
    <Box display="flex" flexDirection="column" gap={3}>
      <Box display="flex" flexWrap="wrap" gap={2}>
        {/* Filtro: Principio */}
        <FormControl fullWidth sx={{ mt: 1.5 }}>
          <InputLabel id="select-principle-label">{t('wcag.filters.principle')}</InputLabel>
          <Select
            labelId="select-principle-label"
            id="select-principle"
            value={filters.principle}
            onChange={e => handleFilterChange('principle', e.target.value)}
            label={t('wcag.filters.principle')}
            startAdornment={<FilterAlt />}
          >
            <MenuItem value="">{t('wcag.filters.all')}</MenuItem>
            {uniqueValues.principles.map(principle => (
              <MenuItem key={principle} value={principle}>
                {WCAG_PRINCIPLES[principle as keyof typeof WCAG_PRINCIPLES] || principle}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Filtro: Versión */}
        <FormControl fullWidth sx={{ mt: 1.5 }}>
          <InputLabel id="select-version-label">{t('wcag.filters.version')}</InputLabel>
          <Select
            labelId="select-version-label"
            id="select-version"
            value={filters.version}
            onChange={e => handleFilterChange('version', e.target.value)}
            label={t('wcag.filters.version')}
            startAdornment={<FilterAlt />}
          >
            <MenuItem value="">{t('wcag.filters.all')}</MenuItem>
            {uniqueValues.versions.map(version => (
              <MenuItem key={version} value={version}>
                {version}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Filtro: Nivel */}
        <FormControl fullWidth sx={{ mt: 1.5 }}>
          <InputLabel id="select-level-label">{t('wcag.filters.level')}</InputLabel>
          <Select
            labelId="select-level-label"
            id="select-level"
            value={filters.level}
            onChange={e => handleFilterChange('level', e.target.value)}
            label={t('wcag.filters.level')}
            startAdornment={<FilterAlt />}
          >
            <MenuItem value="">{t('wcag.filters.all')}</MenuItem>
            {uniqueValues.levels.map(level => (
              <MenuItem key={level} value={level}>
                {level}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Filtro: Búsqueda */}
        <TextField
          fullWidth
          label={t('wcag.filters.search')}
          value={filters.search}
          onChange={e => handleFilterChange('search', e.target.value)}
          sx={{ mt: 1.5 }}
        />
      </Box>

      <Grid container spacing={2}>
        {filteredCriteria.map(item => (
          <Grid key={item.id} size={{ xs: 12, md: 6 }}>
            <Paper
              component="section"
              elevation={3}
              sx={{
                p: 2,
                borderRadius: 3,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
              aria-label={`${item.guideline}`}
            >
              <Typography variant="h6" component="h3" display="flex" alignItems="center" gap={1}>
                <AccessibilityNew fontSize="small" />
                {item.guideline}
              </Typography>
              <Typography variant="body2" mt={1} color="text.secondary">
                {item.description}
              </Typography>
              <Box mt={2} display="flex" justifyContent="space-between" flexWrap="wrap" gap={1}>
                <Typography variant="caption">
                  <strong>{t('wcag.labels.version')}:</strong> {item.version}
                </Typography>
                <Typography variant="caption">
                  <strong>{t('wcag.labels.level')}:</strong> {item.level}
                </Typography>
                <Typography variant="caption">
                  <strong>{t('wcag.labels.principle')}:</strong>{' '}
                  {WCAG_PRINCIPLES[item.principle as keyof typeof WCAG_PRINCIPLES] ||
                    item.principle}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
