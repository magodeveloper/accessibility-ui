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
  Divider,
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
  { code: 'ES', label: 'Español', icon: '/icons/flags/es.svg' },
  { code: 'EN', label: 'English', icon: '/icons/flags/en.svg' },
];

export const Header = () => {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const [drawerOpen, setDrawerOpen] = useState(false);

  const {
    increaseFontSize,
    decreaseFontSize,
    visual_theme,
    setVisualTheme,
    language,
    setLanguage,
  } = useUserPreferences();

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
              minWidth: 120,
              maxWidth: 160,
              '.MuiOutlinedInput-notchedOutline': { borderColor: 'white' },
              '.MuiSvgIcon-root': { color: 'white' },
              backgroundColor: 'transparent',
            }}
          >
            {languageOptions.map(lang => (
              <MenuItem key={lang.code} value={lang.code}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <img
                    src={lang.icon}
                    alt={lang.label}
                    style={{ width: 24, height: 16, objectFit: 'cover', borderRadius: 2 }}
                  />
                  {lang.label}
                </Box>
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
        <Button
          color="inherit"
          onClick={logout}
          startIcon={<Logout />}
          sx={{ minWidth: 120 }}
        >
          {!isMobile && t('header.logout')}
        </Button>
      ) : (
        <Button
          color="inherit"
          onClick={() => navigate('/login')}
          startIcon={<Login />}
          sx={{ minWidth: 120 }}
        >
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
            flexWrap: { xs: 'nowrap', md: 'nowrap' },
            overflowX: 'auto',
            minHeight: 64,
          }}
        >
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

          {!isMobile && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {renderMenuButtons()}
            </Box>
          )}

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              justifyContent: 'flex-end',
              maxWidth: { xs: '100%', md: '50%' },
              minWidth: { md: 400 },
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
            {[
              { path: '/home', icon: <Home />, label: t('menu.home') },
              { path: '/analytics', icon: <BarChart />, label: t('menu.analytics') },
              { path: '/settings', icon: <Settings />, label: t('menu.settings') },
              { path: '/history', icon: <History />, label: t('menu.history') },
              { path: '/info', icon: <Info />, label: t('menu.info') },
              { path: '/help', icon: <Help />, label: t('menu.help') },
            ].map(item => (
              <ListItemButton
                key={item.path}
                onClick={() => {
                  navigate(item.path);
                  toggleDrawer();
                }}
              >
                <ListItemIcon>{item.icon}</ListItemIcon>
                {item.label}
              </ListItemButton>
            ))}
          </List>

          <Divider />

          {/* Controles accesibilidad en Drawer */}
          <List>
            <ListItem>
              <Translate sx={{ mr: 1 }} />
              <Select
                value={language}
                onChange={handleLanguageChange}
                size="small"
                fullWidth
                sx={{ minWidth: 120 }}
              >
                {languageOptions.map(lang => (
                  <MenuItem key={lang.code} value={lang.code}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <img
                        src={lang.icon}
                        alt={lang.label}
                        style={{
                          width: 24,
                          height: 16,
                          objectFit: 'cover',
                          borderRadius: 2,
                        }}
                      />
                      {lang.label}
                    </Box>
                  </MenuItem>
                ))}
              </Select>
            </ListItem>

            <ListItemButton onClick={toggleTheme}>
              <ListItemIcon>
                {visual_theme === 'OSCURO' ? <DarkMode /> : <LightMode />}
              </ListItemIcon>
              {t('header.theme')}
            </ListItemButton>

            <ListItemButton onClick={increaseFontSize}>
              <ListItemIcon>
                <TextIncrease />
              </ListItemIcon>
              {t('accessibility.increaseFont')}
            </ListItemButton>

            <ListItemButton onClick={decreaseFontSize}>
              <ListItemIcon>
                <TextDecrease />
              </ListItemIcon>
              {t('accessibility.decreaseFont')}
            </ListItemButton>
          </List>
        </Box>
      </Drawer>
    </>
  );
};