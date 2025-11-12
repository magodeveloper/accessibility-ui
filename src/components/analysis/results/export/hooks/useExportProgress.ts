/**
 * @fileoverview Hook personalizado para simular progreso de exportación
 *
 * @module export/hooks/useExportProgress
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2025-11-11
 */

import { toast } from 'sonner';

/**
 * Hook para simular progreso de exportación con toasts
 *
 * @returns Función simulateProgress
 */
export const useExportProgress = () => {
  /**
   * Simula progreso de exportación con updates incrementales
   *
   * @param toastId - ID del toast a actualizar
   * @param format - Nombre del formato que se está exportando
   * @param estimatedTime - Tiempo estimado en milisegundos
   */
  const simulateProgress = async (
    toastId: string | number,
    format: string,
    estimatedTime: number,
  ) => {
    const steps = 10;
    const interval = estimatedTime / steps;

    for (let i = 1; i <= steps; i++) {
      const progress = (i / steps) * 100;
      await new Promise(resolve => setTimeout(resolve, interval));

      if (i < steps) {
        toast.loading(`Generando ${format}... ${Math.round(progress)}%`, {
          id: toastId,
        });
      }
    }
  };

  return { simulateProgress };
};
