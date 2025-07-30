// src/api/authService.ts
import type { LoginRequest, LoginResponse } from '../types/auth';

const IS_MOCK = true;

const mockLogin = async (credentials: LoginRequest): Promise<LoginResponse> => {
  const { email, password } = credentials;

  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (email === 'admin@example.com' && password === 'admin123') {
        resolve({
          token: 'mock-jwt-token-abc123',
          user: {
            id: 1,
            name: 'Administrador',
            email,
            role: 'ADMIN',
            preferences: {
              wcag_version: '2.1',
              wcag_level: 'AA',
              language: 'ES',
              visual_theme: 'CLARO',
              report_format: 'PDF',
              notifications_enabled: true,
              ai_response_level: 'INTERMEDIO',
              font_size: 16
            },
          },
        });
      } else {
        reject(new Error('Credenciales inválidas'));
      }
    }, 1000);
  });
};

export const authService = {
  login: async (credentials: LoginRequest): Promise<LoginResponse> => {
    if (IS_MOCK) return mockLogin(credentials);

    // Aquí irá la llamada real con axios
    // const response = await axios.post('/api/users/login', credentials);
    // return response.data;
    throw new Error('Modo producción no implementado aún');
  },
};