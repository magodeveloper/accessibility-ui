/**
 * @fileoverview Configuración centralizada de navegación
 * @description Single source of truth para rutas y menú de la aplicación
 */

import BarChartIcon from '@mui/icons-material/BarChart';
import ChecklistIcon from '@mui/icons-material/Checklist';
import HelpIcon from '@mui/icons-material/Help';
import HistoryIcon from '@mui/icons-material/History';
import HomeIcon from '@mui/icons-material/Home';
import InfoIcon from '@mui/icons-material/Info';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';

/**
 * Configuración de navegación de la aplicación
 * Cada item define una ruta con sus propiedades de visualización
 */
export const NAVIGATION_CONFIG = [
  {
    id: 'home',
    path: '/',
    icon: HomeIcon,
    labelKey: 'menu.home',
    requiresAuth: false,
    showInHeader: true,
    showInFooter: false,
    order: 1,
  },
  {
    id: 'analytics',
    path: '/analytics',
    icon: BarChartIcon,
    labelKey: 'menu.analytics',
    requiresAuth: false,
    showInHeader: true,
    showInFooter: false,
    order: 2,
  },
  {
    id: 'wcag',
    path: '/wcag',
    icon: ChecklistIcon,
    labelKey: 'menu.wcag',
    requiresAuth: false,
    showInHeader: true,
    showInFooter: true,
    order: 3,
  },
  {
    id: 'preferences',
    path: '/preferences',
    icon: PersonIcon,
    labelKey: 'menu.preferences',
    requiresAuth: false,
    showInHeader: true,
    showInFooter: false,
    order: 4,
  },
  {
    id: 'settings',
    path: '/settings',
    icon: SettingsIcon,
    labelKey: 'menu.settings',
    requiresAuth: false,
    showInHeader: true,
    showInFooter: false,
    order: 5,
  },
  {
    id: 'history',
    path: '/history',
    icon: HistoryIcon,
    labelKey: 'menu.history',
    requiresAuth: false,
    showInHeader: true,
    showInFooter: false,
    order: 6,
  },
  {
    id: 'info',
    path: '/info',
    icon: InfoIcon,
    labelKey: 'menu.info',
    requiresAuth: false,
    showInHeader: true,
    showInFooter: true,
    order: 7,
  },
  {
    id: 'help',
    path: '/help',
    icon: HelpIcon,
    labelKey: 'menu.help',
    requiresAuth: false,
    showInHeader: true,
    showInFooter: true,
    order: 8,
  },
] as const;

/**
 * Tipo inferido de la configuración
 */
export type NavigationItem = (typeof NAVIGATION_CONFIG)[number];
