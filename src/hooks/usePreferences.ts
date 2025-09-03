import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import { preferencesService } from '@/api/preferencesService';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useUsersStore } from '@/store/usersStore';
import type {
  UpdatePreferenceDTO,
  CreatePreferenceDTO,
  Preference,
} from '@/types/preference.types';
import type { UpdateUserDTO } from '@/types/user.types';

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

  useEffect(() => {
    i18n.changeLanguage(preferences.language.toLowerCase());
  }, [preferences.language, i18n]);

  const { data, isLoading, isError, refetch } = useQuery<Preference>({
    queryKey: ['preferences', user_id],
    queryFn: async () => {
      const result = await preferencesService.getByUserId(user_id!);
      if (!result) throw new Error('No preference found');
      return result;
    },
    enabled: !!user_id && !loadedFromAPI,
    staleTime: 1000 * 60 * 10,
  });

  useEffect(() => {
    if (data && user_id && !loadedFromAPI) {
      setPreferences(data);
    }
  }, [data, user_id, loadedFromAPI, setPreferences]);

  const createMutation = useMutation({
    mutationFn: async (payload: CreatePreferenceDTO) => {
      const result = await preferencesService.create(payload);
      if (!result) throw new Error('Failed to create preference');
      return result;
    },
    onSuccess: (data: Preference) => {
      setPreferences(data);
      queryClient.invalidateQueries({ queryKey: ['preferences', user_id] });
    },
  });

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
    onSuccess: data => {
      if (data) {
        setPreferences(data);
      }
      queryClient.invalidateQueries({ queryKey: ['preferences', user_id] });
    },
  });

  return {
    preferences,
    language: preferences.language,
    visual_theme: preferences.visual_theme,
    font_size: preferences.font_size,
    isLoading,
    isError,
    setLanguage,
    setTheme,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
    resetPreferences,
    createPreferences: createMutation.mutateAsync,
    updatePreferences: updateMutation.mutateAsync,
    updatePreferencesAndUser,
    refetchPreferences: refetch,
  };
}
