import type { BaseEntity } from './base.types';
import type { UserRole } from './common.types';
import type { UserPreferences } from './preference.types';

export interface User extends BaseEntity {
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password: string; // solo disponible internamente o para creación
  role: UserRole;
}

export interface CreateUserDTO {
  id?: number; 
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
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: PublicUser;
}

export interface SessionToken {
  token: string;
  expires_at: string;
}

export interface PublicUser {
  id: number;
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  role: UserRole;
}

export interface AuthenticatedUser extends PublicUser {
  preferences: UserPreferences;
  sessions: SessionToken[];
}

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