import type { BaseEntity } from './base.types';
import type { UserRole, UserStatus } from './common.types';
import type { UserPreferences } from './preference.types';
import type { SessionToken } from './session.types';

// === ENTIDAD USER ALINEADA CON BACKEND ===
export interface User extends BaseEntity {
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password?: string; // Solo disponible en contextos específicos (creación)
  role: UserRole;
  status: UserStatus; // ¡NUEVO! Ahora incluimos status del backend
  email_confirmed: boolean; // ¡NUEVO! Del backend
  last_login: string | null; // ¡NUEVO! Del backend (ISO string o null)
  registration_date: string; // ¡NUEVO! Del backend (ISO string)
}

// === DTOs ALINEADOS ===
export interface CreateUserDTO {
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password: string;
  role?: UserRole; // Opcional, defaulta a 'user'
}

export interface UpdateUserDTO {
  nickname?: string;
  name?: string;
  lastname?: string;
  email?: string;
  password?: string;
  role?: UserRole;
  status?: UserStatus;
  email_confirmed?: boolean;
}

// === TIPOS DE AUTENTICACIÓN ===
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  data: {
    user: PublicUser;
    token?: string; // JWT token si lo manejamos en frontend
    expires_at?: string;
  };
  message?: string;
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
  email_confirmed: boolean;
  last_login: string | null;
  registration_date: string;
  created_at: string;
  updated_at: string;
}

// === USUARIO AUTENTICADO CON PREFERENCIAS ===
export interface AuthenticatedUser extends PublicUser {
  preferences: UserPreferences;
  sessions: SessionToken[];
}

// === OPERACIONES DE CONTRASEÑA ===
export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

// === RESPUESTAS ESPECÍFICAS DE AUTENTICACIÓN ===
export interface AuthResponse {
  success: boolean;
  message: string;
  data?: {
    user?: PublicUser;
    token?: string;
  };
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
