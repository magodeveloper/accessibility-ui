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
  Typography,
  useMediaQuery
} from '@mui/material';
import {
  Home,
  Settings,
  History,
  Help,
  Info,
  BarChart,
  Checklist,
  DarkMode,
  LightMode,
  TextIncrease,
  TextDecrease,
  Logout,
  Login,
  Menu as MenuIcon,
} from '@mui/icons-material';
import { useState } from 'react';
import { useUsers } from '@/hooks/useUsers';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@mui/material/styles';
import { useNavigate, Link } from 'react-router-dom';
import type { Language } from '@/types/common.types';
import { usePreferences } from '@/hooks/usePreferences';
import type { SelectChangeEvent } from '@mui/material/Select';

const languageOptions = [
  { code: 'ES', label: 'Español', icon: '/icons/flags/es.svg' },
  { code: 'EN', label: 'English', icon: '/icons/flags/en.svg' },
];

export const Header = () => {
  const { t, i18n } = useTranslation();
  const { isAuthenticated, logout } = useUsers();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [drawerOpen, setDrawerOpen] = useState(false);

  const {
    language,
    visual_theme,
    setLanguage,
    setTheme,
    increaseFontSize,
    decreaseFontSize,
  } = usePreferences();

  const handleLanguageChange = (event: SelectChangeEvent<Language>) => {
    const newLang = event.target.value as Language;
    i18n.changeLanguage(newLang.toLowerCase());
    setLanguage(newLang);
  };

  const toggleTheme = () => {
    setTheme(visual_theme === 'OSCURO' ? 'CLARO' : 'OSCURO');
  };

  const toggleDrawer = () => setDrawerOpen(prev => !prev);

  const menuItems = isAuthenticated
    ? ['home', 'analytics', 'wcag', 'settings', 'history', 'info', 'help']
    : ['home', 'analytics', 'wcag', 'info', 'help'];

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
        {languageOptions.map((lang) => (
          <MenuItem key={lang.code} value={lang.code}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <img src={lang.icon} alt={t(`languages.${lang.code}`)} width={24} height={16} style={{ borderRadius: 2 }} />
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
        control={<Switch checked={visual_theme === 'OSCURO'} onChange={toggleTheme} color="default" />}
        label={visual_theme === 'OSCURO' ? <DarkMode sx={{ color: 'white' }} /> : <LightMode sx={{ color: 'white' }} />}
        labelPlacement="start"
        sx={{ color: 'white', ml: 1 }}
      />

      <Tooltip title={t('accessibility.increaseFont')}>
        <IconButton onClick={increaseFontSize} sx={{ color: '#fff' }} aria-label={t('accessibility.increaseFont')}>
          <TextIncrease />
        </IconButton>
      </Tooltip>

      <Tooltip title={t('accessibility.decreaseFont')}>
        <IconButton onClick={decreaseFontSize} sx={{ color: '#fff' }} aria-label={t('accessibility.decreaseFont')}>
          <TextDecrease />
        </IconButton>
      </Tooltip>

      {isAuthenticated ? (
        <Button color="inherit" onClick={logout} startIcon={<Logout />}>{!isMobile && t('header.logout')}</Button>
      ) : (
        <Button color="inherit" onClick={() => navigate('/login')} startIcon={<Login />}>{!isMobile && t('header.login')}</Button>
      )}
    </Box>
  );

  const renderMenuButtons = (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      {menuItems.map((key) => (
        <Tooltip key={key} title={t(`menu.${key}`)}>
          <IconButton color="inherit" onClick={() => navigate(`/${key}`)}>
            {{
              home: <Home />,
              analytics: <BarChart />,
              wcag: <Checklist />,
              settings: <Settings />,
              history: <History />,
              info: <Info />,
              help: <Help />,
            }[key]}
          </IconButton>
        </Tooltip>
      ))}
    </Box>
  );

  return (
    <>
      <AppBar position="fixed">
        <Toolbar role="navigation" aria-label={t('header.nav')} sx={{ justifyContent: 'space-between', flexWrap: 'nowrap' }}>
          <Box display="flex" alignItems="center" gap={2} flexGrow={1}>
            {isMobile && <IconButton onClick={toggleDrawer}><MenuIcon /></IconButton>}
            <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Typography variant="h6" noWrap component="div">♿ {!isMobile && t('appName')}</Typography>
            </Link>
          </Box>

          {!isMobile && renderMenuButtons}
          {renderControls}
        </Toolbar>
      </AppBar>

      <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer} role="navigation" aria-label={t('header.drawerMenu')}>
        <Box sx={{ width: 250, mt: 2 }}>
          <List>
            {menuItems.map((key) => (
              <ListItemButton key={key} onClick={() => { navigate(`/${key}`); toggleDrawer(); }}>
                <ListItemIcon>
                  {{
                    home: <Home />,
                    analytics: <BarChart />,
                    wcag: <Checklist />,
                    settings: <Settings />,
                    history: <History />,
                    info: <Info />,
                    help: <Help />,
                  }[key]}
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
};