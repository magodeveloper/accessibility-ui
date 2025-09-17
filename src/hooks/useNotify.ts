import { useCallback } from 'react';
import { toast } from 'sonner';

/**
 * Hook simplificado para notificaciones usando Sonner directamente
 * No requiere provider, funciona en cualquier parte de la aplicación
 */
export function useNotify() {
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
