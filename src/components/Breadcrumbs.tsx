/**
 * @fileoverview Componente de breadcrumbs (migas de pan) elegante y accesible
 * @module components/Breadcrumbs
 * @description
 * Componente React altamente optimizado que proporciona navegación por breadcrumbs
 * con soporte completo para internacionalización, accesibilidad ARIA, personalización
 * avanzada y diseño responsive. Integrado con react-router y Material-UI.
 *
 * @version 2.0.0
 * @since 1.0.0
 *
 * @author AccessibilityApp Team
 *
 * @features
 * **Navegación Inteligente:**
 * - Generación automática desde pathname
 * - Breadcrumbs personalizados via props
 * - Colapso automático con maxItems
 * - Última ruta deshabilitada (UX estándar)
 *
 * **Diseño Profesional:**
 * - Modo normal con tipografía elegante
 * - Modo compacto con chips para móviles
 * - Iconos Material-UI por ruta
 * - Separadores personalizables
 * - Estilos hover/focus refinados
 *
 * **Accesibilidad ARIA:**
 * - aria-label en navegación y links
 * - Focus visible con outline
 * - Estructura semántica (nav, link)
 * - Teclado totalmente funcional
 *
 * **Optimización de Rendimiento:**
 * - React.memo para prevenir re-renders
 * - useMemo para cálculos costosos
 * - useCallback para handlers estables
 * - Lazy evaluation de estilos
 *
 * **Internacionalización:**
 * - Todos los labels traducibles
 * - Soporte ES/EN completo
 * - Fallback para rutas no configuradas
 * - aria-label internacionalizados
 *
 * @architecture
 * ```
 * AppBreadcrumbs (React.memo)
 * ├── Props Processing
 * │   ├── customItems (override automático)
 * │   ├── showIcons (toggle iconos)
 * │   ├── compact (modo responsive)
 * │   └── maxItems (colapso automático)
 * ├── Route Configuration
 * │   ├── routeConfigMap (13 rutas)
 * │   ├── Icon mapping (Material-UI)
 * │   └── i18n keys
 * ├── Breadcrumb Generation (useMemo)
 * │   ├── Parse pathname
 * │   ├── Build item chain
 * │   ├── Apply config
 * │   └── Add Home if needed
 * ├── Rendering Strategy
 * │   ├── Normal: Typography + Link
 * │   ├── Compact: Chip components
 * │   ├── Last: Disabled state
 * │   └── Others: Clickable links
 * └── Styles (useMemo)
 *     ├── Container (Box)
 *     ├── Breadcrumbs (MUI)
 *     └── Items (Link/Typography)
 *
 * @props BreadcrumbsProps
 * @property {BreadcrumbItem[]} [customItems] - Breadcrumbs personalizados (override)
 * @property {boolean} [showIcons=true] - Mostrar iconos en breadcrumbs
 * @property {boolean} [compact=false] - Modo compacto con Chips (móvil)
 * @property {number} [maxItems=4] - Máximo antes de colapsar
 * @property {Function} [onNavigate] - Callback de navegación personalizado
 * @property {string} [className] - Clase CSS del contenedor
 * @property {ReactNode} [separator] - Separador personalizado (default: NavigateNextIcon)
 *
 * @routes Rutas configuradas (routeConfigMap)
 * | Ruta | Label Key | Icon |
 * |------|-----------|------|
 * | / | dashboard.title | DashboardIcon |
 * | /home | home.title | HomeIcon |
 * | /dashboard | dashboard.title | DashboardIcon |
 * | /analysis | analysis.title | BarChartIcon |
 * | /settings | settings.title | SettingsIcon |
 * | /history | history.title | HistoryIcon |
 * | /help | help.title | HelpIcon |
 * | /info | info.title | InfoIcon |
 * | /wcag | wcag.title | ChecklistIcon |
 * | /login | auth.login | LoginIcon |
 * | /register | auth.register | PersonAddIcon |
 * | /forgot-password | auth.forgotPassword | AccountCircleIcon |
 * | /reset-password | auth.resetPassword | AccountCircleIcon |
 * | /preferences | preferences.title | SettingsIcon |
 *
 * @i18n Traducciones requeridas
 * **breadcrumbs.home** - Label para breadcrumb Home (default: "Inicio")
 * **breadcrumbs.navigation** - Aria-label para navegación (default: "Navegación de migas de pan")
 * **breadcrumbs.navigateTo** - Template para aria-label (default: "Navegar a {{page}}")
 *
 * Además, se requieren todas las traducciones de labels de rutas:
 * - dashboard.title, home.title, analysis.title, settings.title, etc.
 *
 * @styling Tokens de diseño
 * **Container (Box):**
 * - py: 0.5 (compact) | 1 (normal) - Espaciado vertical
 * - px: { xs: 2, sm: 4 } - Espaciado horizontal responsive
 * - borderBottom: 1px solid divider - Separador inferior
 * - backgroundColor: background.paper - Fondo del tema
 *
 * **Separator:**
 * - color: text.secondary - Color atenuado
 * - mx: 0.5 (compact) | 1 (normal) - Margen horizontal
 *
 * **Link (navegable):**
 * - color: primary.main - Color del tema
 * - textDecoration: none - Sin subrayado base
 * - hover: textDecoration underline, color primary.dark
 * - focus: outline 2px solid primary.main, offset 2px, radius 4px
 * - display: flex, alignItems: center, gap: 0.5
 *
 * **Typography (actual):**
 * - variant: body2 - Tamaño consistente
 * - color: text.primary - Color principal
 * - fontWeight: medium - Énfasis en ruta actual
 *
 * **Chip (compact mode):**
 * - size: small - Tamaño compacto
 * - variant: outlined - Estilo con borde
 * - fontWeight: medium - Legibilidad
 *
 * @accessibility
 * - Navegación con etiqueta aria-label
 * - Links con aria-label descriptivos
 * - Focus visible con outline
 * - Estructura semántica HTML5
 * - Soporte completo para teclado
 * - Última ruta no es link (disabled)
 *
 * @performance
 * - React.memo previene re-renders innecesarios
 * - useMemo cachea breadcrumbItems (deps: pathname, customItems, showIcons, t)
 * - useMemo cachea estilos (deps: compact, className)
 * - useCallback estabiliza handleBreadcrumbClick
 * - Early return si solo hay 1 item en root
 *
 * @notes
 * - Los breadcrumbs NO se muestran en la página raíz (/) si solo hay 1 item
 * - La última ruta siempre está deshabilitada (no es clickeable)
 * - customItems sobrescribe la generación automática completamente
 * - Rutas no configuradas usan capitalización del segmento como fallback
 * - Los iconos son componentes memoizados de Material-UI (eficientes)
 * - El separador por defecto es NavigateNextIcon pero es personalizable
 * - El modo compact usa Chips en lugar de Typography
 *
 */

