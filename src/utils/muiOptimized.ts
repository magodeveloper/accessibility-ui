/**
 * Utilidades para importaciones optimizadas de Material-UI
 * Ayuda con tree shaking y reduce el bundle size
 *
 * ✅ OPTIMIZACIÓN COMPLETA - Punto D & Punto 5
 * - Tree-shaking de todos los componentes e iconos
 * - Imports específicos para mejor performance
 * - Soporte completo para breadcrumbs navigation
 */

// ======= ICONOS MUI - TREE SHAKING OPTIMIZADO =======
export { default as MenuIcon } from '@mui/icons-material/Menu';
export { default as SearchIcon } from '@mui/icons-material/Search';
export { default as SettingsIcon } from '@mui/icons-material/Settings';
export { default as AccountCircleIcon } from '@mui/icons-material/AccountCircle';
export { default as DashboardIcon } from '@mui/icons-material/Dashboard';
export { default as AssessmentIcon } from '@mui/icons-material/Assessment';
export { default as LanguageIcon } from '@mui/icons-material/Language';
export { default as Brightness4Icon } from '@mui/icons-material/Brightness4';
export { default as Brightness7Icon } from '@mui/icons-material/Brightness7';
export { default as ExpandMoreIcon } from '@mui/icons-material/ExpandMore';
export { default as CloseIcon } from '@mui/icons-material/Close';
export { default as HomeIcon } from '@mui/icons-material/Home';
export { default as HelpIcon } from '@mui/icons-material/Help';
export { default as InfoIcon } from '@mui/icons-material/Info';
export { default as WarningIcon } from '@mui/icons-material/Warning';
export { default as ErrorIcon } from '@mui/icons-material/Error';
export { default as CheckCircleIcon } from '@mui/icons-material/CheckCircle';
export { default as VisibilityIcon } from '@mui/icons-material/Visibility';
export { default as VisibilityOffIcon } from '@mui/icons-material/VisibilityOff';
export { default as EditIcon } from '@mui/icons-material/Edit';
export { default as DeleteIcon } from '@mui/icons-material/Delete';
export { default as AddIcon } from '@mui/icons-material/Add';
export { default as RemoveIcon } from '@mui/icons-material/Remove';
export { default as SaveIcon } from '@mui/icons-material/Save';
export { default as CancelIcon } from '@mui/icons-material/Cancel';

// Iconos específicos para Breadcrumbs
export { default as NavigateNextIcon } from '@mui/icons-material/NavigateNext';
export { default as HistoryIcon } from '@mui/icons-material/History';
export { default as BarChartIcon } from '@mui/icons-material/BarChart';
export { default as ChecklistIcon } from '@mui/icons-material/Checklist';
export { default as LoginIcon } from '@mui/icons-material/Login';
export { default as PersonAddIcon } from '@mui/icons-material/PersonAdd';

// Iconos adicionales para formularios
export { default as BugReportIcon } from '@mui/icons-material/BugReport';
export { default as RuleFolderIcon } from '@mui/icons-material/RuleFolder';
export { default as RestoreIcon } from '@mui/icons-material/Restore';

// ======= COMPONENTES MUI - TREE SHAKING OPTIMIZADO =======
export { default as TextField } from '@mui/material/TextField';
export { default as Button } from '@mui/material/Button';
export { default as IconButton } from '@mui/material/IconButton';
export { default as Box } from '@mui/material/Box';
export { default as Container } from '@mui/material/Container';
export { default as Typography } from '@mui/material/Typography';
export { default as Paper } from '@mui/material/Paper';
export { default as Card } from '@mui/material/Card';
export { default as CardContent } from '@mui/material/CardContent';
export { default as AppBar } from '@mui/material/AppBar';
export { default as Toolbar } from '@mui/material/Toolbar';
export { default as Alert } from '@mui/material/Alert';
export { default as CircularProgress } from '@mui/material/CircularProgress';

// Componentes específicos para Breadcrumbs
export { default as Breadcrumbs } from '@mui/material/Breadcrumbs';
export { default as Link } from '@mui/material/Link';
export { default as Chip } from '@mui/material/Chip';

// ======= UTILIDADES DE OPTIMIZACIÓN =======
export const getOptimizedImport = (componentName: string) => {
  return `import ${componentName} from '@mui/material/${componentName}';`;
};

export const getOptimizedIconImport = (iconName: string) => {
  return `import ${iconName} from '@mui/icons-material/${iconName}';`;
};

// ======= MAPEO DE ICONOS PARA BREADCRUMBS =======
// Importamos los iconos directamente para el mapeo
import AccountCircleIconImport from '@mui/icons-material/AccountCircle';
import AssessmentIconImport from '@mui/icons-material/Assessment';
import DashboardIconImport from '@mui/icons-material/Dashboard';
import HelpIconImport from '@mui/icons-material/Help';
import HistoryIconImport from '@mui/icons-material/History';
import HomeIconImport from '@mui/icons-material/Home';
import InfoIconImport from '@mui/icons-material/Info';
import LoginIconImport from '@mui/icons-material/Login';
import PersonAddIconImport from '@mui/icons-material/PersonAdd';
import SettingsIconImport from '@mui/icons-material/Settings';

export const BreadcrumbIconMap = {
  home: HomeIconImport,
  dashboard: DashboardIconImport,
  analysis: AssessmentIconImport,
  settings: SettingsIconImport,
  help: HelpIconImport,
  info: InfoIconImport,
  account: AccountCircleIconImport,
  login: LoginIconImport,
  register: PersonAddIconImport,
  history: HistoryIconImport,
};
