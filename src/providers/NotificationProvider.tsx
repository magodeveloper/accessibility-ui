import { useMemo, useCallback } from 'react';
import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { toast } from 'sonner';

import { NotificationContext, type NotificationContextType } from '@/contexts/NotificationContext';

interface NotificationProviderProps {
  children: ReactNode;
}

export function NotificationProvider({ children }: Readonly<NotificationProviderProps>) {
  // Delegamos el manejo de notificaciones a Sonner para evitar duplicación
  const location = useLocation();

  // Función helper para determinar si mostrar notificación según contexto
  const shouldShowNotification = useCallback(
    (_type: string, title: string) => {
      // Filtros para evitar notificaciones irrelevantes
      const currentPath = location.pathname;

      // No mostrar notificaciones de login/auth si ya está en página protegida
      if (
        (title.toLowerCase().includes('login') || title.toLowerCase().includes('auth')) &&
        !['/login', '/register', '/forgot-password'].some(path => currentPath.startsWith(path))
      ) {
        return false;
      }

      // No mostrar notificaciones de análisis si no está en páginas relacionadas
      if (
        title.toLowerCase().includes('análisis') &&
        !['/analytics', '/dashboard', '/history'].some(path => currentPath.startsWith(path))
      ) {
        return false;
      }

      return true;
    },
    [location.pathname],
  );

  const addNotification = useCallback(
    (notification: Parameters<NotificationContextType['addNotification']>[0]) => {
      const { type, title, message } = notification;
      // Mapear directamente a Sonner según el tipo
      switch (type) {
        case 'success':
          toast.success(title, { description: message });
          break;
        case 'error':
          toast.error(title, { description: message });
          break;
        case 'warning':
          toast.warning(title, { description: message });
          break;
        case 'info':
          toast.info(title, { description: message });
          break;
        default:
          toast(title, { description: message });
      }
    },
    [],
  );

  const removeNotification = useCallback((_id: string) => {
    // Sonner maneja automáticamente la eliminación de notificaciones
    // No es necesario hacer nada aquí
  }, []);

  const clearNotifications = useCallback(() => {
    // Limpiar todas las notificaciones de Sonner
    toast.dismiss();
  }, []);

  const contextValue = useMemo((): NotificationContextType => {
    const showSuccess = (_title: string, _message?: string) => {
      if (shouldShowNotification('success', _title)) {
        toast.success(_title, { description: _message });
      }
    };

    const showError = (_title: string, _message?: string) => {
      if (shouldShowNotification('error', _title)) {
        toast.error(_title, { description: _message });
      }
    };

    const showWarning = (_title: string, _message?: string) => {
      if (shouldShowNotification('warning', _title)) {
        toast.warning(_title, { description: _message });
      }
    };

    const showInfo = (_title: string, _message?: string) => {
      if (shouldShowNotification('info', _title)) {
        toast.info(_title, { description: _message });
      }
    };

    return {
      notifications: [], // Array vacío ya que Sonner gestiona las notificaciones
      addNotification,
      removeNotification,
      clearNotifications,
      showSuccess,
      showError,
      showWarning,
      showInfo,
    };
  }, [addNotification, removeNotification, clearNotifications, shouldShowNotification]);

  return (
    <NotificationContext.Provider value={contextValue}>{children}</NotificationContext.Provider>
  );
}
