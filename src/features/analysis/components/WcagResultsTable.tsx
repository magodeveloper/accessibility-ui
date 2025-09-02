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

import { ExportButtons } from '@/components/shared/ExportButtons';
import type { EnrichedAccessibilityResult } from '@/types/analysis.types';
// Icon tree-shaking optimized imports

interface Props {
  results: EnrichedAccessibilityResult[];
}

export const WcagResultsTable = ({ results }: Props) => {
  const { t } = useTranslation();
  const [page, setPage] = useState(0);
  const [rowsPerPage] = useState(10);
  const [filterTool, setFilterTool] = useState<string>('');
  const [filterLevel, setFilterLevel] = useState<string>('');
  const [filterCriterion, setFilterCriterion] = useState<string>('');

  const filteredResults = useMemo(() => {
    return results.filter(r => {
      const toolMatch = filterTool ? r.tool === filterTool : true;
      const levelMatch = filterLevel ? r.wcagLevel === filterLevel : true;
      const criterionMatch = filterCriterion ? r.wcagCriteria?.includes(filterCriterion) : true;
      return toolMatch && levelMatch && criterionMatch;
    });
  }, [results, filterTool, filterLevel, filterCriterion]);

  const paginatedResults = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredResults.slice(start, start + rowsPerPage);
  }, [filteredResults, page, rowsPerPage]);

  const handleChangePage = (_: unknown, newPage: number) => {
    setPage(newPage);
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
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems="center" mb={2}>
        {/* Filtros */}
        <FormControl size="small" sx={{ minWidth: 150 }}>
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

        <FormControl size="small" sx={{ minWidth: 150 }}>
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

        <FormControl size="small" sx={{ minWidth: 150 }}>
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
      </Stack>

      <ExportButtons data={filteredResults} />

      <TableContainer component={Paper} sx={{ mt: 2 }}>
        <Table size="small" stickyHeader aria-label="WCAG results table">
          <TableHead>
            <TableRow>
              <TableCell>{t('WcagResultsTable.table.rule')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.message')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.snippet')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.path')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.level')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.criteria')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.versions')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.tool')}</TableCell>
              <TableCell>{t('WcagResultsTable.table.resultType')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {paginatedResults.map((r, index) => (
              <TableRow key={`${r.ruleId}-${index}`}>
                <TableCell>
                  <Tooltip title={t('WcagResultsTable.table.ruleIdTooltip')}>
                    <Typography variant="body2" noWrap>
                      <BugReportIcon fontSize="small" sx={{ mr: 0.5 }} /> {r.ruleId}
                    </Typography>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Typography variant="body2" noWrap>
                    <InfoIcon fontSize="small" sx={{ mr: 0.5 }} /> {r.message}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Tooltip title={r.snippet}>
                    <Typography variant="body2" noWrap>
                      {r.snippet}
                    </Typography>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  <Tooltip title={r.path}>
                    <Typography variant="body2" noWrap>
                      {r.path}
                    </Typography>
                  </Tooltip>
                </TableCell>
                <TableCell>
                  {r.wcagLevel &&
                    (() => {
                      let chipColor: 'success' | 'warning' | 'error' = 'error';
                      if (r.wcagLevel === 'A') chipColor = 'success';
                      else if (r.wcagLevel === 'AA') chipColor = 'warning';
                      return <Chip label={r.wcagLevel} size="small" color={chipColor} />;
                    })()}
                </TableCell>
                <TableCell>
                  {r.wcagCriteria?.map(c => (
                    <Chip
                      key={c}
                      label={c}
                      size="small"
                      variant="outlined"
                      sx={{ mr: 0.5, mb: 0.5 }}
                    />
                  ))}
                </TableCell>
                <TableCell>
                  {r.wcagVersions?.map(v => (
                    <Chip key={v} label={v} size="small" sx={{ mr: 0.5, mb: 0.5 }} />
                  ))}
                </TableCell>
                <TableCell>
                  <Chip
                    label={t(`WcagResultsTable.tools.${r.tool}`)}
                    size="small"
                    icon={<RuleFolderIcon fontSize="small" />}
                  />
                </TableCell>
                <TableCell>
                  <Tooltip title={t(`WcagResultsTable.resultDescriptions.${r.level}`)}>
                    <Chip
                      icon={getTypeIcon(r.level)}
                      label={t(`WcagResultsTable.resultTypes.${r.level}`)}
                      size="small"
                      color={getTypeColor(r.level)}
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
