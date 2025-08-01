// src/hooks/useAppPreferences.ts
import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { usePreferencesStore } from '@/store/preferencesStore';

export const useAppPreferences = () => {
  const {
    language,
    visual_theme,
    font_size,
    setLanguage,
    setTheme,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
  } = usePreferencesStore();

  const { i18n } = useTranslation();

  useEffect(() => {
    i18n.changeLanguage(language.toLowerCase());
  }, [language, i18n]);

  return {
    language,
    visual_theme,
    font_size,
    setLanguage,
    setTheme,
    setFontSize,
    increaseFontSize,
    decreaseFontSize,
  };
};