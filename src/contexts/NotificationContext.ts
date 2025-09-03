import { createContext, useContext } from 'react';
import type { ReactNode } from 'react';

import type { Notification } from '@/hooks/useNotifications';

/**
 * Tipos de notificación disponibles
 */
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

/**
 * Configuración para una notificación
 */
export interface NotificationConfig {
  title: string;
  message?: string;
  duration?: number;
  persistent?: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

/**
 * Contexto de notificaciones
 * Proporciona funcionalidades para mostrar, gestionar y controlar notificaciones
 * Integrado con Sonner para una experiencia de usuario optimizada
 */
export interface NotificationContextType {
  /** Array de notificaciones activas (vacío cuando se usa Sonner) */
  notifications: Notification[];

  /** Agregar una nueva notificación */
  addNotification: (notification: Omit<Notification, 'id'>) => void;

  /** Remover una notificación específica por ID */
  removeNotification: (id: string) => void;

  /** Limpiar todas las notificaciones */
  clearNotifications: () => void;

  /** Mostrar notificación de éxito */
  showSuccess: (title: string, message?: string) => void;

  /** Mostrar notificación de error */
  showError: (title: string, message?: string) => void;

  /** Mostrar notificación de advertencia */
  showWarning: (title: string, message?: string) => void;

  /** Mostrar notificación informativa */
  showInfo: (title: string, message?: string) => void;

  /** Mostrar notificación con configuración avanzada */
  showNotification: (type: NotificationType, config: NotificationConfig) => void;

  /** Verificar si hay notificaciones activas */
  hasActiveNotifications: () => boolean;

  /** Contar notificaciones por tipo */
  getNotificationCount: (type?: NotificationType) => number;
}

/**
 * Contexto de notificaciones con estado undefined por defecto
 * Debe ser usado dentro de un NotificationProvider
 */
export const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

/**
 * Hook personalizado para usar el contexto de notificaciones
 * Incluye validación automática del proveedor
 */
export const useNotificationContext = (): NotificationContextType => {
  const context = useContext(NotificationContext);

  if (context === undefined) {
    throw new Error(
      'useNotificationContext must be used within a NotificationProvider. ' +
        'Make sure your component is wrapped with <NotificationProvider>.',
    );
  }

  return context;
};

/**
 * Props para el proveedor de notificaciones
 */
export interface NotificationProviderProps {
  children: ReactNode;
  /** Configuración global para las notificaciones */
  defaultConfig?: Partial<NotificationConfig>;
  /** Número máximo de notificaciones simultáneas */
  maxNotifications?: number;
  /** Posición predeterminada de las notificaciones */
  position?:
    | 'top-left'
    | 'top-right'
    | 'bottom-left'
    | 'bottom-right'
    | 'top-center'
    | 'bottom-center';
}

/**
 * Constantes de configuración
 */
export const NOTIFICATION_CONSTANTS = {
  /** Duración predeterminada para notificaciones (ms) */
  DEFAULT_DURATION: 5000,
  /** Duración para notificaciones de éxito (ms) */
  SUCCESS_DURATION: 3000,
  /** Duración para notificaciones de error (ms) */
  ERROR_DURATION: 8000,
  /** Duración para notificaciones persistentes (ms) */
  PERSISTENT_DURATION: 0, // No se ocultan automáticamente
  /** Número máximo de notificaciones por defecto */
  MAX_NOTIFICATIONS: 5,
} as const;
