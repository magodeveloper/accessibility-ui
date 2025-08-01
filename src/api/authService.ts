import { fetcher } from './fetcher';
import { DefaultSettings } from '@/constants/defaultSettings';
import type { LoginRequest, LoginResponse, User } from '@/types/user.types';

const USERS_URL = '/mocks/users.json';

export const authService = {
  login: async ({ email, password }: LoginRequest): Promise<LoginResponse> => {
    const users = await fetcher<User[]>(USERS_URL);
    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
      throw new Error('Credenciales inválidas');
    }

    // Simulación de token
    const token = 'mocked-jwt-token';

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        preferences: {
          wcag_version: DefaultSettings.wcag_version,
          wcag_level: DefaultSettings.wcag_level,
          language: DefaultSettings.language,
          visual_theme: DefaultSettings.visual_theme,
          report_format: DefaultSettings.report_format,
          notifications_enabled: DefaultSettings.notifications_enabled,
          ai_response_level: DefaultSettings.ai_response_level,
          font_size: DefaultSettings.font_size,
        },
      },
    };
  },

  logout: async (): Promise<void> => {
    return Promise.resolve();
  },

  /*
  // Estas operaciones quedarían comentadas como futuras integraciones con backend real
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    const response = await apiClient.post<LoginResponse>('/auth/login', credentials);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },
  */
};