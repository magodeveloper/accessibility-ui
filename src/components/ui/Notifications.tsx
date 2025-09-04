import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import '../../styles/notifications.css';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';
export type NotificationPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;
  persistent?: boolean;
  /** Clave de traducción para el título (sobrescribe title si se proporciona) */
  titleKey?: string;
  /** Clave de traducción para el mensaje (sobrescribe message si se proporciona) */
  messageKey?: string;
}

interface NotificationItemProps extends Notification {
  onRemove: (id: string) => void;
}

interface NotificationsProps {
  position?: NotificationPosition;
}

// Hook simulado para notificaciones (debe ser implementado en contexto real)
const useNotifications = () => {
  const [notifications] = useState<Notification[]>([]);
  const removeNotification = useCallback((id: string) => {
    console.log('Remove notification:', id);
  }, []);

  return { notifications, removeNotification };
};

// Configuración de estilos memoizada
const notificationStyles = {
  icons: {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️',
  },
  iconBgColors: {
    success: 'bg-green-100',
    error: 'bg-red-100',
    warning: 'bg-yellow-100',
    info: 'bg-blue-100',
  },
  bgColors: {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    warning: 'bg-yellow-50 border-yellow-200',
    info: 'bg-blue-50 border-blue-200',
  },
  textColors: {
    success: 'text-green-800',
    error: 'text-red-800',
    warning: 'text-yellow-800',
    info: 'text-blue-800',
  },
  progressColors: {
    success: 'bg-green-500',
    error: 'bg-red-500',
    warning: 'bg-yellow-500',
    info: 'bg-blue-500',
  },
} as const;

// Configuración de posiciones memoizada
const positionClasses = {
  'top-right': 'top-4 right-4',
  'top-left': 'top-4 left-4',
  'bottom-right': 'bottom-4 right-4',
  'bottom-left': 'bottom-4 left-4',
} as const;

/**
 * Componente de icono optimizado con React.memo
 */
const NotificationIcon = React.memo<{ type: NotificationType }>(({ type }) => {
  return (
    <div
      className={`w-8 h-8 rounded-full flex items-center justify-center ${notificationStyles.iconBgColors[type]}`}
      aria-hidden="true"
    >
      <span className="text-sm">{notificationStyles.icons[type]}</span>
    </div>
  );
});

NotificationIcon.displayName = 'NotificationIcon';

/**
 * Componente de notificación individual optimizado con React.memo
 */
