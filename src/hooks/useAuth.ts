import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

import { useAuthStore } from '@/store/authStore';

export function useAuth() {
  const navigate = useNavigate();

  const {
    isAuthenticated,
    user,
    preferences,
    session,
    login: loginAction,
    logout: logoutAction,
    setSession,
    clearSession,
    refreshSession,
    isSessionValid,
    updateUser,
    updatePreferences,
    getToken,
    getExpirationDate,
    getTimeUntilExpiration,
  } = useAuthStore();

  // Wrapper para login con navegación y notificaciones
  const login = async (email: string, password: string) => {
    try {
      const success = await loginAction(email, password);
      if (success) {
        toast.success('Sesión iniciada exitosamente');
        navigate('/dashboard');
        return true;
      }
      return false;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error al iniciar sesión';
      toast.error(errorMessage);
      return false;
    }
  };

  // Wrapper para logout con navegación y notificaciones
  const logout = async () => {
    try {
      await logoutAction();
      toast.success('Sesión cerrada exitosamente');
      navigate('/login');
    } catch (error) {
      console.error('Error during logout:', error);
      toast.error('Error al cerrar sesión');
    }
  };

  // Verificar si la sesión está por expirar (menos de 5 minutos)
  const isSessionExpiringSoon = () => {
    const timeUntilExpiration = getTimeUntilExpiration();
    return timeUntilExpiration > 0 && timeUntilExpiration < 5 * 60 * 1000; // 5 minutos
  };

  // Obtener tiempo restante formateado
  const getTimeUntilExpirationFormatted = () => {
    const timeMs = getTimeUntilExpiration();
    if (timeMs <= 0) return '0m';

    const minutes = Math.floor(timeMs / (1000 * 60));
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`;
    }
    return `${minutes}m`;
  };

  return {
    // Estado de autenticación
    isAuthenticated,
    user,
    preferences,
    session,
    token: session?.token ?? null,
    expiresAt: session?.expiresAt ?? null,

    // Acciones principales
    login,
    logout,

    // Gestión de sesión
    setSession,
    clearSession,
    refreshSession,
    isSessionValid,
    isSessionExpiringSoon,

    // Gestión de usuario
    updateUser,
    updatePreferences,

    // Utilidades
    getToken,
    getExpirationDate,
    getTimeUntilExpiration,
    getTimeUntilExpirationFormatted,
  };
}
