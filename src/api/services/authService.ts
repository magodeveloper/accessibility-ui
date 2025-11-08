/**
 * @fileoverview Authentication Service - Servicio de autenticación
 * @description Maneja login, logout, registro y gestión de sesiones
 * Conectado al microservicio ms-users vía gateway
 */

import type { LoginResponse } from '@/types/auth.types';
import type { User } from '@/types/user.types';

import { gateway } from '../gateway/gatewayClient';

/**
 * Request de login
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Request de registro
 */
export interface RegisterRequest {
  nickname?: string;
  name: string;
  lastname: string;
  email: string;
  password: string;
}

/**
 * Response de registro exitoso
 */
export interface RegisterResponse {
  user: User;
  token: string;
  expiresAt: string;
}

/**
 * Request de reset password
 */
export interface ResetPasswordRequest {
  email: string;
  newPassword: string;
}

/**
 * Request de change password (requiere auth)
 */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

/**
 * Response genérico de mensaje
 */
export interface MessageResponse {
  message: string;
}

/**
 * Response de refresh token
 */
export interface RefreshTokenResponse {
  token: string;
  expiresAt: string;
}

/**
 * Response de validación de token
 */
export interface ValidateTokenResponse {
  valid: boolean;
  user?: User;
}

/**
 * Servicio de autenticación
 * Todos los endpoints van al microservicio 'users' vía gateway
 */
export const authService = {
  /**
   * Login de usuario
   * POST /api/Auth/login
   *
   * @param credentials - Email y password del usuario
   * @returns Datos del usuario, token JWT y fecha de expiración
   *
   * @example
   * const response = await authService.login({
   *   email: 'user@outlook.com',
   *   password: 'TestingG7&'
   * });
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    return gateway.post<LoginResponse>('users', '/api/Auth/login', credentials);
  },

  /**
   * Logout de usuario
   * POST /api/Auth/logout
   *
   * @param email - Email del usuario para cerrar sesión
   * @returns void
   */
  async logout(email: string): Promise<void> {
    return gateway.post<void>('users', '/api/Auth/logout', { email });
  },

  /**
   * Registro de nuevo usuario
   * POST /api/Auth/register
   *
   * @param userData - Datos del nuevo usuario
   * @returns Datos del usuario creado, token JWT y fecha de expiración
   */
  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    return gateway.post<RegisterResponse>('users', '/api/Auth/register', userData);
  },

  /**
   * Obtener usuario actual autenticado
   * GET /api/Auth/me
   *
   * @returns Datos del usuario actual
   */
  async getCurrentUser(): Promise<User> {
    return gateway.get<User>('users', '/api/Auth/me');
  },

  /**
   * Refresh del token JWT
   * POST /api/Auth/refresh
   *
   * @returns Nuevo token y fecha de expiración
   */
  async refreshToken(): Promise<RefreshTokenResponse> {
    return gateway.post<RefreshTokenResponse>('users', '/api/Auth/refresh', {});
  },

  /**
   * Validar si el token actual es válido
   * GET /api/Auth/validate
   *
   * @returns Si el token es válido y opcionalmente datos del usuario
   */
  async validateToken(): Promise<ValidateTokenResponse> {
    return gateway.get<ValidateTokenResponse>('users', '/api/Auth/validate');
  },

  /**
   * Resetear contraseña de usuario (sin autenticación)
   * POST /api/Auth/reset-password
   *
   * @param resetData - Email y nueva contraseña
   * @returns Mensaje de confirmación
   *
   * @example
   * const response = await authService.resetPassword({
   *   email: 'user@outlook.com',
   *   newPassword: 'NewPass123&'
   * });
   */
  async resetPassword(resetData: ResetPasswordRequest): Promise<MessageResponse> {
    return gateway.post<MessageResponse>('users', '/api/Auth/reset-password', resetData);
  },

  /**
   * Cambiar contraseña del usuario autenticado
   * POST /api/Auth/change-password
   * Requiere autenticación (token JWT)
   *
   * @param changeData - Contraseña actual y nueva contraseña
   * @returns Mensaje de confirmación
   *
   * @example
   * const response = await authService.changePassword({
   *   currentPassword: 'OldPass123&',
   *   newPassword: 'NewPass123&'
   * });
   */
  async changePassword(changeData: ChangePasswordRequest): Promise<MessageResponse> {
    return gateway.post<MessageResponse>('users', '/api/Auth/change-password', changeData);
  },

  /**
   * Confirmar email de usuario
   * POST /api/Auth/confirm-email/{userId}
   *
   * @param userId - ID del usuario a confirmar
   * @returns Mensaje de confirmación
   */
  async confirmEmail(userId: number): Promise<MessageResponse> {
    return gateway.post<MessageResponse>('users', `/api/Auth/confirm-email/${userId}`, {});
  },
};
