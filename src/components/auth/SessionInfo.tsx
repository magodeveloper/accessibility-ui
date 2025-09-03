import { useEffect, useState } from 'react';

import { useAuth } from '@/hooks/useAuth';

export function SessionInfo() {
  const {
    isAuthenticated,
    user,
    preferences,
    isSessionExpiringSoon,
    getTimeUntilExpirationFormatted,
    refreshSession,
    logout,
  } = useAuth();

  const [timeLeft, setTimeLeft] = useState<string>('');

  useEffect(() => {
    if (!isAuthenticated) return;

    const updateTimeLeft = () => {
      setTimeLeft(getTimeUntilExpirationFormatted());
    };

    // Actualizar inmediatamente
    updateTimeLeft();

    // Actualizar cada minuto
    const interval = setInterval(updateTimeLeft, 60000);

    return () => clearInterval(interval);
  }, [isAuthenticated, getTimeUntilExpirationFormatted]);

  if (!isAuthenticated || !user) {
    return null;
  }

  const handleRefreshSession = async () => {
    try {
      await refreshSession();
    } catch (error) {
      console.error('Error refreshing session:', error);
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 max-w-md w-full">
      {/* Header */}
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        👤 Información de Sesión
      </h3>

      {/* Información del usuario */}
      <div className="space-y-2 mb-4">
        <p className="text-sm">
          <span className="font-medium">Usuario:</span> {user.name} {user.lastname}
        </p>
        <p className="text-sm">
          <span className="font-medium">Email:</span> {user.email}
        </p>
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Rol:</span>
          <span
            className={`px-2 py-1 text-xs rounded-full ${
              user.role === 'admin' ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'
            }`}
          >
            {user.role}
          </span>
        </div>
      </div>

      {/* Información de la sesión */}
      <div className="space-y-2 border-t pt-4 mb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">⏰ Tiempo restante:</span>
          <span
            className={`px-2 py-1 text-xs rounded font-mono ${
              isSessionExpiringSoon() ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
            }`}
          >
            {timeLeft}
          </span>
        </div>

        {isSessionExpiringSoon() && (
          <div className="flex items-center gap-2 p-2 bg-yellow-50 border border-yellow-200 rounded-md">
            <span className="text-sm text-yellow-800">⚠️ Tu sesión expirará pronto</span>
          </div>
        )}
      </div>

      {/* Preferencias del usuario */}
      {preferences && (
        <div className="space-y-2 border-t pt-4 mb-4">
          <p className="text-sm font-medium">Preferencias:</p>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <span className="font-medium">WCAG:</span> {preferences.wcagVersion}{' '}
              {preferences.wcagLevel}
            </div>
            <div>
              <span className="font-medium">Idioma:</span> {preferences.language.toUpperCase()}
            </div>
            <div>
              <span className="font-medium">Tema:</span> {preferences.visualTheme}
            </div>
            <div>
              <span className="font-medium">Formato:</span> {preferences.reportFormat}
            </div>
          </div>
        </div>
      )}

      {/* Acciones */}
      <div className="flex gap-2 pt-4">
        <button
          onClick={handleRefreshSession}
          className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
        >
          Renovar Sesión
        </button>
        <button
          onClick={() => logout()}
          className="px-4 py-2 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 transition-colors flex items-center gap-2"
        >
          🚪 Cerrar
        </button>
      </div>
    </div>
  );
}
