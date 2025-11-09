/**
 * @fileoverview Hook personalizado para gestión completa de preferencias de usuario
 * @module hooks/usePreferences
 * @description
 * Hook de React que proporciona una API completa para operaciones CRUD de preferencias
 * con integración a react-query para caching, react-i18next para traducciones y
 * Zustand store para estado global. Combina operaciones del backend con gestión local.
 *
 * @version 1.0.0
 * @since 1.0.0
 *
 * @author AccessibilityApp Team
 *
 * @features
 * **Operaciones CRUD:**
 * - Crear preferencias (create, createDefault)
 * - Leer preferencias (getById, getByUserId, getAll)
 * - Actualizar preferencias (update, validateAndUpdate)
 * - Eliminar preferencias (delete)
 *
 * **Operaciones Especiales:**
 * - Exportar preferencias a archivo
 * - Importar preferencias desde archivo
 * - Validación previa antes de actualizar
 * - Resetear a valores por defecto
 *
 * **Gestión Local (Zustand Store):**
 * - Cambios inmediatos en UI sin backend
 * - Sincronización con localStorage
 * - Setters individuales por preferencia
 * - Getters para valores específicos
 *
 * **React Query Integration:**
 * - Caching inteligente (5 min staleTime)
 * - Invalidación automática de cache
 * - Auto-refresh opcional configurable
 * - Estados de loading/error por mutación
 *
 * @architecture
 * ```
 * usePreferences
 * ├── React Query Layer
 * │   ├── Queries (getById, getByUserId, getAll)
 * │   ├── Mutations (create, update, delete, etc.)
 * │   └── Cache Management (invalidación automática)
 * ├── Zustand Store Layer
 * │   ├── Local State (preferences, isLoaded)
 * │   ├── Setters (setLanguage, setTheme, etc.)
 * │   └── Persistence (localStorage sync)
 * └── Utility Functions
 *     ├── Theme Management (DOM updates)
 *     ├── Language Management (i18n sync)
 *     └── Font Size Management (CSS updates)
 *
 * @options PreferencesHookOptions
 * @property {boolean} [enableAutoRefresh=false] - Auto-refetch de queries
 * @property {number} [refreshInterval=30000] - Intervalo de refresh (ms)
 * @property {Function} [onPreferencesUpdated] - Callback después de actualizar
 * @property {boolean} [enableNotifications=true] - Mostrar notificaciones (future use)
 *
 * @returns {UsePreferencesReturn} API completa del hook
 *
 * **Estado:**
 * @property {Preference} preferences - Preferencias actuales (store)
 * @property {Preference[]} allPreferences - Todas las preferencias (admin)
 * @property {boolean} isLoaded - Store cargado desde localStorage
 * @property {boolean} isLoading - Query en progreso
 * @property {Error | null} error - Error de query
 *
 * **Queries Especializadas:**
 * @property {Function} usePreferenceById - Query por ID (retorna useQuery)
 * @property {Function} usePreferencesByUserId - Query por userId (retorna useQuery)
 *
 * **Mutations (Funciones Async):**
 * @property {Function} createPreference - Crear nueva preferencia
 * @property {Function} updatePreference - Actualizar preferencia existente
 * @property {Function} deletePreference - Eliminar preferencia
 * @property {Function} createDefaultPreferences - Crear preferencias por defecto
 * @property {Function} exportPreferences - Exportar a archivo
 * @property {Function} importPreferences - Importar desde archivo
 * @property {Function} validateAndUpdate - Actualizar con validación previa
 *
 * **Mutations (Objetos con Estado):**
 * @property {UseMutationResult} createPreferenceMutation - Estado completo de creación
 * @property {UseMutationResult} updatePreferenceMutation - Estado completo de actualización
 * @property {UseMutationResult} deletePreferenceMutation - Estado completo de eliminación
 * @property {UseMutationResult} createDefaultMutation - Estado completo de default
 * @property {UseMutationResult} exportPreferencesMutation - Estado completo de export
 * @property {UseMutationResult} importPreferencesMutation - Estado completo de import
 * @property {UseMutationResult} validatePreferencesMutation - Estado completo de validación
 *
 * **Setters del Store:**
 * @property {Function} setLanguage - Cambiar idioma (es/en)
 * @property {Function} setVisualTheme - Cambiar tema (light/dark)
 * @property {Function} setFontSize - Cambiar tamaño de fuente (10-30)
 * @property {Function} increaseFontSize - Incrementar fuente (+1)
 * @property {Function} decreaseFontSize - Decrementar fuente (-1)
 * @property {Function} setWcagVersion - Cambiar versión WCAG (2.0/2.1/2.2)
 * @property {Function} setWcagLevel - Cambiar nivel WCAG (A/AA/AAA)
 * @property {Function} setReportFormat - Cambiar formato de reporte
 * @property {Function} setNotificationsEnabled - Toggle notificaciones
 * @property {Function} setAiResponseLevel - Cambiar nivel AI (basic/intermediate/detailed)
 * @property {Function} getPreferenceValue - Obtener valor individual
 * @property {Function} updateMultiplePreferences - Actualizar varias a la vez
 * @property {Function} clearPreferences - Limpiar store
 *
 * **Utilidades Avanzadas:**
 * @property {Function} updateTheme - Cambiar tema + actualizar DOM
 * @property {Function} updateLanguage - Cambiar idioma + actualizar DOM
 * @property {Function} updateFontSizeValue - Cambiar fuente + actualizar CSS
 * @property {Function} resetPreferences - Resetear todo a defaults
 * @property {Function} refreshAllPreferences - Refetch manual de todas
 *
 * **Estados de Mutaciones:**
 * @property {boolean} isCreating - Creación en progreso
 * @property {boolean} isUpdating - Actualización en progreso
 * @property {boolean} isDeleting - Eliminación en progreso
 * @property {boolean} isExporting - Exportación en progreso
 * @property {boolean} isImporting - Importación en progreso
 * @property {boolean} isValidating - Validación en progreso
 *
 * @queries React Query Keys
 * - ['preferences', id] - Preferencia por ID
 * - ['preferences', 'user', userId] - Preferencia por usuario
 * - ['preferences', 'all'] - Todas las preferencias (admin)
 *
 * @caching
 * - staleTime: 5 minutos (queries específicas)
 * - staleTime: configurable (query por usuario con auto-refresh)
 * - Invalidación automática después de mutaciones
 * - Cache manual con refreshAllPreferences()
 *
 * @i18n Consideraciones
 * Este hook NO muestra mensajes directamente al usuario.
 * Los errores se capturan en onError y deben ser manejados por el componente consumidor.
 * Se recomienda usar toast/notifications en el componente para feedback al usuario.
 *
 * @notes
 * - Los console.error solo aparecen en desarrollo (condicionados a DEV)
 * - Las mutations invalidan automáticamente todas las queries de preferencias
 * - updateTheme/updateLanguage/updateFontSizeValue actualizan el DOM directamente
 * - resetPreferences resetea tanto el store como el DOM a valores por defecto
 * - Las preferencias locales (store) tienen prioridad sobre las del backend
 *
 * @performance
 * - React Query cachea las queries (evita requests duplicados)
 * - Zustand store persiste en localStorage (carga rápida)
 * - Queries deshabilitadas por defecto (enabled: false para getAll)
 * - Auto-refresh opcional y configurable (default: disabled)
 * - useCallback para funciones estables
 *
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { preferencesService } from '../api/services/preferencesService';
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
      if (import.meta.env.DEV) {
        console.error('Error creating preference:', error.message);
      }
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
      if (import.meta.env.DEV) {
        console.error('Error updating preference:', error.message);
      }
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
      if (import.meta.env.DEV) {
        console.error('Error deleting preference:', error.message);
      }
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
      if (import.meta.env.DEV) {
        console.error('Error creating default preferences:', error.message);
      }
    },
  });

  // Mutation para exportar preferencias
  const exportPreferencesMutation = useMutation({
    mutationFn: (userId: number) => preferencesService.exportPreferences(userId),
    onError: (error: Error) => {
      if (import.meta.env.DEV) {
        console.error('Error exporting preferences:', error.message);
      }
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
      if (import.meta.env.DEV) {
        console.error('Error importing preferences:', error.message);
      }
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
      if (import.meta.env.DEV) {
        console.error('Error validating preferences:', error.message);
      }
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
      document.documentElement.dataset.theme = theme;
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
