import type { BaseEntity } from './base.types';
import type { UserRole } from './common.types';
import type { UserPreferences } from './preference.types';

export interface User extends BaseEntity {
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password: string;
  role: UserRole;
  registration_date: string;
}

export interface CreateUserDTO {
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface UpdateUserDTO {
  name?: string;
  lastname?: string;
  email?: string;
  password?: string;
  role?: UserRole;
}

// Para login
export interface LoginRequest {
  email: string;
  password: string;
}

// Respuesta post login
export interface LoginResponse {
  token: string;
  user: AuthenticatedUser;
}

// Usuario autenticado (con preferencias)
export interface AuthenticatedUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  preferences: UserPreferences;
}

// Recuperar contraseña
export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}