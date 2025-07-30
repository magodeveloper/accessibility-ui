import {
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  Box,
  Button,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Tooltip,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Home,
  Settings,
  History,
  Info,
  Help,
  BarChart,
  Translate,
  DarkMode,
  LightMode,
  TextIncrease,
  TextDecrease,
  Logout,
  Login,
} from '@mui/icons-material';
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useUserPreferences } from '../store/userPreferences';
import { useAuth } from '../hooks/useAuth';
export type Language = 'ES' | 'EN';
import type { SelectChangeEvent } from '@mui/material';

const languageOptions = [
  { code: 'ES', label: '🇪🇸' },
  { code: 'EN', label: '🇬🇧' },
];

export const Header = () => {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, logout } = useAuth();
  const {
    language,
    setLanguage,
    visual_theme,
    setVisualTheme,
    increaseFontSize,
    decreaseFontSize,
  } = useUserPreferences();

  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const navigate = useNavigate();

  const [drawerOpen, setDrawerOpen] = useState(false);

  const toggleDrawer = (open: boolean) => () => setDrawerOpen(open);

  const handleLanguageChange = (event: SelectChangeEvent<Language>) => {
    const newLang = event.target.value as Language;
    i18n.changeLanguage(newLang.toLowerCase());
    setLanguage(newLang);
  };

  const toggleTheme = () => {
    setVisualTheme(visual_theme === 'CLARO' ? 'OSCURO' : 'CLARO');
  };

  const menuItems = [
    { label: t('menu.home'), icon: <Home />, path: '/home' },
    { label: t('menu.analytics'), icon: <BarChart />, path: '/analytics' },
    { label: t('menu.settings'), icon: <Settings />, path: '/settings' },
    { label: t('menu.history'), icon: <History />, path: '/history' },
    { label: t('menu.info'), icon: <Info />, path: '/info' },
    { label: t('menu.help'), icon: <Help />, path: '/help' },
  ];

  return (
    <>
      <AppBar position="fixed" sx={{ zIndex: theme.zIndex.drawer + 1 }}>
        <Toolbar sx={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
          {/* Logo + menú hamburguesa */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {isMobile && (
              <IconButton color="inherit" onClick={toggleDrawer(true)} edge="start">
                <MenuIcon />
              </IconButton>
            )}
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              {/* Ícono ♿️ (siempre visible) */}
              <Typography variant="h6" noWrap component="div" sx={{ mr: 1 }}>
                ♿️
              </Typography>

              {/* Nombre de la app (solo en sm o mayor) */}
              <Typography
                  variant="h6"
                  noWrap
                  component="div"
                  sx={{ display: { xs: 'none', sm: 'block' } }}
                >
                  {t('appName')}
              </Typography>
            </Link>
          </Box>

          {/* Menú iconos solo escritorio */}
          {!isMobile && (
            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
              {menuItems.map(item => (
                <Tooltip key={item.path} title={item.label}>
                  <IconButton color="inherit" onClick={() => navigate(item.path)}>
                    {item.icon}
                  </IconButton>
                </Tooltip>
              ))}
            </Box>
          )}

          {/* Preferencias y autenticación */}
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Selector idioma */}
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Translate sx={{ color: 'white', mr: 1 }} />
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
                }}
              >
                {languageOptions.map(lang => (
                  <MenuItem key={lang.code} value={lang.code}>
                    {lang.label}
                  </MenuItem>
                ))}
              </Select>
            </Box>

            {/* Tema */}
            <FormControlLabel
              control={
                <Switch
                  checked={visual_theme === 'OSCURO'}
                  onChange={toggleTheme}
                  color="default"
                />
              }
              label={visual_theme === 'OSCURO' ? <DarkMode sx={{ color: 'white' }} /> : <LightMode sx={{ color: 'white' }} />}
              labelPlacement="start"
              sx={{ color: 'white', ml: 1 }}
            />

            {/* Tamaño de fuente */}
            <Tooltip title={t('accessibility.increaseFont')}>
              <IconButton color="inherit" size="small" onClick={increaseFontSize}>
                <TextIncrease />
              </IconButton>
            </Tooltip>
            <Tooltip title={t('accessibility.decreaseFont')}>
              <IconButton color="inherit" size="small" onClick={decreaseFontSize}>
                <TextDecrease />
              </IconButton>
            </Tooltip>

            {/* Login / Logout */}
            {isAuthenticated ? (
              <Button color="inherit" onClick={logout} startIcon={<Logout />}>
                {t('header.logout')}
              </Button>
            ) : (
              <Button color="inherit" onClick={() => navigate('/login')} startIcon={<Login />}>
                {t('header.login')}
              </Button>
            )}
          </Box>
        </Toolbar>
      </AppBar>

      {/* Drawer para móviles */}
      <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer(false)}>
        <Box sx={{ width: 240 }} role="presentation" onClick={toggleDrawer(false)}>
          <List>
            {menuItems.map(item => (
              <ListItem key={item.path} disablePadding>
                <ListItemButton onClick={() => navigate(item.path)}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <Divider />
        </Box>
      </Drawer>
    </>
  );
};