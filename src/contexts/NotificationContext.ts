import { createContext } from 'react';

import type { Notification } from '@/hooks/useNotifications';

export interface NotificationContextType {
  notifications: Notification[];
  addNotification: (_notification: Omit<Notification, 'id'>) => void;
  removeNotification: (_id: string) => void;
  clearNotifications: () => void;
  showSuccess: (_title: string, _message?: string) => void;
  showError: (_title: string, _message?: string) => void;
  showWarning: (_title: string, _message?: string) => void;
  showInfo: (_title: string, _message?: string) => void;
}

export const NotificationContext = createContext<NotificationContextType | undefined>(undefined);
