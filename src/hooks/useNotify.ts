/**
 * @fileoverview Hook de notificaciones toast usando Sonner
 * @author AccessibilityApp Team
 * @version 1.0.0
 * @description
 * Hook personalizado que proporciona una interfaz unificada para mostrar notificaciones
 * toast en la aplicación usando la librería Sonner. No requiere provider adicional
 * y puede ser usado en cualquier componente.
 *
 * @features
 * - Notificaciones de éxito, error, advertencia e información
 * - Soporte para título y mensaje descriptivo
 * - Dismiss individual o global de notificaciones
 * - Callbacks memoizados para optimización de renders
 * - Integración directa con Sonner toast
 * - API simple y consistente
 *
 */

import { useCallback } from 'react';
import { toast } from 'sonner';

/**
 * Hook de notificaciones toast con Sonner
 * @returns {object} Funciones para mostrar y controlar notificaciones
 */
export function useNotify() {
  /**
   * Mostrar notificación de éxito
   * @param {string} title - Título de la notificación
   * @param {string} [message] - Mensaje descriptivo opcional
   */
  const showSuccess = useCallback((title: string, message?: string) => {
    toast.success(title, { description: message });
  }, []);

  /**
   * Mostrar notificación de error
   * @param {string} title - Título de la notificación
   * @param {string} [message] - Mensaje descriptivo opcional
   */
  const showError = useCallback((title: string, message?: string) => {
    toast.error(title, { description: message });
  }, []);

  /**
   * Mostrar notificación de advertencia
   * @param {string} title - Título de la notificación
   * @param {string} [message] - Mensaje descriptivo opcional
   */
  const showWarning = useCallback((title: string, message?: string) => {
    toast.warning(title, { description: message });
  }, []);

  /**
   * Mostrar notificación informativa
   * @param {string} title - Título de la notificación
   * @param {string} [message] - Mensaje descriptivo opcional
   */
  const showInfo = useCallback((title: string, message?: string) => {
    toast.info(title, { description: message });
  }, []);

  /**
   * Cerrar notificación(es)
   * @param {string} [id] - ID específico de notificación a cerrar. Si se omite, cierra todas
   */
  const dismiss = useCallback((id?: string) => {
    if (id) {
      toast.dismiss(id);
    } else {
      toast.dismiss();
    }
  }, []);

  return {
    showSuccess,
    showError,
    showWarning,
    showInfo,
    dismiss,
  };
}
