import type { BaseEntity } from './base.types';
import type { UserRole, UserStatus } from './common.types';
import type { UserPreferences } from './preference.types';

// === ENTIDAD USER ALINEADA CON BACKEND REAL ===
export interface User extends BaseEntity {
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password?: string; // Solo disponible en contextos específicos (creación)
  role: UserRole;
  status: UserStatus;
  emailConfirmed: boolean; // camelCase como en backend
  lastLogin: string | null; // camelCase como en backend
  registrationDate: string; // camelCase como en backend
  preference?: UserPreferences; // Incluida en login response
}

// === DTOs EXACTOS SEGÚN BACKEND ===

// Para POST /api/users-with-preferences (registro completo)
export interface CreateUserWithPreferencesDTO {
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password: string;
}

// Para POST /api/users (usuario simple)
export interface CreateUserDTO {
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password: string;
  role?: UserRole; // Opcional, defaulta a 'user'
}

// Para PATCH /api/users-with-preferences/by-email/{email}
export interface UpdateUserWithPreferencesDTO {
  // User fields
  nickname?: string;
  name?: string;
  lastname?: string;
  email?: string;
  password?: string;
  // Preference fields
  wcagVersion?: string;
  wcagLevel?: string;
  language?: string;
  visualTheme?: string;
  reportFormat?: string;
  notificationsEnabled?: boolean;
  aiResponseLevel?: string;
  fontSize?: number;
}

export interface UpdateUserDTO {
  nickname?: string;
  name?: string;
  lastname?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  status?: UserStatus;
  emailConfirmed?: boolean;
}

// === TIPOS DE AUTENTICACIÓN EXACTOS SEGÚN BACKEND ===

// Request para POST /api/Auth/login
export interface LoginRequest {
  email: string;
  password: string;
}

// Response para POST /api/Auth/login (estructura exacta del backend)
export interface LoginResponse {
  token: string;
  expiresAt: string; // ISO string
  user: {
    id: number;
    nickname: string;
    name: string;
    lastname: string;
    email: string;
    role: string;
    status: string;
    emailConfirmed: boolean;
    lastLogin: string; // ISO string
    registrationDate: string; // ISO string
    createdAt: string; // ISO string
    updatedAt: string; // ISO string
    preference: {
      id: number;
      userId: number;
      wcagVersion: string;
      wcagLevel: string;
      language: string;
      visualTheme: string;
      reportFormat: string;
      notificationsEnabled: boolean;
      aiResponseLevel: string;
      fontSize: number;
      createdAt: string;
      updatedAt: string;
    };
  };
}

// Request para POST /api/Auth/logout
export interface LogoutRequest {
  email: string;
}

// Response para POST /api/Auth/logout
export interface LogoutResponse {
  message: string;
}

// Request para POST /api/Auth/reset-password
export interface ResetPasswordRequest {
  email: string;
  newPassword: string;
}

// Response para POST /api/Auth/reset-password
export interface ResetPasswordResponse {
  message: string;
}

// Response para POST /api/Auth/confirm-email/{userId}
export interface ConfirmEmailResponse {
  message: string;
}

// Response para POST /api/users-with-preferences
export interface CreateUserWithPreferencesResponse {
  user: {
    id: number;
    nickname: string;
    name: string;
    lastname: string;
    email: string;
  };
  preferences: {
    id: number;
    wcagVersion: string;
    wcagLevel: string;
    language: string;
    visualTheme: string;
    reportFormat: string;
    notificationsEnabled: boolean;
    aiResponseLevel: string;
    fontSize: number;
  };
  message: string;
}

// Response para PATCH /api/users-with-preferences/by-email/{email}
export interface UpdateUserWithPreferencesResponse {
  user: {
    id: number;
    nickname: string;
    name: string;
    lastname: string;
    email: string;
  };
  preferences: {
    id: number;
    wcagVersion: string;
    wcagLevel: string;
    language: string;
    visualTheme: string;
    reportFormat: string;
    notificationsEnabled: boolean;
    aiResponseLevel: string;
    fontSize: number;
  };
  message: string;
}

// === USUARIO PÚBLICO (SIN DATOS SENSIBLES) ===
export interface PublicUser {
  id: number;
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  emailConfirmed: boolean;
  lastLogin: string | null;
  registrationDate: string;
  createdAt: string;
  updatedAt: string;
}

// === USUARIO AUTENTICADO CON PREFERENCIAS ===
export interface AuthenticatedUser extends PublicUser {
  preference: UserPreferences;
}

// === TIPOS ADICIONALES Y VALIDACIONES ===

// Para operaciones que requieren confirmación por email
export interface ForgotPasswordRequest {
  email: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// === UTILIDADES PARA VALIDACIÓN ===
export const USER_VALIDATION = {
  nickname: {
    min: 3,
    max: 20,
    pattern: /^\w+$/,
  },
  name: {
    min: 2,
    max: 50,
  },
  lastname: {
    min: 2,
    max: 50,
  },
  email: {
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  password: {
    min: 8,
    max: 128,
    requireNumbers: true,
    requireSpecialChars: true,
    requireUppercase: true,
    requireLowercase: true,
  },
} as const;
