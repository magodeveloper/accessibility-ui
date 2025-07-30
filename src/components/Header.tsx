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
        <Toolbar sx={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {/* Logo */}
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

          {/* Menú horizontal (escritorio) */}
          {!isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {renderMenuButtons()}
            </Box>
          )}

          {/* Controles */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            {renderControls()}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Drawer lateral (móviles) */}
      <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer}>
        <Box sx={{ width: 250, mt: 2 }}>
          <List>
            <ListItemButton onClick={() => { navigate('/home'); toggleDrawer(); }}>
              <ListItemIcon><Home /></ListItemIcon>
              {t('menu.home')}
            </ListItemButton>
            <ListItemButton onClick={() => { navigate('/analytics'); toggleDrawer(); }}>
              <ListItemIcon><BarChart /></ListItemIcon>
              {t('menu.analytics')}
            </ListItemButton>
            <ListItemButton onClick={() => { navigate('/settings'); toggleDrawer(); }}>
              <ListItemIcon><Settings /></ListItemIcon>
              {t('menu.settings')}
            </ListItemButton>
            <ListItemButton onClick={() => { navigate('/history'); toggleDrawer(); }}>
              <ListItemIcon><History /></ListItemIcon>
              {t('menu.history')}
            </ListItemButton>
            <ListItemButton onClick={() => { navigate('/info'); toggleDrawer(); }}>
              <ListItemIcon><Info /></ListItemIcon>
              {t('menu.info')}
            </ListItemButton>
            <ListItemButton onClick={() => { navigate('/help'); toggleDrawer(); }}>
              <ListItemIcon><Help /></ListItemIcon>
              {t('menu.help')}
            </ListItemButton>
          </List>
        </Box>
      </Drawer>
    </>
  );
};