const NotificationItem = React.memo<NotificationItemProps>(
  ({
    id,
    type,
    title,
    message,
    titleKey,
    messageKey,
    duration = 5000,
    persistent = false,
    onRemove,
  }) => {
    const { t } = useTranslation();
    const [isVisible, setIsVisible] = useState(false);
    const [isRemoving, setIsRemoving] = useState(false);
    const [progress, setProgress] = useState(100);

    // Resolver títulos y mensajes con traducción
    const displayTitle = titleKey ? t(titleKey) : title;
    const displayMessage = messageKey ? t(messageKey) : message;

    const handleRemove = useCallback(() => {
      setIsRemoving(true);
      setTimeout(() => {
        onRemove(id);
      }, 300); // Tiempo de animación
    }, [onRemove, id]);

    useEffect(() => {
      // Mostrar notificación con delay para animación
      const showTimer = setTimeout(() => {
        setIsVisible(true);
      }, 50);

      // Auto-remove para notificaciones no persistentes
      let removeTimer: number;
      let progressInterval: number;

      if (!persistent && duration > 0) {
        removeTimer = window.setTimeout(handleRemove, duration);

        // Animar barra de progreso
        const interval = 50; // Update cada 50ms
        const decrementValue = (100 * interval) / duration;

        progressInterval = window.setInterval(() => {
          setProgress(prev => {
            const newValue = prev - decrementValue;
            return newValue <= 0 ? 0 : newValue;
          });
        }, interval);
      }

      return () => {
        clearTimeout(showTimer);
        clearTimeout(removeTimer);
        clearInterval(progressInterval);
      };
    }, [duration, persistent, handleRemove]);

    // Calcular clase de ancho para la barra de progreso
    const getProgressWidthClass = (progressValue: number) => {
      if (progressValue >= 75) return 'w-3/4';
      if (progressValue >= 50) return 'w-1/2';
      if (progressValue >= 25) return 'w-1/4';
      return 'w-0';
    };

    return (
      <div
        role="alert"
        {...(type === 'error'
          ? { 'aria-live': 'assertive' as const }
          : { 'aria-live': 'polite' as const })}
        className={`
          transform transition-all duration-300 ease-in-out
          ${
            isVisible && !isRemoving
              ? 'translate-x-0 opacity-100 scale-100'
              : 'translate-x-full opacity-0 scale-95'
          }
          ${notificationStyles.bgColors[type]}
          border rounded-lg p-4 shadow-lg max-w-md w-full
          focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500
        `}
      >
        <div className="flex items-start space-x-3">
          <NotificationIcon type={type} />

          <div className="flex-1 min-w-0">
            <h4 className={`text-sm font-semibold ${notificationStyles.textColors[type]}`}>
              {displayTitle}
            </h4>
            {displayMessage && (
              <p className={`text-sm mt-1 ${notificationStyles.textColors[type]} opacity-90`}>
                {displayMessage}
              </p>
            )}
          </div>

          <button
            onClick={handleRemove}
            aria-label={t('common.close', 'Cerrar notificación')}
            className={`
              text-gray-400 hover:text-gray-600 focus:text-gray-600
              transition-colors duration-200
              text-lg font-bold leading-none
              p-1 -m-1 rounded
              focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-blue-500
            `}
          >
            ×
          </button>
        </div>

        {!persistent && duration > 0 && (
          <div className="mt-3" aria-label={t('common.timeRemaining', 'Tiempo restante')}>
            <div className="h-1 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ease-linear ${notificationStyles.progressColors[type]} ${getProgressWidthClass(progress)}`}
                aria-hidden="true"
              />
            </div>
          </div>
        )}
      </div>
    );
  },
);

NotificationItem.displayName = 'NotificationItem';

/**
 * Componente principal de notificaciones optimizado con React.memo
 */
const Notifications = React.memo<NotificationsProps>(({ position = 'top-right' }) => {
  const { notifications, removeNotification } = useNotifications();

  const handleRemove = useCallback(
    (id: string) => {
      removeNotification(id);
    },
    [removeNotification],
  );

  return (
    <div className={`fixed z-50 space-y-3 ${positionClasses[position]} max-w-sm w-full`}>
      {notifications.map(notification => (
        <NotificationItem
          key={notification.id}
          id={notification.id}
          type={notification.type}
          title={notification.title}
          message={notification.message}
          titleKey={notification.titleKey}
          messageKey={notification.messageKey}
          duration={notification.duration}
          persistent={notification.persistent}
          onRemove={handleRemove}
        />
      ))}
    </div>
  );
});

Notifications.displayName = 'Notifications';

export default Notifications;

interface NotificationContainerProps {
  notifications: Notification[];
  onRemove: (_id: string) => void;
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
}

export function NotificationContainer({
  notifications,
  onRemove,
  position = 'top-right',
}: Readonly<NotificationContainerProps>) {
  const positionClasses = {
    'top-right': 'top-4 right-4',
    'top-left': 'top-4 left-4',
    'bottom-right': 'bottom-4 right-4',
    'bottom-left': 'bottom-4 left-4',
  };

  return (
    <div className={`fixed ${positionClasses[position]} z-50 space-y-3`}>
      {notifications.map(notification => (
        <NotificationItem key={notification.id} {...notification} onRemove={onRemove} />
      ))}
    </div>
  );
}
