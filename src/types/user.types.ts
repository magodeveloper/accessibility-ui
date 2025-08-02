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
}

export interface CreateUserDTO {
  id: number;
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password: string;
  role?: UserRole;
}

export interface UpdateUserDTO {
  id?: number;
  nickname?: string;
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
  user: PublicUser;
}

// Usuario autenticado (con preferencias)
export interface AuthenticatedUser {
  id: number;
  nickname: string;
  name: string;
  email: string;
  role: UserRole;
  preferences: UserPreferences;
  sessions: SessionToken[];
}

// Recuperar contraseña
export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

export interface PublicUser {
  id: number;
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  role: UserRole;
}

export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

export interface SessionToken {
  token: string;
  expires_at: string;
}

export interface UpdateUserDTO {
  name?: string;
  lastname?: string;
  email?: string;
  password?: string;
  role?: UserRole;
}