import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import AssessmentIcon from '@mui/icons-material/Assessment';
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
  '/dashboard': { labelKey: 'dashboard.title', IconComponent: DashboardIcon },
  '/analysis': { labelKey: 'analysis.title', IconComponent: BarChartIcon },
  '/analysis/results': { labelKey: 'analysis.results.title', IconComponent: AssessmentIcon },
  '/history': { labelKey: 'history.title', IconComponent: HistoryIcon },
  '/help': { labelKey: 'help.title', IconComponent: HelpIcon },
  '/info': { labelKey: 'info.title', IconComponent: InfoIcon },
  '/wcag': { labelKey: 'wcag.title', IconComponent: ChecklistIcon },
  '/login': { labelKey: 'auth.login', IconComponent: LoginIcon },
  '/register': { labelKey: 'auth.register', IconComponent: PersonAddIcon },
  '/forgotpassword': { labelKey: 'auth.forgotPassword', IconComponent: AccountCircleIcon },
  '/resetpassword': { labelKey: 'auth.resetPassword', IconComponent: AccountCircleIcon },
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

      const pathSegments = location.pathname.split('/').filter(Boolean);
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
      for (const [index, segment] of pathSegments.entries()) {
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
      }

      return items;
    }, [location.pathname, customItems, showIcons, t]);

    // Estilos memoizados para el contenedor con diseño profesional y elegante
    const containerStyles = useMemo(
      () => ({
        py: compact ? 0.5 : 1.5,
        px: { xs: 2, sm: 4 },
        borderBottom: '1px solid',
        borderBottomColor: 'divider',
        backgroundColor: 'background.paper',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
        transition: 'box-shadow 0.2s ease-in-out',
        '&:hover': {
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)',
        },
        ...(className && { className }),
      }),
      [compact, className],
    );

    // Estilos memoizados para los breadcrumbs con efectos elegantes
    const breadcrumbStyles = useMemo(
      () => ({
        '& .MuiBreadcrumbs-separator': {
          color: 'text.secondary',
          mx: compact ? 0.5 : 1,
          opacity: 0.7,
          transition: 'opacity 0.2s',
        },
        '& .MuiBreadcrumbs-li': {
          transition: 'transform 0.2s ease-in-out',
        },
        '&:hover .MuiBreadcrumbs-separator': {
          opacity: 1,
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
              // Elemento actual (no clickeable) con estilo elegante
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
                        variant: 'filled' as const,
                        icon: iconElement,
                        sx: {
                          fontWeight: 'medium',
                          backgroundColor: 'primary.main',
                          color: 'primary.contrastText',
                          boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                          '& .MuiChip-label': {
                            px: 1.5,
                          },
                        },
                      }
                    : {
                        variant: 'body2' as const,
                        color: 'text.primary',
                        fontWeight: 600,
                        sx: {
                          display: 'flex',
                          alignItems: 'center',
                          gap: 0.5,
                          px: 0.5,
                          py: 0.25,
                          borderRadius: 1,
                          backgroundColor: 'action.selected',
                        },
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

            // Elemento navegable (clickeable) con estilo elegante y profesional
            return (
              <Link
                key={itemKey}
                component={RouterLink}
                to={item.path}
                onClick={(e: MouseEvent) => {
                  e.preventDefault();
                  handleBreadcrumbClick(item.path!);
                }}
                aria-label={t('breadcrumbs.navigateTo', { page: item.label })}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 0.5,
                  color: 'primary.main',
                  textDecoration: 'none',
                  position: 'relative',
                  transition: 'all 0.2s ease-in-out',
                  borderRadius: 1,
                  px: 0.5,
                  py: 0.25,
                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: 0,
                    left: '50%',
                    transform: 'translateX(-50%) scaleX(0)',
                    width: '100%',
                    height: '2px',
                    backgroundColor: 'primary.main',
                    transition: 'transform 0.2s ease-in-out',
                  },
                  '&:hover': {
                    color: 'primary.dark',
                    backgroundColor: 'action.hover',
                    transform: 'translateY(-1px)',
                    '&::after': {
                      transform: 'translateX(-50%) scaleX(1)',
                    },
                  },
                  '&:focus': {
                    outline: '2px solid',
                    outlineColor: 'primary.main',
                    outlineOffset: '2px',
                    borderRadius: '4px',
                    backgroundColor: 'action.selected',
                  },
                  '&:active': {
                    transform: 'translateY(0)',
                  },
                }}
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
