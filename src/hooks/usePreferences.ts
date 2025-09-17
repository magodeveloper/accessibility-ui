import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { preferencesService } from '../api/preferencesService';
import { usePreferencesStore } from '../store/preferencesStore';
import type {
  Preference,
  CreatePreferenceRequest,
  UpdatePreferenceRequest,
} from '../types/preference.types';

interface PreferencesHookOptions {
  enableAutoRefresh?: boolean;
  refreshInterval?: number;
  onPreferencesUpdated?: (preferences: Preference) => void;
  enableNotifications?: boolean;
}

const DEFAULT_OPTIONS: Required<PreferencesHookOptions> = {
  enableAutoRefresh: false,
  refreshInterval: 30 * 1000, // 30 segundos
  onPreferencesUpdated: () => {},
  enableNotifications: true,
};

export const usePreferences = (options: PreferencesHookOptions = {}) => {
  const queryClient = useQueryClient();
  const mergedOptions = { ...DEFAULT_OPTIONS, ...options };

  const {
    preferences,
    isLoaded,
    setPreferences,
    clearPreferences,
    resetToDefaults,
    setLanguage,
    setVisualTheme,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
    setWcagVersion,
    setWcagLevel,
    setReportFormat,
    setNotificationsEnabled,
    setAiResponseLevel,
    getPreferenceValue,
    updateMultiplePreferences,
  } = usePreferencesStore();

  // Query para obtener preferencias por ID
  const usePreferenceById = (id: number) => {
    return useQuery({
      queryKey: ['preferences', id],
      queryFn: async () => {
        // HARDCODE TEMPORAL PARA PRESENTACIÓN
        if (id === 1) {
          return {
            id: 1,
            userId: 1,
            wcagVersion: '2.2',
            wcagLevel: 'AA',
            language: 'es',
            visualTheme: 'light',
            reportFormat: 'pdf',
            notificationsEnabled: true,
            aiResponseLevel: 'intermediate',
            fontSize: 14,
            createdAt: '2025-09-16T06:33:14.020517',
            updatedAt: '2025-09-16T06:33:14.020517',
          };
        }

        const response = await preferencesService.getById(id);
        return response.data;
      },
      enabled: !!id,
      staleTime: 5 * 60 * 1000, // 5 minutos
    });
  };

  // Query para obtener preferencias por usuario
  const usePreferencesByUserId = (userId: number) => {
    return useQuery({
      queryKey: ['preferences', 'user', userId],
      queryFn: async () => {
        const response = await preferencesService.getByUserId(userId);
        return response.data;
      },
      enabled: !!userId,
      staleTime: mergedOptions.refreshInterval,
      refetchInterval: mergedOptions.enableAutoRefresh ? mergedOptions.refreshInterval : false,
    });
  };

  // Query para obtener todas las preferencias (admin)
  const {
    data: allPreferences,
    isLoading: queryIsLoading,
    error: queryError,
    refetch: refetchAllPreferences,
  } = useQuery({
    queryKey: ['preferences', 'all'],
    queryFn: async () => {
      const response = await preferencesService.getAll();
      return response.data;
    },
    enabled: false, // Solo se ejecuta manualmente
    staleTime: 5 * 60 * 1000,
  });

  // Mutation para crear preferencias
  const createPreferenceMutation = useMutation({
    mutationFn: (data: CreatePreferenceRequest) => preferencesService.create(data),
    onSuccess: response => {
      queryClient.invalidateQueries({ queryKey: ['preferences'] });
      if (response.data) {
        setPreferences(response.data);
        mergedOptions.onPreferencesUpdated?.(response.data);
      }
    },
    onError: (error: Error) => {
      console.error('Error creating preference:', error.message);
    },
  });

  // Mutation para actualizar preferencias
  const updatePreferenceMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdatePreferenceRequest }) =>
      preferencesService.update(id, data),
    onSuccess: response => {
      queryClient.invalidateQueries({ queryKey: ['preferences'] });
      if (response.data) {
        setPreferences(response.data);
        mergedOptions.onPreferencesUpdated?.(response.data);
      }
    },
    onError: (error: Error) => {
      console.error('Error updating preference:', error.message);
    },
  });

  // Mutation para eliminar preferencias
  const deletePreferenceMutation = useMutation({
    mutationFn: (id: number) => preferencesService.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['preferences'] });
      clearPreferences();
    },
    onError: (error: Error) => {
      console.error('Error deleting preference:', error.message);
    },
  });

  // Mutation para crear preferencias por defecto
  const createDefaultMutation = useMutation({
    mutationFn: (userId: number) => preferencesService.createDefault(userId),
    onSuccess: response => {
      queryClient.invalidateQueries({ queryKey: ['preferences'] });
      if (response.data) {
        setPreferences(response.data);
        mergedOptions.onPreferencesUpdated?.(response.data);
      }
    },
    onError: (error: Error) => {
      console.error('Error creating default preferences:', error.message);
    },
  });

  // Mutation para exportar preferencias
  const exportPreferencesMutation = useMutation({
    mutationFn: (userId: number) => preferencesService.exportPreferences(userId),
    onError: (error: Error) => {
      console.error('Error exporting preferences:', error.message);
    },
  });

  // Mutation para importar preferencias
  const importPreferencesMutation = useMutation({
    mutationFn: ({ userId, file }: { userId: number; file: File }) =>
      preferencesService.importPreferences(userId, file),
    onSuccess: response => {
      queryClient.invalidateQueries({ queryKey: ['preferences'] });
      if (response.data) {
        setPreferences(response.data);
        mergedOptions.onPreferencesUpdated?.(response.data);
      }
    },
    onError: (error: Error) => {
      console.error('Error importing preferences:', error.message);
    },
  });

  // Mutation para validar preferencias
  const validatePreferencesMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: UpdatePreferenceRequest }) =>
      preferencesService.updateWithValidation(id, data),
    onSuccess: response => {
      queryClient.invalidateQueries({ queryKey: ['preferences'] });
      if (response.data) {
        setPreferences(response.data);
        mergedOptions.onPreferencesUpdated?.(response.data);
      }
    },
    onError: (error: Error) => {
      console.error('Error validating preferences:', error.message);
    },
  });

  // Funciones de conveniencia para operaciones comunes
  const createPreference = useCallback(
    async (data: CreatePreferenceRequest) => {
      return createPreferenceMutation.mutateAsync(data);
    },
    [createPreferenceMutation],
  );

  const updatePreference = useCallback(
    async (id: number, data: UpdatePreferenceRequest) => {
      return updatePreferenceMutation.mutateAsync({ id, data });
    },
    [updatePreferenceMutation],
  );

  const deletePreference = useCallback(
    async (id: number) => {
      return deletePreferenceMutation.mutateAsync(id);
    },
    [deletePreferenceMutation],
  );

  const createDefaultPreferences = useCallback(
    async (userId: number) => {
      return createDefaultMutation.mutateAsync(userId);
    },
    [createDefaultMutation],
  );

  const exportPreferences = useCallback(
    async (userId: number) => {
      return exportPreferencesMutation.mutateAsync(userId);
    },
    [exportPreferencesMutation],
  );

  const importPreferences = useCallback(
    async (userId: number, file: File) => {
      return importPreferencesMutation.mutateAsync({ userId, file });
    },
    [importPreferencesMutation],
  );

  const validateAndUpdate = useCallback(
    async (id: number, data: UpdatePreferenceRequest) => {
      return validatePreferencesMutation.mutateAsync({ id, data });
    },
    [validatePreferencesMutation],
  );

  // Funciones para refrescar datos
  const refreshAllPreferences = useCallback(async () => {
    await refetchAllPreferences();
  }, [refetchAllPreferences]);

  // Funciones de utilidad para cambios rápidos de preferencias
  const updateTheme = useCallback(
    (theme: string) => {
      setVisualTheme(theme);
      document.documentElement.setAttribute('data-theme', theme);
    },
    [setVisualTheme],
  );

  const updateLanguage = useCallback(
    (language: string) => {
      setLanguage(language);
      document.documentElement.setAttribute('lang', language);
    },
    [setLanguage],
  );

  const updateFontSizeValue = useCallback(
    (size: number) => {
      setFontSize(size);
      document.documentElement.style.fontSize = `${size}px`;
    },
    [setFontSize],
  );

  // Función para resetear a valores por defecto
  const resetPreferences = useCallback(() => {
    resetToDefaults();
    updateTheme('light');
    updateLanguage('en');
    updateFontSizeValue(16);
  }, [resetToDefaults, updateTheme, updateLanguage, updateFontSizeValue]);

  const isLoading = queryIsLoading;
  const error = queryError;

  return {
    // Estado
    preferences,
    allPreferences,
    isLoaded,
    isLoading,
    error,

    // Queries especializadas
    usePreferenceById,
    usePreferencesByUserId,

    // Mutations - funciones directas
    createPreference,
    updatePreference,
    deletePreference,
    createDefaultPreferences,
    exportPreferences,
    importPreferences,
    validateAndUpdate,

    // Mutations - objetos para acceso a estado
    createPreferenceMutation,
    updatePreferenceMutation,
    deletePreferenceMutation,
    createDefaultMutation,
    exportPreferencesMutation,
    importPreferencesMutation,
    validatePreferencesMutation,

    // Funciones de utilidad del store
    setLanguage,
    setVisualTheme,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
    setWcagVersion,
    setWcagLevel,
    setReportFormat,
    setNotificationsEnabled,
    setAiResponseLevel,
    getPreferenceValue,
    updateMultiplePreferences,
    clearPreferences,

    // Funciones de utilidad avanzadas
    updateTheme,
    updateLanguage,
    updateFontSizeValue,
    resetPreferences,
    refreshAllPreferences,

    // Estado de mutaciones
    isCreating: createPreferenceMutation.isPending,
    isUpdating: updatePreferenceMutation.isPending,
    isDeleting: deletePreferenceMutation.isPending,
    isExporting: exportPreferencesMutation.isPending,
    isImporting: importPreferencesMutation.isPending,
    isValidating: validatePreferencesMutation.isPending,
  };
};

export default usePreferences;
