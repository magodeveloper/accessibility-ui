import { useContext } from 'react';

import { NotificationContext, type NotificationContextType } from '@/contexts/NotificationContext';

/**
 * Hook para usar el contexto de notificaciones
 * Debe ser usado dentro de un NotificationProvider
 */
export function useNotify(): NotificationContextType {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotify must be used within a NotificationProvider');
  }
  return context;
}
