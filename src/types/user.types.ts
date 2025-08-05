import type { BaseEntity } from './base.types';
import type { UserRole } from './common.types';
import type { UserPreferences } from './preference.types';

// Modelo completo de usuario (mock)
export interface User extends BaseEntity {
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password: string;
  role: UserRole;
}

// DTO para creación
export interface CreateUserDTO {
  id: number;
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password: string;
  role?: UserRole;
}

// DTO para actualización
export interface UpdateUserDTO {
  name?: string;
  lastname?: string;
  email?: string;
  password?: string;
}

// DTO para login
export interface LoginRequest {
  email: string;
  password: string;
}

// Respuesta post-login
export interface LoginResponse {
  user: PublicUser;
}

// Usuario autenticado
export interface AuthenticatedUser {
  id: number;
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  role: UserRole;
  preferences: UserPreferences;
  sessions: SessionToken[];
}

// Usuario público (sin datos sensibles)
export interface PublicUser {
  id: number;
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  role: UserRole;
}

// Recuperar contraseña
export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  new_password: string;
}

// Cambiar contraseña con autenticación
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
}

// Sesión activa
export interface SessionToken {
  token: string;
  expires_at: string;
}