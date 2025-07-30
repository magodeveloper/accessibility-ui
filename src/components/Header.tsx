import {
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  Box,
  Select,
  MenuItem,
  Switch,
  FormControlLabel,
  Tooltip,
  Button,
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
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../hooks/useAuth';
import { useUserPreferences } from '../store/userPreferences';
import type { Language } from '../types/auth';
import type { SelectChangeEvent } from '@mui/material/Select';
import { useNavigate, Link } from 'react-router-dom';

const languageOptions = [
  { code: 'ES', label: '🇪🇸' },
  { code: 'EN', label: '🇬🇧' },
];

export const Header = () => {

  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const { isAuthenticated, logout } = useAuth();

  const {
    increaseFontSize,
    decreaseFontSize,
  } = useUserPreferences();

  const {
    language,
    setLanguage,
    visual_theme,
    setVisualTheme,
  } = useUserPreferences();

  const handleLanguageChange = (event: SelectChangeEvent<Language>) => {
    const newLang = event.target.value as Language;
    i18n.changeLanguage(newLang.toLowerCase());
    setLanguage(newLang);
  };

  const toggleTheme = () => {
    setVisualTheme(visual_theme === 'CLARO' ? 'OSCURO' : 'CLARO');
  };

  return (
    <AppBar position="fixed">
      <Toolbar sx={{ justifyContent: 'space-between', flexWrap: 'wrap' }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center' }}>
            ♿️ {t('appName')}
          </Typography>
        </Link>

        {/* Menú de iconos */}
        <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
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
        </Box>

        {/* Controles de preferencias */}
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
          {/* Selector de idioma */}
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

          {/* Switch de tema */}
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

          {/* Accesibilidad: controles de fuente */}
          <Box sx={{ display: 'flex', gap: 1 }}>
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
          </Box>

          {/* Botón login/logout */}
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
  );
};