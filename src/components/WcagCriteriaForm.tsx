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
import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useWcagCriteria } from '@/hooks/useWcagCriteria';
import type { WCAGLevel, WCAGVersion } from '@/types/common.types';
import type { WCAGPrinciple } from '@/types/wcagCriteria.types';

export const WcagCriteriaForm = () => {
  const { t } = useTranslation();
  const { criteria, isLoading, isError } = useWcagCriteria();

  const [filters, setFilters] = useState<{
    principle: WCAGPrinciple | '';
    version: WCAGVersion | '';
    level: WCAGLevel | '';
    search: string;
  }>({
    principle: '',
    version: '',
    level: '',
    search: '',
  });

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const filteredCriteria = criteria.filter(c => {
    const matchesPrinciple = filters.principle ? c.principle === filters.principle : true;
    const matchesVersion = filters.version ? c.version === filters.version : true;
    const matchesLevel = filters.level ? c.level === filters.level : true;
    const matchesSearch = filters.search
      ? c.guideline.toLowerCase().includes(filters.search.toLowerCase()) ||
        c.description.toLowerCase().includes(filters.search.toLowerCase())
      : true;
    return matchesPrinciple && matchesVersion && matchesLevel && matchesSearch;
  });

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
            <MenuItem value={t('wcag.principles.perceivable').toLowerCase()}>
              {t('wcag.principles.perceivable')}
            </MenuItem>
            <MenuItem value={t('wcag.principles.operable').toLowerCase()}>
              {t('wcag.principles.operable')}
            </MenuItem>
            <MenuItem value={t('wcag.principles.understandable').toLowerCase()}>
              {t('wcag.principles.understandable')}
            </MenuItem>
            <MenuItem value={t('wcag.principles.robust').toLowerCase()}>
              {t('wcag.principles.robust')}
            </MenuItem>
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
            <MenuItem value="2.0">2.0</MenuItem>
            <MenuItem value="2.1">2.1</MenuItem>
            <MenuItem value="2.2">2.2</MenuItem>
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
            <MenuItem value="A">A</MenuItem>
            <MenuItem value="AA">AA</MenuItem>
            <MenuItem value="AAA">AAA</MenuItem>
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
              elevation={3}
              sx={{
                p: 2,
                borderRadius: 3,
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
              role="region"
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
                  {t(`wcag.principles.${item.principle}`)}
                </Typography>
              </Box>
            </Paper>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};
