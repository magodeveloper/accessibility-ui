// Tree-shaking optimized imports
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import BarChartIcon from '@mui/icons-material/BarChart';
import ChecklistIcon from '@mui/icons-material/Checklist';
import DashboardIcon from '@mui/icons-material/Dashboard';
import HelpIcon from '@mui/icons-material/Help';
import HistoryIcon from '@mui/icons-material/History';
import HomeIcon from '@mui/icons-material/Home';
import InfoIcon from '@mui/icons-material/Info';
import LoginIcon from '@mui/icons-material/Login';
import NavigateNextIcon from '@mui/icons-material/NavigateNext';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import SettingsIcon from '@mui/icons-material/Settings';
import Box from '@mui/material/Box';
import Breadcrumbs from '@mui/material/Breadcrumbs';
import Chip from '@mui/material/Chip';
import Link from '@mui/material/Link';
import Typography from '@mui/material/Typography';
import React, { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';

import type { BreadcrumbItem } from '@/hooks/useBreadcrumbs';

// Icon tree-shaking optimized imports

interface BreadcrumbsProps {
  /**
   * Elementos personalizados de breadcrumb para casos especiales
   */
  customItems?: BreadcrumbItem[];
  /**
   * Mostrar íconos en los breadcrumbs
   * @default true
   */
  showIcons?: boolean;
  /**
   * Estilo compacto para dispositivos móviles
   * @default false
   */
  compact?: boolean;
  /**
   * Máximo número de elementos a mostrar antes de colapsar
   * @default 4
   */
  maxItems?: number;
}

// Mapeo de rutas a configuración de breadcrumbs
const routeConfig: Record<string, { label: string; icon: React.ReactElement }> = {
  '/': { label: 'dashboard.title', icon: <DashboardIcon /> },
  '/home': { label: 'home.title', icon: <HomeIcon /> },
  '/dashboard': { label: 'dashboard.title', icon: <DashboardIcon /> },
  '/settings': { label: 'settings.title', icon: <SettingsIcon /> },
  '/history': { label: 'history.title', icon: <HistoryIcon /> },
  '/help': { label: 'help.title', icon: <HelpIcon /> },
  '/info': { label: 'info.title', icon: <InfoIcon /> },
  '/analytics': { label: 'analysis.title', icon: <BarChartIcon /> },
  '/wcag': { label: 'wcag.title', icon: <ChecklistIcon /> },
  '/login': { label: 'auth.login', icon: <LoginIcon /> },
  '/register': { label: 'auth.register', icon: <PersonAddIcon /> },
  '/forgot-password': { label: 'auth.forgotPassword', icon: <AccountCircleIcon /> },
  '/reset-password': { label: 'auth.resetPassword', icon: <AccountCircleIcon /> },
  '/preferences': { label: 'preferences.title', icon: <SettingsIcon /> },
};

export const AppBreadcrumbs = memo<BreadcrumbsProps>(
  ({ customItems, showIcons = true, compact = false, maxItems = 4 }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { t } = useTranslation();

    // Generar breadcrumbs basados en la ruta actual
    const breadcrumbItems = useMemo(() => {
      if (customItems) {
        return customItems;
      }

      const pathSegments = location.pathname.split('/').filter(segment => segment);
      const items: BreadcrumbItem[] = [];

      // Siempre incluir el inicio (Home/Dashboard)
      const isRoot = location.pathname === '/';
      if (!isRoot) {
        items.push({
          label: t('breadcrumbs.home'),
          path: '/',
          icon: showIcons ? <HomeIcon /> : undefined,
        });
      }

      // Construir breadcrumbs para cada segmento
      let currentPath = '';
      pathSegments.forEach((segment, index) => {
        currentPath += `/${segment}`;

        const config = routeConfig[currentPath];
        if (config) {
          const isLast = index === pathSegments.length - 1;
          items.push({
            label: t(config.label),
            path: isLast ? undefined : currentPath,
            icon: showIcons ? config.icon : undefined,
            disabled: isLast,
          });
        } else {
          // Fallback para rutas no configuradas
          const isLast = index === pathSegments.length - 1;
          items.push({
            label: segment.charAt(0).toUpperCase() + segment.slice(1),
            path: isLast ? undefined : currentPath,
            disabled: isLast,
          });
        }
      });

      return items;
    }, [location.pathname, customItems, showIcons, t]);

    const handleBreadcrumbClick = (path: string) => {
      navigate(path);
    };

    // No mostrar breadcrumbs si solo hay un elemento y es la página de inicio
    if (breadcrumbItems.length <= 1 && location.pathname === '/') {
      return null;
    }

    return (
      <Box
        component="nav"
        aria-label={t('breadcrumbs.navigation')}
        sx={{
          py: compact ? 1 : 1.5,
          px: { xs: 0, sm: 0 },
          borderBottom: '1px solid',
          borderBottomColor: 'divider',
          backgroundColor: 'background.paper',
        }}
      >
        <Breadcrumbs
          separator={<NavigateNextIcon fontSize="small" />}
          maxItems={maxItems}
          aria-label={t('breadcrumbs.navigation')}
          sx={{
            '& .MuiBreadcrumbs-separator': {
              color: 'text.secondary',
              mx: compact ? 0.5 : 1,
            },
          }}
        >
          {breadcrumbItems.map((item, index) => {
            const isLast = index === breadcrumbItems.length - 1;
            const itemKey = item.path ?? `breadcrumb-${item.label}-${index}`;

            if (isLast || item.disabled || !item.path) {
              // Elemento actual (no clickeable)
              return (
                <Box
                  key={itemKey}
                  display="flex"
                  alignItems="center"
                  gap={0.5}
                  component={compact ? Chip : Typography}
                  {...(compact
                    ? {
                        label: item.label,
                        size: 'small',
                        variant: 'outlined',
                        icon: item.icon,
                        sx: { fontWeight: 'medium' },
                      }
                    : {
                        variant: 'body2',
                        color: 'text.primary',
                        fontWeight: 'medium',
                        sx: { display: 'flex', alignItems: 'center', gap: 0.5 },
                      })}
                >
                  {!compact && (
                    <>
                      {item.icon}
                      {item.label}
                    </>
                  )}
                </Box>
              );
            }

            // Elemento navegable (clickeable)
            return (
              <Link
                key={itemKey}
                component={RouterLink}
                to={item.path}
                onClick={(e: React.MouseEvent) => {
                  e.preventDefault();
                  handleBreadcrumbClick(item.path!);
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  color: 'primary.main',
                  textDecoration: 'none',
                  '&:hover': {
                    textDecoration: 'underline',
                    color: 'primary.dark',
                  },
                  '&:focus': {
                    outline: '2px solid',
                    outlineColor: 'primary.main',
                    outlineOffset: '2px',
                    borderRadius: '4px',
                  },
                }}
                aria-label={t('breadcrumbs.navigateTo', { page: item.label })}
              >
                {item.icon}
                <Typography variant="body2" component="span">
                  {item.label}
                </Typography>
              </Link>
            );
          })}
        </Breadcrumbs>
      </Box>
    );
  },
);

AppBreadcrumbs.displayName = 'AppBreadcrumbs';
