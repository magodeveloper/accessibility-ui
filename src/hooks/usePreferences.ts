import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { usePreferencesStore } from '@/store/preferencesStore';
import { preferencesService } from '@/api/preferencesService';
import type { UpdatePreferenceDTO } from '@/types/preference.types';

/**
 * Hook personalizado para manejar las preferencias de usuario.
 * Integra Zustand (estado global) + React Query (datos remotos) + i18n.
 */
export function usePreferences(user_id?: number) {
  const {
    preferences,
    setLanguage,
    setTheme,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
    setPreferences,
    resetPreferences,
  } = usePreferencesStore();

  const { i18n } = useTranslation();

  // Cambiar idioma automáticamente al cambiar en preferencias
  React.useEffect(() => {
    i18n.changeLanguage(preferences.language.toLowerCase());
  }, [preferences.language, i18n]);

  // React Query: obtener preferencias desde el backend (simulado con mocks)
  const {
    data,
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['preferences', user_id],
    queryFn: () => preferencesService.getByUserId(user_id!),
    enabled: !!user_id,
    staleTime: 1000 * 60 * 10, // 10 minutos
  });

  // Cargar preferencias al iniciar (si no están ya)
  React.useEffect(() => {
    if (data && data.user_id === user_id) {
      setPreferences(data);
    }
  }, [data, user_id, setPreferences]);

  // Métodos
  const updatePreferences = (update: UpdatePreferenceDTO) => {
    setPreferences(update);
    // Aquí podrías llamar a preferencesService.update(user_id!, update)
  };

  const restoreDefaults = () => {
    resetPreferences();
  };

  return {
    preferences,
    isLoading,
    isError,
    language: preferences.language,
    visual_theme: preferences.visual_theme,
    font_size: preferences.font_size,

    setLanguage,
    setTheme,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
    updatePreferences,
    restoreDefaults,

    refetchPreferences: refetch,
  };
}