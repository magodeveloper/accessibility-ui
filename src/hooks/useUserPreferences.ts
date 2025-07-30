// src/hooks/useUserPreferences.ts
import { useAuthStore } from '../store/auth';

export const useUserPreferences = () => {
  const user = useAuthStore(state => state.user);

  return {
    wcagVersion: user?.preferences?.wcag_version ?? '2.2',
    wcagLevel: user?.preferences?.wcag_level ?? 'AA',
    language: user?.preferences?.language ?? 'ES',
    visualTheme: user?.preferences?.visual_theme ?? 'CLARO',
    reportFormat: user?.preferences?.report_format ?? 'PDF',
    notifications: user?.preferences?.notifications_enabled ?? true,
    aiResponseLevel: user?.preferences?.ai_response_level ?? 'INTERMEDIO',
    fontSize: user?.preferences?.font_size ?? 16 // <- agregado aquí
  };
};