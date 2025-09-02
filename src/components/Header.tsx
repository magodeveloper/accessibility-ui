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
import SettingsIcon from '@mui/icons-material/Settings';
import TextDecreaseIcon from '@mui/icons-material/TextDecrease';
import TextIncreaseIcon from '@mui/icons-material/TextIncrease';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import FormControlLabel from '@mui/material/FormControlLabel';
import IconButton from '@mui/material/IconButton';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import type { SelectChangeEvent } from '@mui/material/Select';
import { useTheme } from '@mui/material/styles';
import Switch from '@mui/material/Switch';
import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useState, useMemo, useCallback, memo } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link } from 'react-router-dom';

import { useNotify } from '@/hooks/useNotify';
import { usePreferences } from '@/hooks/usePreferences';
import { useRoutePreload } from '@/hooks/useRoutePreload';
import { useUsers } from '@/hooks/useUsers';
import type { Language } from '@/types/common.types';

const languageOptions = [
  { code: 'es', label: 'Español', icon: '/icons/flags/es.svg' },
  { code: 'en', label: 'English', icon: '/icons/flags/en.svg' },
];

export const Header = memo(() => {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, logout } = useUsers();
  const navigate = useNavigate();
  const theme = useTheme();
  const notify = useNotify();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Hook para preloading de rutas
  const { createPreloadOnHover } = useRoutePreload();

  const { language, visual_theme, setLanguage, setTheme, increaseFontSize, decreaseFontSize } =
    usePreferences();

  // Memoización de las funciones de callback para evitar re-renders innecesarios
  const handleLanguageChange = useCallback(
    (event: SelectChangeEvent<Language>) => {
      const newLang = event.target.value as Language;
      i18n.changeLanguage(newLang);
      setLanguage(newLang);

      notify.showSuccess(
        t('header.languageChanged'),
        t('header.languageChangedTo', { language: t(`languages.${newLang}`) }),
      );
    },
    [i18n, setLanguage, notify, t],
  );

  const toggleTheme = useCallback(() => {
    const newTheme = visual_theme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);

    notify.showInfo(
      t('header.themeChanged'),
      t('header.themeChangedTo', { theme: t(`themes.${newTheme}`) }),
    );
  }, [visual_theme, setTheme, notify, t]);

  const toggleDrawer = useCallback(() => setDrawerOpen(prev => !prev), []);

  // Memoización de menuItems que depende de isAuthenticated
  const menuItems = useMemo(() => {
    return isAuthenticated
      ? ['home', 'analytics', 'wcag', 'settings', 'history', 'info', 'help']
      : ['home', 'analytics', 'wcag', 'info', 'help'];
  }, [isAuthenticated]);

  const renderLanguageSelector = (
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
        {languageOptions.map(lang => (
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

  const renderControls = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {!isMobile && renderLanguageSelector}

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

      <Tooltip title={t('accessibility.increaseFont')}>
        <IconButton
          onClick={increaseFontSize}
          sx={{ color: '#fff' }}
          aria-label={t('accessibility.increaseFont')}
        >
          <TextIncreaseIcon />
        </IconButton>
      </Tooltip>

      <Tooltip title={t('accessibility.decreaseFont')}>
        <IconButton
          onClick={decreaseFontSize}
          sx={{ color: '#fff' }}
          aria-label={t('accessibility.decreaseFont')}
        >
          <TextDecreaseIcon />
        </IconButton>
      </Tooltip>

      {isAuthenticated ? (
        <Button color="inherit" onClick={logout} startIcon={<LogoutIcon />}>
          {!isMobile && t('header.logout')}
        </Button>
      ) : (
        <Button
          color="inherit"
          onClick={() => navigate('/login')}
          startIcon={<LoginIcon />}
          {...createPreloadOnHover('/login')}
        >
          {!isMobile && t('header.login')}
        </Button>
      )}
    </Box>
  );

  const renderMenuButtons = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {menuItems.map(key => (
        <Tooltip key={key} title={t(`menu.${key}`)}>
          <IconButton
            color="inherit"
            onClick={() => navigate(`/${key}`)}
            {...createPreloadOnHover(`/${key}`)}
          >
            {
              {
                home: <HomeIcon />,
                analytics: <BarChartIcon />,
                wcag: <ChecklistIcon />,
                settings: <SettingsIcon />,
                history: <HistoryIcon />,
                info: <InfoIcon />,
                help: <HelpIcon />,
              }[key]
            }
          </IconButton>
        </Tooltip>
      ))}
    </Box>
  );

  return (
    <>
      <AppBar position="fixed">
        <Toolbar
          role="navigation"
          aria-label={t('header.nav')}
          sx={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}
        >
          <Box display="flex" alignItems="center" gap={2} flexGrow={1}>
            {isMobile && (
              <IconButton onClick={toggleDrawer}>
                <MenuIcon />
              </IconButton>
            )}
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Typography variant="h6" noWrap component="div">
                ♿ {!isMobile && t('appName')}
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
        role="navigation"
        aria-label={t('header.drawerMenu')}
      >
        <Box sx={{ width: 250, mt: 2 }}>
          <List>
            {menuItems.map(key => (
              <ListItemButton
                key={key}
                onClick={() => {
                  navigate(`/${key}`);
                  toggleDrawer();
                }}
                {...createPreloadOnHover(`/${key}`)}
              >
                <ListItemIcon>
                  {
                    {
                      home: <HomeIcon />,
                      analytics: <BarChartIcon />,
                      wcag: <ChecklistIcon />,
                      settings: <SettingsIcon />,
                      history: <HistoryIcon />,
                      info: <InfoIcon />,
                      help: <HelpIcon />,
                    }[key]
                  }
                </ListItemIcon>
                {t(`menu.${key}`)}
              </ListItemButton>
            ))}
            <ListItemButton>{renderLanguageSelector}</ListItemButton>
          </List>
        </Box>
      </Drawer>
    </>
  );
});

Header.displayName = 'Header';
