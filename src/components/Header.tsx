import BarChartIcon from '@mui/icons-material/BarChart';
import ChecklistIcon from '@mui/icons-material/Checklist';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import HelpIcon from '@mui/icons-material/Help';
import HistoryIcon from '@mui/icons-material/History';
import HomeIcon from '@mui/icons-material/Home';
import InfoIcon from '@mui/icons-material/Info';
import LightModeIcon from '@mui/icons-material/LightMode';
import LoginIcon from '@mui/icons-material/Login';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import PersonIcon from '@mui/icons-material/Person';
import SettingsIcon from '@mui/icons-material/Settings';
import TextDecreaseIcon from '@mui/icons-material/TextDecrease';
import TextIncreaseIcon from '@mui/icons-material/TextIncrease';
import AppBar from '@mui/material/AppBar';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Drawer from '@mui/material/Drawer';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import MenuItem from '@mui/material/MenuItem';
import type { SelectChangeEvent } from '@mui/material/Select';
import Select from '@mui/material/Select';
import { useTheme } from '@mui/material/styles';
import Switch from '@mui/material/Switch';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { memo, useCallback, useMemo, useState, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';

import { useRoutePreload } from '@/hooks/useRoutePreload';
import { useAuthStore } from '@/store/authStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import type { Language } from '@/types/common.types';

// Constants memoizados
const LANGUAGE_OPTIONS = [
  { code: 'es' as Language, label: 'Español', icon: '/icons/flags/es.svg' },
  { code: 'en' as Language, label: 'English', icon: '/icons/flags/en.svg' },
] as const;

const MENU_ICON_MAP = {
  home: HomeIcon,
  analytics: BarChartIcon,
  wcag: ChecklistIcon,
  preferences: PersonIcon,
  settings: SettingsIcon,
  history: HistoryIcon,
  info: InfoIcon,
  help: HelpIcon,
} as const;

interface HeaderProps {
  /**
   * Mostrar en modo compacto (sin texto en botones)
   * @default false
   */
  compact?: boolean;
  /**
   * Ocultar selector de idioma
   * @default false
   */
  hideLanguageSelector?: boolean;
  /**
   * Ocultar controles de accesibilidad (font size)
   * @default false
   */
  hideAccessibilityControls?: boolean;
  /**
   * Ocultar switch de tema
   * @default false
   */
  hideThemeSwitch?: boolean;
  /**
   * Menú items personalizados (sobrescribe el menú por defecto)
   */
  customMenuItems?: Array<{
    key: string;
    path: string;
    icon: ComponentType;
    label: string;
    requiresAuth?: boolean;
  }>;
  /**
   * Callback ejecutado al cambiar idioma
   */
  onLanguageChange?: (language: Language) => void;
  /**
   * Callback ejecutado al cambiar tema
   */
  onThemeChange?: (theme: 'light' | 'dark') => void;
  /**
   * Clase CSS personalizada
   */
  className?: string;
}

/**
 * Header optimizado de la aplicación
 * Proporciona navegación principal, controles de tema/idioma y autenticación
 */
const Header = memo<HeaderProps>(
  ({
    compact = false,
    hideLanguageSelector = false,
    hideAccessibilityControls = false,
    hideThemeSwitch = false,
    customMenuItems,
    onLanguageChange,
    onThemeChange,
    className,
  }) => {
    const { t, i18n } = useTranslation();
    const { isAuthenticated, user, logout } = useAuthStore();
    const { userPreferences, updateMultiplePreferences } = usePreferencesStore();
    const navigate = useNavigate();
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const [drawerOpen, setDrawerOpen] = useState(false);

    // Función de logout que maneja el evento
    const handleLogout = useCallback(async () => {
      await logout();
      navigate('/login');
    }, [logout, navigate]);

    // Hook para preloading de rutas
    const { createPreloadOnHover } = useRoutePreload();

    // Para usuarios no autenticados, también usamos el store global
    // Esto asegura que AppWithProviders vea los cambios
    const language = userPreferences.language as Language;
    const visual_theme = userPreferences.visualTheme as 'light' | 'dark';

    // Callback memoizado para cambio de idioma
    const handleLanguageChange = useCallback(
      (event: SelectChangeEvent<Language>) => {
        const newLang = event.target.value as Language;
        i18n.changeLanguage(newLang);

        // Siempre actualizar el store global para que AppWithProviders vea los cambios
        updateMultiplePreferences({ language: newLang });

        onLanguageChange?.(newLang);
      },
      [i18n, updateMultiplePreferences, onLanguageChange],
    );

    // Callback memoizado para cambio de tema
    const toggleTheme = useCallback(() => {
      const newTheme = visual_theme === 'dark' ? 'light' : 'dark';

      // Siempre actualizar el store global para que AppWithProviders vea los cambios
      updateMultiplePreferences({ visualTheme: newTheme });

      onThemeChange?.(newTheme);
    }, [visual_theme, updateMultiplePreferences, onThemeChange]);

    // Callbacks para cambio de tamaño de fuente
    const handleIncreaseFontSize = useCallback(() => {
      const currentSize = userPreferences.fontSize;
      const newSize = Math.min(currentSize + 1, 24); // Límite máximo
      // Siempre actualizar el store global para que AppWithProviders vea los cambios
      updateMultiplePreferences({ fontSize: newSize });
    }, [updateMultiplePreferences, userPreferences.fontSize]);

    const handleDecreaseFontSize = useCallback(() => {
      const currentSize = userPreferences.fontSize;
      const newSize = Math.max(currentSize - 1, 10); // Límite mínimo
      // Siempre actualizar el store global para que AppWithProviders vea los cambios
      updateMultiplePreferences({ fontSize: newSize });
    }, [updateMultiplePreferences, userPreferences.fontSize]);

    // Callback memoizado para toggle del drawer
    const toggleDrawer = useCallback(() => setDrawerOpen(prev => !prev), []);

    // Items de menú memoizados con soporte para customización
    const menuItems = useMemo(() => {
      if (customMenuItems) {
        return customMenuItems.filter(item => !item.requiresAuth || isAuthenticated);
      }

      const defaultItems = [
        { key: 'home', path: '/', requiresAuth: false, icon: HomeIcon, label: 'Inicio' },
        {
          key: 'analytics',
          path: '/analytics',
          requiresAuth: false,
          icon: BarChartIcon,
          label: 'Analytics',
        },
        { key: 'wcag', path: '/wcag', requiresAuth: false, icon: ChecklistIcon, label: 'WCAG' },
        {
          key: 'preferences',
          path: '/preferences',
          requiresAuth: false,
          icon: PersonIcon,
          label: 'Preferencias',
        },
        {
          key: 'settings',
          path: '/settings',
          requiresAuth: false,
          icon: SettingsIcon,
          label: 'Settings',
        },
        {
          key: 'history',
          path: '/history',
          requiresAuth: false,
          icon: HistoryIcon,
          label: 'History',
        },
        { key: 'info', path: '/info', requiresAuth: false, icon: InfoIcon, label: 'Info' },
        { key: 'help', path: '/help', requiresAuth: false, icon: HelpIcon, label: 'Help' },
      ];

      return defaultItems.filter(item => !item.requiresAuth || isAuthenticated);
    }, [customMenuItems, isAuthenticated]);

    // Renderización del selector de idioma memoizado
    const renderLanguageSelector = useMemo(() => {
      if (hideLanguageSelector) return null;

      return (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Select
            labelId="language-label"
            id="language-select"
            value={language}
            onChange={handleLanguageChange}
            size="small"
            variant="outlined"
            aria-label={t('header.languageSelector')}
            inputProps={{ 'aria-label': t('header.languageSelector') }}
            sx={{
              color: 'text.primary',
              backgroundColor: 'background.paper',
              borderColor: 'divider',
              '& fieldset': { borderColor: 'divider' },
              '&:hover fieldset': { borderColor: 'primary.main' },
              '&.Mui-focused fieldset': { borderColor: 'primary.main' },
            }}
          >
            {LANGUAGE_OPTIONS.map(lang => (
              <MenuItem key={lang.code} value={lang.code}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Box
                    component="img"
                    src={lang.icon}
                    alt={t(`languages.${lang.code}`)}
                    width={24}
                    height={16}
                    sx={{ borderRadius: '2px' }}
                  />
                  {t(`languages.${lang.code}`)}
                </Box>
              </MenuItem>
            ))}
          </Select>
        </Box>
      );
    }, [hideLanguageSelector, language, handleLanguageChange, t]);

    // Renderización de controles memoizado
    const renderControls = useMemo(
      () => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          {!isMobile && renderLanguageSelector}

          {!hideThemeSwitch && (
            <FormControlLabel
              control={
                <Switch checked={visual_theme === 'dark'} onChange={toggleTheme} color="default" />
              }
              label={
                visual_theme === 'dark' ? (
                  <DarkModeIcon sx={{ color: 'white' }} />
                ) : (
                  <LightModeIcon sx={{ color: 'white' }} />
                )
              }
              labelPlacement="start"
              sx={{ color: 'white', ml: 1 }}
            />
          )}

          {!hideAccessibilityControls && (
            <>
              <Tooltip title={t('accessibility.increaseFont')}>
                <IconButton
                  onClick={handleIncreaseFontSize}
                  sx={{ color: '#fff' }}
                  aria-label={t('accessibility.increaseFont')}
                >
                  <TextIncreaseIcon />
                </IconButton>
              </Tooltip>

              <Tooltip title={t('accessibility.decreaseFont')}>
                <IconButton
                  onClick={handleDecreaseFontSize}
                  sx={{ color: '#fff' }}
                  aria-label={t('accessibility.decreaseFont')}
                >
                  <TextDecreaseIcon />
                </IconButton>
              </Tooltip>
            </>
          )}

          {isAuthenticated && user ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
              {/* Chip con nickname del usuario */}
              {!isMobile && (
                <Chip
                  avatar={
                    <Avatar
                      sx={{
                        bgcolor: 'primary.light',
                        color: 'primary.contrastText',
                        width: 32,
                        height: 32,
                      }}
                    >
                      {user.nickname?.charAt(0).toUpperCase() ||
                        user.email?.charAt(0).toUpperCase()}
                    </Avatar>
                  }
                  label={user.nickname || user.name || user.email}
                  variant="outlined"
                  sx={{
                    color: 'white',
                    borderColor: 'rgba(255, 255, 255, 0.5)',
                    '& .MuiChip-label': {
                      fontWeight: 500,
                    },
                  }}
                />
              )}

              {/* Botón de logout elegante */}
              <Tooltip title={t('header.logout')}>
                <Button
                  color="inherit"
                  onClick={handleLogout}
                  startIcon={<LogoutIcon />}
                  variant="outlined"
                  sx={{
                    borderColor: 'rgba(255, 255, 255, 0.5)',
                    '&:hover': {
                      borderColor: 'white',
                      backgroundColor: 'rgba(255, 255, 255, 0.1)',
                    },
                  }}
                >
                  {!compact && !isMobile && t('header.logout')}
                </Button>
              </Tooltip>
            </Box>
          ) : (
            <Button
              color="inherit"
              onClick={() => navigate('/login')}
              startIcon={<LoginIcon />}
              variant="outlined"
              sx={{
                borderColor: 'rgba(255, 255, 255, 0.5)',
                '&:hover': {
                  borderColor: 'white',
                  backgroundColor: 'rgba(255, 255, 255, 0.1)',
                },
              }}
              {...createPreloadOnHover('/login')}
            >
              {!compact && !isMobile && t('header.login')}
            </Button>
          )}
        </Box>
      ),
      [
        isMobile,
        renderLanguageSelector,
        hideThemeSwitch,
        visual_theme,
        toggleTheme,
        hideAccessibilityControls,
        handleIncreaseFontSize,
        handleDecreaseFontSize,
        isAuthenticated,
        user,
        handleLogout,
        navigate,
        createPreloadOnHover,
        compact,
        t,
      ],
    );

    // Renderización de botones de menú memoizado
    const renderMenuButtons = useMemo(
      () => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {menuItems.map(item => {
            const IconComponent = customMenuItems
              ? item.icon
              : MENU_ICON_MAP[item.key as keyof typeof MENU_ICON_MAP];

            if (!IconComponent) return null;

            return (
              <Tooltip key={item.key} title={customMenuItems ? item.label : t(`menu.${item.key}`)}>
                <IconButton
                  color="inherit"
                  onClick={() => navigate(item.path)}
                  {...createPreloadOnHover(item.path)}
                >
                  <IconComponent />
                </IconButton>
              </Tooltip>
            );
          })}
        </Box>
      ),
      [menuItems, customMenuItems, navigate, createPreloadOnHover, t],
    );

    return (
      <>
        <AppBar position="fixed" className={className}>
          <Toolbar
            aria-label={t('header.nav')}
            sx={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}
          >
            <Box display="flex" alignItems="center" gap={2} flexGrow={1}>
              {isMobile && (
                <IconButton color="inherit" onClick={toggleDrawer} aria-label={t('header.menu')}>
                  <MenuIcon />
                </IconButton>
              )}
              <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
                <Typography variant="h6" noWrap component="div">
                  ♿ {!compact && !isMobile && t('appName')}
                </Typography>
              </Link>
            </Box>

            {!isMobile && renderMenuButtons}
            {renderControls}
          </Toolbar>
        </AppBar>

        <Drawer
          anchor="left"
          open={drawerOpen}
          onClose={toggleDrawer}
          aria-label={t('header.drawerMenu')}
        >
          <Box sx={{ width: 250, mt: 2 }}>
            <List>
              {menuItems.map(item => {
                const IconComponent = customMenuItems
                  ? item.icon
                  : MENU_ICON_MAP[item.key as keyof typeof MENU_ICON_MAP];

                if (!IconComponent) return null;

                return (
                  <ListItemButton
                    key={item.key}
                    onClick={() => {
                      navigate(item.path);
                      toggleDrawer();
                    }}
                    {...createPreloadOnHover(item.path)}
                  >
                    <ListItemIcon>
                      <IconComponent />
                    </ListItemIcon>
                    <ListItemText primary={customMenuItems ? item.label : t(`menu.${item.key}`)} />
                  </ListItemButton>
                );
              })}
              {isMobile && !hideLanguageSelector && (
                <ListItemButton>
                  <ListItemText primary={renderLanguageSelector} />
                </ListItemButton>
              )}
            </List>
          </Box>
        </Drawer>
      </>
    );
  },
);

Header.displayName = 'Header';

export { Header };
