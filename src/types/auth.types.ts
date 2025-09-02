// === TIPOS DE AUTENTICACIÓN ALINEADOS CON BACKEND ===

// Respuesta real del login según la API
export interface LoginResponse {
  token: string;
  expiresAt: string; // ISO string
  user: {
    id: number;
    nickname: string;
    name: string;
    lastname: string;
    email: string;
    role: string; // 'user' | 'admin'
    status: string; // 'active' | 'inactive' | 'blocked'
    emailConfirmed: boolean;
    lastLogin: string | null;
    registrationDate: string;
    createdAt: string;
    updatedAt: string;
    preference: {
      id: number;
      userId: number;
      wcagVersion: string; // "2.0" | "2.1" | "2.2"
      wcagLevel: string; // "A" | "AA" | "AAA"
      language: string; // "es" | "en"
      visualTheme: string; // "light" | "dark"
      reportFormat: string; // "pdf" | "html" | "json" | "excel"
      notificationsEnabled: boolean;
      aiResponseLevel: string; // "basic" | "intermediate" | "detailed"
      fontSize: number;
      createdAt: string;
      updatedAt: string;
    };
  };
}

// Request de login
export interface LoginRequest {
  email: string;
  password: string;
}

// Datos de sesión para el estado global
export interface SessionData {
  token: string;
  expiresAt: string;
  user: LoginResponse['user'];
}

// Estados de sesión
export interface AuthState {
  isAuthenticated: boolean;
  session: SessionData | null;
  user: LoginResponse['user'] | null;
  preferences: LoginResponse['user']['preference'] | null;
}
