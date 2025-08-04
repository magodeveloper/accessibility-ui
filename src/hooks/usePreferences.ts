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
 * Hook personalizado para manejar las preferencias del usuario autenticado.
 * Integra Zustand (estado local), React Query (datos remotos) e i18n.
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
  } = usePreferencesStore();

  const { currentUser, updateUser } = useUsersStore();
  const { i18n } = useTranslation();
  const queryClient = useQueryClient();

  const user_id = currentUser?.id;

  // Cambiar idioma de la app al cambiar el idioma en preferencias
  React.useEffect(() => {
    i18n.changeLanguage(preferences.language.toLowerCase());
  }, [preferences.language, i18n]);

  // Obtener preferencias por ID de usuario
  const { data, isLoading, isError, refetch } = useQuery<Preference>({
    queryKey: ['preferences', user_id],
    queryFn: async () => {
      const result = await preferencesService.getByUserId(user_id!);
      if (!result) throw new Error('No preference found');
      return result;
    },
    enabled: !!user_id,
    staleTime: 1000 * 60 * 10,
  });

  // Inicializar preferencias al obtener datos
  React.useEffect(() => {
    if (data && data.user_id === user_id) {
      setPreferences(data);
    }
  }, [data, user_id, setPreferences]);

  // Crear preferencias
  const createMutation = useMutation({
    mutationFn: (payload: CreatePreferenceDTO) =>
      preferencesService.create(payload),
    onSuccess: (data) => {
      setPreferences(data);
      queryClient.invalidateQueries({ queryKey: ['preferences', user_id] });
    },
  });

  // Actualizar preferencias (y opcionalmente usuario)
  const updateMutation = useMutation({
    mutationFn: async ({
      preferences,
      user,
    }: {
      preferences: UpdatePreferenceDTO;
      user?: UpdateUserDTO;
    }) => {
      const updated = await preferencesService.update(user_id!, preferences);
      if (user) {
        updateUser(user_id!, user);
      }
      return updated;
    },
    onSuccess: (data) => {
      setPreferences(data);
      queryClient.invalidateQueries({ queryKey: ['preferences', user_id] });
    },
  });

  const restoreDefaults = () => resetPreferences();

  return {
    // Datos actuales
    preferences,
    language: preferences.language,
    visual_theme: preferences.visual_theme,
    font_size: preferences.font_size,

    // Estado de carga y error
    isLoading,
    isError,

    // Actualizaciones reactivas
    setLanguage,
    setTheme,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,

    // Mutaciones
    createPreferences: createMutation.mutateAsync,
    updatePreferences: updateMutation.mutateAsync,
    restoreDefaults,

    // Control
    refetchPreferences: refetch,
  };
}