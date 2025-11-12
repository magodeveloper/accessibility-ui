/**
 * @fileoverview Hook para gestionar historial de exportaciones en localStorage
 *
 * @module export/hooks/useExportHistory
 *
 * @author Accessibility Team
 * @version 1.0.0
 * @since 2025-11-11
 */

import { useState, useEffect, useCallback } from 'react';

import type { ExportHistoryItem } from '../types/export.types';

const EXPORT_HISTORY_KEY = 'accessibility_export_history';
const MAX_HISTORY_ITEMS = 10;

/**
 * Hook para gestionar el historial de exportaciones
 *
 * @returns Estado y funciones para manejar el historial
 */
export const useExportHistory = () => {
  const [history, setHistory] = useState<ExportHistoryItem[]>([]);

  /**
   * Obtiene el historial desde localStorage
   */
  const getHistory = useCallback((): ExportHistoryItem[] => {
    try {
      const stored = localStorage.getItem(EXPORT_HISTORY_KEY);
      if (!stored) return [];

      const parsedHistory = JSON.parse(stored);
      return parsedHistory.map((item: ExportHistoryItem) => ({
        ...item,
        timestamp: new Date(item.timestamp),
      }));
    } catch {
      return [];
    }
  }, []);

  /**
   * Agrega un item al historial
   */
  const addToHistory = useCallback(
    (item: Omit<ExportHistoryItem, 'id' | 'timestamp'>) => {
      try {
        const currentHistory = getHistory();
        const newItem: ExportHistoryItem = {
          ...item,
          id: `${Date.now()}-${Math.random().toString(36).substring(7)}`,
          timestamp: new Date(),
        };

        const updatedHistory = [newItem, ...currentHistory].slice(0, MAX_HISTORY_ITEMS);
        localStorage.setItem(EXPORT_HISTORY_KEY, JSON.stringify(updatedHistory));
        setHistory(updatedHistory);
      } catch (error) {
        console.error('Error guardando historial de exportación:', error);
      }
    },
    [getHistory],
  );

  /**
   * Limpia todo el historial
   */
  const clearHistory = useCallback(() => {
    try {
      localStorage.removeItem(EXPORT_HISTORY_KEY);
      setHistory([]);
    } catch (error) {
      console.error('Error limpiando historial:', error);
    }
  }, []);

  /**
   * Carga el historial al montar el componente
   */
  useEffect(() => {
    setHistory(getHistory());
  }, [getHistory]);

  return {
    history,
    addToHistory,
    clearHistory,
    refreshHistory: () => setHistory(getHistory()),
  };
};
