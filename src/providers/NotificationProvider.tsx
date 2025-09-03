import { useMemo, useCallback } from 'react';
import type { ReactNode } from 'react';
import { toast } from 'sonner';

import {
  NotificationContext,
  type NotificationContextType,
  type NotificationType,
  type NotificationConfig,
} from '@/contexts/NotificationContext';

interface NotificationProviderProps {
  children: ReactNode;
}

export function NotificationProvider({ children }: Readonly<NotificationProviderProps>) {
  // Funciones simplificadas para manejar notificaciones con Sonner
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
    toast.dismiss(_id);
  }, []);

  const clearNotifications = useCallback(() => {
    // Limpiar todas las notificaciones de Sonner
    toast.dismiss();
  }, []);

  // Funciones helper específicas para cada tipo de notificación
  const showSuccess = useCallback((title: string, message?: string) => {
    toast.success(title, { description: message });
  }, []);

  const showError = useCallback((title: string, message?: string) => {
    toast.error(title, { description: message });
  }, []);

  const showWarning = useCallback((title: string, message?: string) => {
    toast.warning(title, { description: message });
  }, []);

  const showInfo = useCallback((title: string, message?: string) => {
    toast.info(title, { description: message });
  }, []);

  const showNotification = useCallback((type: NotificationType, config: NotificationConfig) => {
    const options = {
      description: config.message,
      duration: config.duration,
      action: config.action
        ? {
            label: config.action.label,
            onClick: config.action.onClick,
          }
        : undefined,
    };

    switch (type) {
      case 'success':
        toast.success(config.title, options);
        break;
      case 'error':
        toast.error(config.title, options);
        break;
      case 'warning':
        toast.warning(config.title, options);
        break;
      case 'info':
        toast.info(config.title, options);
        break;
    }
  }, []);

  const hasActiveNotifications = useCallback((): boolean => {
    // Como usamos Sonner, no tenemos acceso directo a las notificaciones activas
    // Retornamos false por simplicidad, pero podría implementarse si es necesario
    return false;
  }, []);

  const getNotificationCount = useCallback((_type?: NotificationType): number => {
    // Como usamos Sonner, no podemos contar las notificaciones activas
    // Retornamos 0 por simplicidad, pero podría implementarse si es necesario
    return 0;
  }, []);

  // Valor del contexto con funciones memoizadas
  const contextValue = useMemo(
    (): NotificationContextType => ({
      notifications: [], // Array vacío ya que Sonner gestiona las notificaciones
      addNotification,
      removeNotification,
      clearNotifications,
      showSuccess,
      showError,
      showWarning,
      showInfo,
      showNotification,
      hasActiveNotifications,
      getNotificationCount,
    }),
    [
      addNotification,
      removeNotification,
      clearNotifications,
      showSuccess,
      showError,
      showWarning,
      showInfo,
      showNotification,
      hasActiveNotifications,
      getNotificationCount,
    ],
  );

  return (
    <NotificationContext.Provider value={contextValue}>{children}</NotificationContext.Provider>
  );
}
