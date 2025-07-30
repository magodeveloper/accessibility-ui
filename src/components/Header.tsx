import {
  AppBar,
  Toolbar,
  IconButton,
  Box,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
  Button,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  useMediaQuery,
  Typography,
} from '@mui/material';
import {
  Home,
  Settings,
  History,
  Help,
  Info,
  BarChart,
  Translate,
  DarkMode,
  LightMode,
  TextIncrease,
  TextDecrease,
  Logout,
  Login,
  Menu as MenuIcon,
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';
import { useUserPreferences } from '../store/userPreferences';
import type { Language } from '../types/auth';
import type { SelectChangeEvent } from '@mui/material/Select';
import { useNavigate, Link } from 'react-router-dom';
import { useState } from 'react';
import { useTheme } from '@mui/material/styles';

const languageOptions = [
  { code: 'ES', label: '🇪🇸' },
  { code: 'EN', label: '🇬🇧' },
];

export const Header = () => {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [drawerOpen, setDrawerOpen] = useState(false);

  const { increaseFontSize, decreaseFontSize } = useUserPreferences();
  const { language, setLanguage, visual_theme, setVisualTheme } = useUserPreferences();

  const handleLanguageChange = (event: SelectChangeEvent<Language>) => {
    const newLang = event.target.value as Language;
    i18n.changeLanguage(newLang.toLowerCase());
    setLanguage(newLang);
  };

  const toggleTheme = () => {
    setVisualTheme(visual_theme === 'CLARO' ? 'OSCURO' : 'CLARO');
  };

  const toggleDrawer = () => {
    setDrawerOpen(prev => !prev);
  };

  const renderControls = () => (
    <>
      {!isMobile && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Translate sx={{ color: 'white' }} />
          <Select<Language>
            value={language}
            onChange={handleLanguageChange}
            size="small"
            variant="outlined"
            sx={{
              color: 'white',
              '.MuiOutlinedInput-notchedOutline': { borderColor: 'white' },
              '.MuiSvgIcon-root': { color: 'white' },
              backgroundColor: 'transparent',
              minWidth: 80,
            }}
          >
            {languageOptions.map(lang => (
              <MenuItem key={lang.code} value={lang.code}>
                {lang.label}
              </MenuItem>
            ))}
          </Select>
        </Box>
      )}

      <FormControlLabel
        control={
          <Switch
            checked={visual_theme === 'OSCURO'}
            onChange={toggleTheme}
            color="default"
          />
        }
        label={
          visual_theme === 'OSCURO' ? (
            <DarkMode sx={{ color: 'white' }} />
          ) : (
            <LightMode sx={{ color: 'white' }} />
          )
        }
        labelPlacement="start"
        sx={{ color: 'white', ml: 1 }}
      />

      <Tooltip title={t('accessibility.increaseFont')}>
        <IconButton color="inherit" onClick={increaseFontSize}>
          <TextIncrease />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('accessibility.decreaseFont')}>
        <IconButton color="inherit" onClick={decreaseFontSize}>
          <TextDecrease />
        </IconButton>
      </Tooltip>

      {isAuthenticated ? (
        <Button color="inherit" onClick={logout} startIcon={<Logout />}>
          {!isMobile && t('header.logout')}
        </Button>
      ) : (
        <Button color="inherit" onClick={() => navigate('/login')} startIcon={<Login />}>
          {!isMobile && t('header.login')}
        </Button>
      )}
    </>
  );

  const renderMenuButtons = () => (
    <>
      <Tooltip title={t('menu.home')}>
        <IconButton color="inherit" onClick={() => navigate('/home')}>
          <Home />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('menu.analytics')}>
        <IconButton color="inherit" onClick={() => navigate('/analytics')}>
          <BarChart />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('menu.settings')}>
        <IconButton color="inherit" onClick={() => navigate('/settings')}>
          <Settings />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('menu.history')}>
        <IconButton color="inherit" onClick={() => navigate('/history')}>
          <History />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('menu.info')}>
        <IconButton color="inherit" onClick={() => navigate('/info')}>
          <Info />
        </IconButton>
      </Tooltip>
      <Tooltip title={t('menu.help')}>
        <IconButton color="inherit" onClick={() => navigate('/help')}>
          <Help />
        </IconButton>
      </Tooltip>
    </>
  );

  return (
    <>
      <AppBar position="fixed">
        <Toolbar
          sx={{
            justifyContent: 'space-between',
            flexWrap: { xs: 'wrap', md: 'nowrap' },
            overflowX: 'auto',
          }}
        >
          {/* Logo y menú hamburguesa */}
          <Box display="flex" alignItems="center" gap={1}>
            {isMobile && (
              <IconButton color="inherit" onClick={toggleDrawer}>
                <MenuIcon />
              </IconButton>
            )}
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Typography variant="h6" noWrap component="div">
                ♿️ {!isMobile && t('appName')}
              </Typography>
            </Link>
          </Box>

          {/* Menú horizontal para escritorio */}
          {!isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {renderMenuButtons()}
            </Box>
          )}

          {/* Controles globales */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              flexWrap: { xs: 'wrap', md: 'nowrap' },
              justifyContent: 'flex-end',
              maxWidth: { xs: '100%', md: '50%' },
              overflow: 'hidden',
            }}
          >
            {renderControls()}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Drawer para móviles */}
      <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer}>
        <Box sx={{ width: 250, mt: 2 }}>
          <List>
            {/* Menú */}
            {['/home', '/analytics', '/settings', '/history', '/info', '/help'].map(path => {
              const label = t(`menu.${path.slice(1)}`);
              const Icon = {
                home: <Home />,
                analytics: <BarChart />,
                settings: <Settings />,
                history: <History />,
                info: <Info />,
                help: <Help />,
              }[path.slice(1)];
              return (
                <ListItemButton key={path} onClick={() => { navigate(path); toggleDrawer(); }}>
                  <ListItemIcon>{Icon}</ListItemIcon>
                  {label}
                </ListItemButton>
              );
            })}

            {/* Selector de idioma en móviles */}
            <ListItem>
              <Translate sx={{ mr: 1 }} />
              <Select
                value={language}
                onChange={handleLanguageChange}
                size="small"
                sx={{ minWidth: 100 }}
              >
                {languageOptions.map(lang => (
                  <MenuItem key={lang.code} value={lang.code}>
                    {lang.label}
                  </MenuItem>
                ))}
              </Select>
            </ListItem>
          </List>
        </Box>
      </Drawer>
    </>
  );
};