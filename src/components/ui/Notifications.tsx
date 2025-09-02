import { useEffect, useState, useCallback } from 'react';

export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface Notification {
  id: string;
  type: NotificationType;
  title: string;
  message?: string;
  duration?: number;
  persistent?: boolean;
}

interface NotificationItemProps extends Notification {
  onRemove: (_id: string) => void;
}

function NotificationIcon({ type }: Readonly<{ type: NotificationType }>) {
  const icons = {
    success: '✅',
    error: '❌',
    warning: '⚠️',
    info: 'ℹ️',
  };

  const bgColors = {
    success: 'bg-green-100',
    error: 'bg-red-100',
    warning: 'bg-yellow-100',
    info: 'bg-blue-100',
  };

  return (
    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${bgColors[type]}`}>
      <span className="text-sm">{icons[type]}</span>
    </div>
  );
}

function NotificationItem({
  id,
  type,
  title,
  message,
  duration = 5000,
  persistent = false,
  onRemove,
}: Readonly<NotificationItemProps>) {
  const [isVisible, setIsVisible] = useState(false);
  const [isRemoving, setIsRemoving] = useState(false);

  const handleRemove = useCallback(() => {
    setIsRemoving(true);
    setTimeout(() => {
      onRemove(id);
    }, 300);
  }, [onRemove, id]);

  useEffect(() => {
    if (!persistent && duration) {
      const showTimer = setTimeout(() => {
        setIsVisible(true);
      }, 100);

      const removeTimer = setTimeout(() => {
        handleRemove();
      }, duration);

      return () => {
        clearTimeout(showTimer);
        clearTimeout(removeTimer);
      };
    }
  }, [duration, persistent, handleRemove]);

  const bgColors = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    warning: 'bg-yellow-50 border-yellow-200',
    info: 'bg-blue-50 border-blue-200',
  };

  const textColors = {
    success: 'text-green-800',
    error: 'text-red-800',
    warning: 'text-yellow-800',
    info: 'text-blue-800',
  };

  return (
    <div
      className={`
        transform transition-all duration-300 ease-in-out
        ${
          isVisible && !isRemoving
            ? 'translate-x-0 opacity-100 scale-100'
            : 'translate-x-full opacity-0 scale-95'
        }
        ${bgColors[type]}
        border rounded-lg p-4 shadow-lg max-w-md w-full
      `}
    >
      <div className="flex items-start space-x-3">
        <NotificationIcon type={type} />

        <div className="flex-1 min-w-0">
          <h4 className={`text-sm font-semibold ${textColors[type]}`}>{title}</h4>
          {message && <p className={`text-sm mt-1 ${textColors[type]} opacity-90`}>{message}</p>}
        </div>

        <button
          onClick={handleRemove}
          className={`
            text-gray-400 hover:text-gray-600 transition-colors
            text-lg font-bold leading-none
          `}
        >
          ×
        </button>
      </div>

      {!persistent && duration > 0 && (
        <div className="mt-3">
          <div className="h-1 bg-gray-200 rounded-full">
            <div
              className={`h-full w-0 transition-all ease-linear ${textColors[type]} opacity-60`}
            />
          </div>
        </div>
      )}
    </div>
  );
}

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
