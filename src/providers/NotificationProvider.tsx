import { useMemo } from 'react';
import type { ReactNode } from 'react';

import { NotificationContext, type NotificationContextType } from '@/contexts/NotificationContext';
import { useNotifications } from '@/hooks/useNotifications';

interface NotificationProviderProps {
  children: ReactNode;
}

export function NotificationProvider({ children }: Readonly<NotificationProviderProps>) {
  const { notifications, addNotification, removeNotification, clearNotifications } =
    useNotifications();

  const contextValue = useMemo((): NotificationContextType => {
    const showSuccess = (_title: string, _message?: string) => {
      addNotification({ type: 'success', title: _title, message: _message });
    };

    const showError = (_title: string, _message?: string) => {
      addNotification({ type: 'error', title: _title, message: _message });
    };

    const showWarning = (_title: string, _message?: string) => {
      addNotification({ type: 'warning', title: _title, message: _message });
    };

    const showInfo = (_title: string, _message?: string) => {
      addNotification({ type: 'info', title: _title, message: _message });
    };

    return {
      notifications,
      addNotification,
      removeNotification,
      clearNotifications,
      showSuccess,
      showError,
      showWarning,
      showInfo,
    };
  }, [notifications, addNotification, removeNotification, clearNotifications]);

  return (
    <NotificationContext.Provider value={contextValue}>{children}</NotificationContext.Provider>
  );
}
