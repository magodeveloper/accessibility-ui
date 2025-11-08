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
import { memo, useCallback, useMemo, type MouseEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';

import type { BreadcrumbItem } from '@/hooks/useBreadcrumbs';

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
  /**
   * Callback ejecutado cuando se navega a un breadcrumb
   */
  onNavigate?: (path: string) => void;
  /**
   * Clase CSS personalizada para el contenedor
   */
  className?: string;
  /**
   * Mostrar separador personalizado
   */
  separator?: ReactNode;
}

// Mapeo optimizado de rutas a configuración de breadcrumbs
const routeConfigMap = {
  '/': { labelKey: 'dashboard.title', IconComponent: DashboardIcon },
  '/home': { labelKey: 'home.title', IconComponent: HomeIcon },
  '/dashboard': { labelKey: 'dashboard.title', IconComponent: DashboardIcon },
  '/settings': { labelKey: 'settings.title', IconComponent: SettingsIcon },
  '/history': { labelKey: 'history.title', IconComponent: HistoryIcon },
  '/help': { labelKey: 'help.title', IconComponent: HelpIcon },
  '/info': { labelKey: 'info.title', IconComponent: InfoIcon },
  '/analytics': { labelKey: 'analysis.title', IconComponent: BarChartIcon },
  '/wcag': { labelKey: 'wcag.title', IconComponent: ChecklistIcon },
  '/login': { labelKey: 'auth.login', IconComponent: LoginIcon },
  '/register': { labelKey: 'auth.register', IconComponent: PersonAddIcon },
  '/forgot-password': { labelKey: 'auth.forgotPassword', IconComponent: AccountCircleIcon },
  '/reset-password': { labelKey: 'auth.resetPassword', IconComponent: AccountCircleIcon },
  '/preferences': { labelKey: 'preferences.title', IconComponent: SettingsIcon },
} as const;

/**
 * Componente de breadcrumbs optimizado con React.memo y hooks memoizados
 * Proporciona navegación intuitiva y accesible con soporte para internacionalización
 */
const AppBreadcrumbs = memo<BreadcrumbsProps>(
  ({
    customItems,
    showIcons = true,
    compact = false,
    maxItems = 4,
    onNavigate,
    className,
    separator = <NavigateNextIcon fontSize="small" />,
  }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const { t } = useTranslation();

    // Función memoizada para manejar navegación
    const handleBreadcrumbClick = useCallback(
      (path: string) => {
        if (onNavigate) {
          onNavigate(path);
        } else {
          navigate(path);
        }
      },
      [navigate, onNavigate],
    );

    // Generar breadcrumbs basados en la ruta actual - memoizado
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
          label: t('breadcrumbs.home', 'Inicio'),
          path: '/',
          icon: showIcons ? <HomeIcon /> : undefined,
        });
      }

      // Construir breadcrumbs para cada segmento
      let currentPath = '';
      pathSegments.forEach((segment, index) => {
        currentPath += `/${segment}`;

        const config = routeConfigMap[currentPath as keyof typeof routeConfigMap];
        const isLast = index === pathSegments.length - 1;

        if (config) {
          const IconComponent = config.IconComponent;
          items.push({
            label: t(config.labelKey),
            path: isLast ? undefined : currentPath,
            icon: showIcons ? <IconComponent /> : undefined,
            disabled: isLast,
          });
        } else {
          // Fallback para rutas no configuradas
          items.push({
            label: segment.charAt(0).toUpperCase() + segment.slice(1),
            path: isLast ? undefined : currentPath,
            disabled: isLast,
          });
        }
      });

      return items;
    }, [location.pathname, customItems, showIcons, t]);

    // Estilos memoizados para el contenedor
    const containerStyles = useMemo(
      () => ({
        py: compact ? 1 : 1.5,
        px: { xs: 0, sm: 0 },
        borderBottom: '1px solid',
        borderBottomColor: 'divider',
        backgroundColor: 'background.paper',
        ...(className && { className }),
      }),
      [compact, className],
    );

    // Estilos memoizados para los breadcrumbs
    const breadcrumbStyles = useMemo(
      () => ({
        '& .MuiBreadcrumbs-separator': {
          color: 'text.secondary',
          mx: compact ? 0.5 : 1,
        },
      }),
      [compact],
    );

    // No mostrar breadcrumbs si solo hay un elemento y es la página de inicio
    if (breadcrumbItems.length <= 1 && location.pathname === '/') {
      return null;
    }

    return (
      <Box
        component="nav"
        aria-label={t('breadcrumbs.navigation', 'Navegación de migas de pan')}
        sx={containerStyles}
      >
        <Breadcrumbs
          separator={separator}
          maxItems={maxItems}
          aria-label={t('breadcrumbs.navigation', 'Navegación de migas de pan')}
          sx={breadcrumbStyles}
        >
          {breadcrumbItems.map((item, index) => {
            const isLast = index === breadcrumbItems.length - 1;
            const itemKey = item.path ?? `breadcrumb-${item.label}-${index}`;

            // Renderizar icono correctamente (MUI icons son memo components)
            // El icono puede ser un ReactElement o un ComponentType
            const iconElement = item.icon;

            if (isLast || item.disabled || !item.path) {
              // Elemento actual (no clickeable) - Memoizado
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
                        size: 'small' as const,
                        variant: 'outlined' as const,
                        icon: iconElement,
                        sx: { fontWeight: 'medium' },
                      }
                    : {
                        variant: 'body2' as const,
                        color: 'text.primary',
                        fontWeight: 'medium',
                        sx: { display: 'flex', alignItems: 'center', gap: 0.5 },
                      })}
                >
                  {!compact && (
                    <>
                      {iconElement}
                      {item.label}
                    </>
                  )}
                </Box>
              );
            }

            // Elemento navegable (clickeable) - Memoizado
            return (
              <Link
                key={itemKey}
                component={RouterLink}
                to={item.path}
                onClick={(e: MouseEvent) => {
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
                aria-label={t('breadcrumbs.navigateTo', 'Navegar a {{page}}', {
                  page: item.label,
                })}
              >
                {iconElement}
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

export { AppBreadcrumbs };
