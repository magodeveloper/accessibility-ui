import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import ExitToAppIcon from '@mui/icons-material/ExitToApp';
import RefreshIcon from '@mui/icons-material/Refresh';
import WarningIcon from '@mui/icons-material/Warning';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { memo, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/hooks/useAuth';

interface SessionInfoProps {
  /**
   * Mostrar en modo compacto
   * @default false
   */
  compact?: boolean;
  /**
   * Ocultar acciones (renovar/logout)
   * @default false
   */
  hideActions?: boolean;
  /**
   * Ocultar información de preferencias
   * @default false
   */
  hidePreferences?: boolean;
  /**
   * Callback ejecutado al renovar sesión exitosamente
   */
  onSessionRefreshed?: () => void;
  /**
   * Callback ejecutado al cerrar sesión
   */
  onLogout?: () => void;
  /**
   * Intervalo de actualización en milisegundos
   * @default 60000 (1 minuto)
   */
  updateInterval?: number;
  /**
   * Clase CSS personalizada
   */
  className?: string;
  /**
   * Contenido adicional a mostrar
   */
  children?: ReactNode;
}

/**
 * Componente optimizado para mostrar información detallada de la sesión del usuario
 * Incluye datos del usuario, estado de sesión, preferencias y acciones disponibles
 */
const SessionInfo = memo<SessionInfoProps>(
  ({
    compact = false,
    hideActions = false,
    hidePreferences = false,
    onSessionRefreshed,
    onLogout,
    updateInterval = 60000,
    className,
    children,
  }) => {
    const {
      isAuthenticated,
      user,
      preferences,
      isSessionExpiringSoon,
      getTimeUntilExpirationFormatted,
      refreshSession,
      logout,
    } = useAuth();

    const { t } = useTranslation();
    const [timeLeft, setTimeLeft] = useState<string>('');
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Callback memoizado para actualizar tiempo restante
    const updateTimeLeft = useCallback(() => {
      if (isAuthenticated && getTimeUntilExpirationFormatted) {
        setTimeLeft(getTimeUntilExpirationFormatted());
      }
    }, [isAuthenticated, getTimeUntilExpirationFormatted]);

    // Effect para actualizar tiempo restante
    useEffect(() => {
      if (!isAuthenticated) {
        setTimeLeft('');
        return;
      }

      // Actualizar inmediatamente
      updateTimeLeft();

      // Configurar intervalo de actualización
      const interval = setInterval(updateTimeLeft, updateInterval);

      return () => clearInterval(interval);
    }, [isAuthenticated, updateTimeLeft, updateInterval]);

    // Callback memoizado para renovar sesión
    const handleRefreshSession = useCallback(async () => {
      if (isRefreshing) return;

      setIsRefreshing(true);
      try {
        await refreshSession();
        onSessionRefreshed?.();
      } catch (error) {
        console.error('Error refreshing session:', error);
      } finally {
        setIsRefreshing(false);
      }
    }, [isRefreshing, refreshSession, onSessionRefreshed]);

    // Callback memoizado para logout
    const handleLogout = useCallback(() => {
      logout();
      onLogout?.();
    }, [logout, onLogout]);

    // Estado memoizado de expiración de sesión
    const isExpiringSoon = useMemo(() => {
      return isAuthenticated && isSessionExpiringSoon?.();
    }, [isAuthenticated, isSessionExpiringSoon]);

    // Estilo memoizado del chip de rol
    const roleChipColor = useMemo(() => {
      if (!user?.role) return 'default';
      return user.role === 'admin' ? 'primary' : 'default';
    }, [user?.role]);

    // Estilo memoizado del chip de tiempo
    const timeChipColor = useMemo(() => {
      return isExpiringSoon ? 'error' : 'success';
    }, [isExpiringSoon]);

    // Si no está autenticado o no hay usuario, no renderizar
    if (!isAuthenticated || !user) {
      return null;
    }

    return (
      <Card className={className} sx={{ maxWidth: compact ? 300 : 400, width: '100%' }}>
        <CardContent>
          {/* Header */}
          <Box display="flex" alignItems="center" gap={1} mb={2}>
            <AccountCircleIcon color="primary" />
            <Typography variant={compact ? 'subtitle1' : 'h6'} component="h3">
              {t('sessionInfo.title', 'Información de Sesión')}
            </Typography>
          </Box>

          {/* Información del usuario */}
          <Box mb={2}>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>{t('sessionInfo.user', 'Usuario')}:</strong> {user.name} {user.lastname}
            </Typography>
            <Typography variant="body2" color="textSecondary" gutterBottom>
              <strong>{t('sessionInfo.email', 'Email')}:</strong> {user.email}
            </Typography>
            <Box display="flex" alignItems="center" gap={1} mt={1}>
              <Typography variant="body2" color="textSecondary">
                <strong>{t('sessionInfo.role', 'Rol')}:</strong>
              </Typography>
              <Chip label={user.role} color={roleChipColor} size="small" variant="outlined" />
            </Box>
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Información de la sesión */}
          <Box mb={2}>
            <Box display="flex" alignItems="center" gap={1} mb={1}>
              <Typography variant="body2" color="textSecondary">
                <strong>{t('sessionInfo.timeLeft', 'Tiempo restante')}:</strong>
              </Typography>
              <Chip
                label={timeLeft}
                color={timeChipColor}
                size="small"
                sx={{ fontFamily: 'monospace' }}
              />
            </Box>

            {/* Alerta de expiración */}
            {isExpiringSoon && (
              <Alert severity="warning" icon={<WarningIcon />} sx={{ mt: 1, fontSize: '0.875rem' }}>
                {t('sessionInfo.expiringSoon', 'Tu sesión expirará pronto')}
              </Alert>
            )}
          </Box>

          {/* Preferencias del usuario */}
          {!hidePreferences && preferences && (
            <>
              <Divider sx={{ my: 2 }} />
              <Box mb={2}>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                  <strong>{t('sessionInfo.preferences', 'Preferencias')}:</strong>
                </Typography>
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: 1,
                    mt: 0.5,
                  }}
                >
                  <Typography variant="caption" color="textSecondary">
                    <strong>{t('sessionInfo.wcag', 'WCAG')}:</strong> {preferences.wcagVersion}{' '}
                    {preferences.wcagLevel}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    <strong>{t('sessionInfo.language', 'Idioma')}:</strong>{' '}
                    {preferences.language.toUpperCase()}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    <strong>{t('sessionInfo.theme', 'Tema')}:</strong> {preferences.visualTheme}
                  </Typography>
                  <Typography variant="caption" color="textSecondary">
                    <strong>{t('sessionInfo.format', 'Formato')}:</strong>{' '}
                    {preferences.reportFormat}
                  </Typography>
                </Box>
              </Box>
            </>
          )}

          {/* Contenido adicional */}
          {children}
        </CardContent>

        {/* Acciones */}
        {!hideActions && (
          <CardActions sx={{ px: 2, pb: 2 }}>
            <Button
              variant="contained"
              color="primary"
              size={compact ? 'small' : 'medium'}
              startIcon={<RefreshIcon />}
              onClick={handleRefreshSession}
              disabled={isRefreshing}
              fullWidth
              sx={{ mr: 1 }}
            >
              {isRefreshing
                ? t('sessionInfo.refreshing', 'Renovando...')
                : t('sessionInfo.refresh', 'Renovar Sesión')}
            </Button>
            <Button
              variant="outlined"
              color="secondary"
              size={compact ? 'small' : 'medium'}
              startIcon={<ExitToAppIcon />}
              onClick={handleLogout}
              aria-label={t('sessionInfo.logout', 'Cerrar sesión')}
            >
              {t('sessionInfo.close', 'Cerrar')}
            </Button>
          </CardActions>
        )}
      </Card>
    );
  },
);

SessionInfo.displayName = 'SessionInfo';

export { SessionInfo };
