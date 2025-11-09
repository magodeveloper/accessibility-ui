/**
 * @fileoverview Header con navegación, autenticación, i18n y controles de accesibilidad
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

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

const LANGUAGE_OPTIONS = [
  { code: 'es' as Language, label: 'Español', icon: '/icons/flags/es.svg' },
  { code: 'en' as Language, label: 'English', icon: '/icons/flags/en.svg' },
] as const;

const MENU_ICON_MAP = {
  home: HomeIcon,
  analysis: BarChartIcon,
  wcag: ChecklistIcon,
  history: HistoryIcon,
  info: InfoIcon,
  help: HelpIcon,
  preferences: PersonIcon,
} as const;

interface HeaderProps {
  compact?: boolean;
  hideLanguageSelector?: boolean;
  hideAccessibilityControls?: boolean;
  hideThemeSwitch?: boolean;
  customMenuItems?: Array<{
    key: string;
    path: string;
    icon: ComponentType;
    label: string;
    requiresAuth?: boolean;
  }>;
  onLanguageChange?: (language: Language) => void;
  onThemeChange?: (theme: 'light' | 'dark') => void;
  className?: string;
}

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

    const handleLogout = useCallback(async () => {
      await logout();
      navigate('/login');
    }, [logout, navigate]);

    const { createPreloadOnHover } = useRoutePreload();

    const language = userPreferences.language as Language;
    const visual_theme = userPreferences.visualTheme as 'light' | 'dark';

    const handleLanguageChange = useCallback(
      (event: SelectChangeEvent<Language>) => {
        const newLang = event.target.value as Language;
        i18n.changeLanguage(newLang);
        updateMultiplePreferences({ language: newLang });
        onLanguageChange?.(newLang);
      },
      [i18n, updateMultiplePreferences, onLanguageChange],
    );

    const toggleTheme = useCallback(() => {
      const newTheme = visual_theme === 'dark' ? 'light' : 'dark';
      updateMultiplePreferences({ visualTheme: newTheme });
      onThemeChange?.(newTheme);
    }, [visual_theme, updateMultiplePreferences, onThemeChange]);

    const handleIncreaseFontSize = useCallback(() => {
      const currentSize = userPreferences.fontSize;
      const newSize = Math.min(currentSize + 1, 24);
      updateMultiplePreferences({ fontSize: newSize });
    }, [updateMultiplePreferences, userPreferences.fontSize]);

    const handleDecreaseFontSize = useCallback(() => {
      const currentSize = userPreferences.fontSize;
      const newSize = Math.max(currentSize - 1, 10);
      updateMultiplePreferences({ fontSize: newSize });
    }, [updateMultiplePreferences, userPreferences.fontSize]);

    const toggleDrawer = useCallback(() => setDrawerOpen(prev => !prev), []);

    const menuItems = useMemo(() => {
      if (customMenuItems) {
        return customMenuItems.filter(item => !item.requiresAuth || isAuthenticated);
      }

      const defaultItems = [
        { key: 'home', path: '/dashboard', requiresAuth: false, icon: HomeIcon },
        {
          key: 'analysis',
          path: '/analysis',
          requiresAuth: false,
          icon: BarChartIcon,
        },
        { key: 'wcag', path: '/wcag', requiresAuth: false, icon: ChecklistIcon },
        {
          key: 'history',
          path: '/history',
          requiresAuth: true,
          icon: HistoryIcon,
        },
        { key: 'info', path: '/info', requiresAuth: false, icon: InfoIcon },
        { key: 'help', path: '/help', requiresAuth: false, icon: HelpIcon },
        {
          key: 'preferences',
          path: '/preferences',
          requiresAuth: true,
          icon: PersonIcon,
        },
      ];

      return defaultItems.filter(item => !item.requiresAuth || isAuthenticated);
    }, [customMenuItems, isAuthenticated]);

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
                <Tooltip title={t('header.goToPreferences') || t('preferences.title')}>
                  <Chip
                    component={Link}
                    to="/preferences"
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
                    clickable
                    sx={{
                      color: 'white',
                      borderColor: 'rgba(255, 255, 255, 0.5)',
                      cursor: 'pointer',
                      textDecoration: 'none',
                      '& .MuiChip-label': {
                        fontWeight: 500,
                      },
                      '&:hover': {
                        borderColor: 'white',
                        backgroundColor: 'rgba(255, 255, 255, 0.1)',
                      },
                    }}
                    {...createPreloadOnHover('/preferences')}
                  />
                </Tooltip>
              )}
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
              component={Link}
              to="/login"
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
        createPreloadOnHover,
        compact,
        t,
      ],
    );

    const renderMenuButtons = useMemo(
      () => (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {menuItems.map(item => {
            const IconComponent = customMenuItems
              ? item.icon
              : MENU_ICON_MAP[item.key as keyof typeof MENU_ICON_MAP];

            if (!IconComponent) return null;

            const tooltipTitle =
              customMenuItems && 'label' in item ? item.label : t(`menu.${item.key}`);

            return (
              <Tooltip key={item.key} title={tooltipTitle}>
                <IconButton
                  color="inherit"
                  component={Link}
                  to={item.path}
                  {...createPreloadOnHover(item.path)}
                >
                  <IconComponent />
                </IconButton>
              </Tooltip>
            );
          })}
        </Box>
      ),
      [menuItems, customMenuItems, createPreloadOnHover, t],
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
              <Link to="/dashboard" style={{ textDecoration: 'none', color: 'inherit' }}>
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

                const listItemLabel =
                  customMenuItems && 'label' in item ? item.label : t(`menu.${item.key}`);

                return (
                  <ListItemButton
                    key={item.key}
                    component={Link}
                    to={item.path}
                    onClick={toggleDrawer}
                    {...createPreloadOnHover(item.path)}
                  >
                    <ListItemIcon>
                      <IconComponent />
                    </ListItemIcon>
                    <ListItemText primary={listItemLabel} />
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
