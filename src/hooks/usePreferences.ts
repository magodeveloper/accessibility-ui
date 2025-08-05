import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';

import { usePreferencesStore } from '@/store/preferencesStore';
import { useUsersStore } from '@/store/usersStore';
import { preferencesService } from '@/api/preferencesService';

import type {
  UpdatePreferenceDTO,
  CreatePreferenceDTO,
  Preference,
} from '@/types/preference.types';
import type { UpdateUserDTO } from '@/types/user.types';

/**
 * Hook personalizado para manejar las preferencias del usuario autenticado o anónimo.
 * Integra Zustand, React Query e i18n.
 */
export function usePreferences() {
  const {
    preferences,
    setPreferences,
    resetPreferences,
    setLanguage,
    setTheme,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
    updatePreferencesAndUser,
    loadedFromAPI,
  } = usePreferencesStore();

  const { currentUser, updateUser } = useUsersStore();
  const { i18n } = useTranslation();
  const queryClient = useQueryClient();

  const user_id = currentUser?.id;

  // Cambiar idioma de la app cuando cambia en preferencias
  React.useEffect(() => {
    i18n.changeLanguage(preferences.language.toLowerCase());
  }, [preferences.language, i18n]);

  // Cargar preferencias remotas (solo si usuario autenticado)
  const { data, isLoading, isError, refetch } = useQuery<Preference>({
    queryKey: ['preferences', user_id],
    queryFn: async () => {
      const result = await preferencesService.getByUserId(user_id!);
      if (!result) throw new Error('No preference found');
      return result;
    },
    enabled: !!user_id && !loadedFromAPI, // solo si no se cargó ya
    staleTime: 1000 * 60 * 10,
  });

  // Inicializar preferencias desde API solo si aún no se cargaron
  React.useEffect(() => {
    if (data && user_id && !loadedFromAPI) {
      setPreferences(data);
    }
  }, [data, user_id, loadedFromAPI, setPreferences]);

  // Crear preferencias (solo para nuevos usuarios)
  const createMutation = useMutation({
    mutationFn: (payload: CreatePreferenceDTO) =>
      preferencesService.create(payload),
    onSuccess: (data) => {
      setPreferences(data);
      queryClient.invalidateQueries({ queryKey: ['preferences', user_id] });
    },
  });

  // Actualizar preferencias y opcionalmente datos del usuario
  const updateMutation = useMutation({
    mutationFn: async ({
      preferences,
      user,
    }: {
      preferences: UpdatePreferenceDTO;
      user?: UpdateUserDTO;
    }) => {
      const updated = await preferencesService.update(user_id!, preferences);
      if (user) updateUser(user_id!, user);
      return updated;
    },
    onSuccess: (data) => {
      setPreferences(data);
      queryClient.invalidateQueries({ queryKey: ['preferences', user_id] });
    },
  });

  return {
    // Preferencias actuales
    preferences,
    language: preferences.language,
    visual_theme: preferences.visual_theme,
    font_size: preferences.font_size,

    // Estado
    isLoading,
    isError,

    // Acciones locales
    setLanguage,
    setTheme,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
    resetPreferences,

    // Mutaciones
    createPreferences: createMutation.mutateAsync,
    updatePreferences: updateMutation.mutateAsync,
    updatePreferencesAndUser,

    // Control de sincronización
    refetchPreferences: refetch,
  };
}