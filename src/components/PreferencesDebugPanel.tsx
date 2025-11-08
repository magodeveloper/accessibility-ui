/**
 * @fileoverview Componente de debug visual para probar el sistema de preferencias
 * @description Panel flotante que muestra el estado actual de las preferencias en tiempo real
 */

import BugReportIcon from '@mui/icons-material/BugReport';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  Stack,
  Typography,
  Select,
  MenuItem,
  Slider,
  Switch,
  FormControlLabel,
} from '@mui/material';
import { useState } from 'react';

import { preferencesService } from '@/api/preferencesService';
import { useAuthStore } from '@/store/authStore';
import { usePreferencesStore } from '@/store/preferencesStore';

export const PreferencesDebugPanel = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Estados de los stores
  const { isAuthenticated, user, preferences: authPreferences } = useAuthStore();
  const { userPreferences, setLanguage, setVisualTheme, setFontSize, setNotificationsEnabled } =
    usePreferencesStore();

  const { updatePreferences: updateAuthPreferences } = useAuthStore();

  // Función para actualizar preferencias con sincronización completa
  const handleUpdatePreference = async (key: string, value: any) => {
    if (!isAuthenticated || !user?.id) {
      // Usuario no autenticado: actualizar solo localmente
      if (key === 'language') setLanguage(value);
      if (key === 'visualTheme') setVisualTheme(value);
      if (key === 'fontSize') setFontSize(value);
      if (key === 'notificationsEnabled') setNotificationsEnabled(value);
      return;
    }

    try {
      setIsSaving(true);

      // Actualizar localmente (inmediato)
      if (key === 'language') setLanguage(value);
      if (key === 'visualTheme') setVisualTheme(value);
      if (key === 'fontSize') setFontSize(value);
      if (key === 'notificationsEnabled') setNotificationsEnabled(value);

      // Actualizar en backend
      const response = await preferencesService.updateByUserId(user.id, { [key]: value });

      // Actualizar authStore (dispara usePreferencesSync)
      if (response.data) {
        updateAuthPreferences(response.data);
      }

      console.log(`✅ Preferencia '${key}' actualizada a:`, value);
    } catch (error) {
      console.error('❌ Error actualizando preferencia:', error);
    } finally {
      setIsSaving(false);
    }
  };

  // Función para refrescar desde sessionStorage
  const handleRefresh = () => {
    const sessionData = sessionStorage.getItem('accessibility-preferences');
    console.log('📦 SessionStorage:', JSON.parse(sessionData || '{}'));
    console.log('🗄️ PreferencesStore:', userPreferences);
    console.log('🔐 AuthStore preferences:', authPreferences);
    window.location.reload();
  };

  if (!isOpen) {
    return (
      <IconButton
        onClick={() => setIsOpen(true)}
        sx={{
          position: 'fixed',
          bottom: 16,
          right: 16,
          bgcolor: 'primary.main',
          color: 'white',
          zIndex: 9999,
          '&:hover': { bgcolor: 'primary.dark' },
        }}
      >
        <BugReportIcon />
      </IconButton>
    );
  }

  return (
    <Card
      sx={{
        position: 'fixed',
        bottom: 16,
        right: 16,
        width: 400,
        maxHeight: '80vh',
        overflow: 'auto',
        zIndex: 9999,
        boxShadow: 6,
      }}
    >
      <CardContent>
        <Stack spacing={2}>
          {/* Header */}
          <Stack direction="row" justifyContent="space-between" alignItems="center">
            <Stack direction="row" spacing={1} alignItems="center">
              <BugReportIcon color="primary" />
              <Typography variant="h6">Debug: Preferencias</Typography>
            </Stack>
            <Stack direction="row">
              <IconButton size="small" onClick={handleRefresh}>
                <RefreshIcon />
              </IconButton>
              <IconButton size="small" onClick={() => setIsOpen(false)}>
                <CloseIcon />
              </IconButton>
            </Stack>
          </Stack>

          <Divider />

          {/* Estado de autenticación */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Estado de Autenticación
            </Typography>
            <Chip
              label={isAuthenticated ? `✅ Autenticado (${user?.email})` : '❌ No autenticado'}
              color={isAuthenticated ? 'success' : 'default'}
              size="small"
            />
          </Box>

          <Divider />

          {/* Preferencias actuales */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Preferencias Actuales
            </Typography>

            {/* Idioma */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" display="block">
                Idioma: {userPreferences.language}
              </Typography>
              <Select
                size="small"
                fullWidth
                value={userPreferences.language}
                onChange={e => handleUpdatePreference('language', e.target.value)}
                disabled={isSaving}
              >
                <MenuItem value="es">Español</MenuItem>
                <MenuItem value="en">English</MenuItem>
              </Select>
            </Box>

            {/* Tema */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" display="block">
                Tema: {userPreferences.visualTheme}
              </Typography>
              <Select
                size="small"
                fullWidth
                value={userPreferences.visualTheme}
                onChange={e => handleUpdatePreference('visualTheme', e.target.value)}
                disabled={isSaving}
              >
                <MenuItem value="light">☀️ Claro</MenuItem>
                <MenuItem value="dark">🌙 Oscuro</MenuItem>
              </Select>
            </Box>

            {/* Tamaño de fuente */}
            <Box sx={{ mb: 2 }}>
              <Typography variant="caption" display="block">
                Tamaño de fuente: {userPreferences.fontSize}px
              </Typography>
              <Slider
                value={userPreferences.fontSize}
                onChange={(_, value) => handleUpdatePreference('fontSize', value)}
                min={10}
                max={24}
                marks
                valueLabelDisplay="auto"
                disabled={isSaving}
              />
            </Box>

            {/* Notificaciones */}
            <FormControlLabel
              control={
                <Switch
                  checked={userPreferences.notificationsEnabled}
                  onChange={e => handleUpdatePreference('notificationsEnabled', e.target.checked)}
                  disabled={isSaving}
                />
              }
              label={`Notificaciones ${userPreferences.notificationsEnabled ? 'activadas' : 'desactivadas'}`}
            />
          </Box>

          <Divider />

          {/* Estado de sincronización */}
          <Box>
            <Typography variant="subtitle2" gutterBottom>
              Estado de Sincronización
            </Typography>
            <Stack spacing={1}>
              <Typography variant="caption">
                🗄️ PreferencesStore:{' '}
                <Chip
                  label={userPreferences.language || 'No cargado'}
                  size="small"
                  color="primary"
                />
              </Typography>
              {isAuthenticated && (
                <Typography variant="caption">
                  🔐 AuthStore:{' '}
                  <Chip
                    label={authPreferences?.language || 'No disponible'}
                    size="small"
                    color={
                      authPreferences?.language === userPreferences.language ? 'success' : 'warning'
                    }
                  />
                </Typography>
              )}
              <Typography variant="caption">
                📦 SessionStorage:{' '}
                <Chip
                  label={
                    JSON.parse(sessionStorage.getItem('accessibility-preferences') || '{}').state
                      ?.userPreferences?.language || 'No disponible'
                  }
                  size="small"
                  color="default"
                />
              </Typography>
            </Stack>
          </Box>

          {isSaving && (
            <Typography variant="caption" color="text.secondary" align="center">
              💾 Guardando...
            </Typography>
          )}

          {/* Botón de logs */}
          <Button
            variant="outlined"
            size="small"
            onClick={() => {
              console.log('📊 === ESTADO COMPLETO DE PREFERENCIAS ===');
              console.log('🗄️ PreferencesStore:', usePreferencesStore.getState());
              console.log('🔐 AuthStore:', useAuthStore.getState());
              console.log(
                '📦 SessionStorage:',
                JSON.parse(sessionStorage.getItem('accessibility-preferences') || '{}'),
              );
            }}
          >
            Ver logs en consola
          </Button>
        </Stack>
      </CardContent>
    </Card>
  );
};
