/**
 * @fileoverview Servicio de autenticación centralizado con integración al API Gateway
 * @author AccessibilityApp Team
 * @version 1.0.0
 * @description
 * Servicio especializado para operaciones de autenticación y gestión de sesiones.
 * Se comunica con el API Gateway que redirige al microservicio ms-auth.
 * Utiliza el gateway client para comunicación con endpoints de autenticación.
 *
 * @important
 * Para gestión de usuarios (CRUD, preferencias) usar usersService.ts
 *
 * @features
 * - Autenticación de usuarios (login/logout)
 * - Registro de nuevos usuarios
 * - Recuperación y cambio de contraseña
 * - Gestión de tokens JWT
 * - Validación de tokens
 * - Confirmación de email
 * - Refresh de tokens
 * - Manejo de errores centralizado
 * - Tipado completo con TypeScript
 * - Integración con Gateway Client
 *
 * @endpoints
 * Authentication:
 * - POST /api/auth/login - Iniciar sesión
 * - POST /api/auth/logout - Cerrar sesión
 * - POST /api/auth/register - Registrar nuevo usuario
 * - POST /api/auth/reset-password - Resetear contraseña
 * - POST /api/auth/change-password - Cambiar contraseña
 * - POST /api/auth/refresh-token - Refrescar token JWT
 * - POST /api/auth/validate-token - Validar token JWT
 * - GET /api/auth/confirm-email - Confirmar email
 *
 * @security
 * - Tokens JWT con expiración configurable
 * - Almacenamiento seguro en SecureStorage
 * - Headers Authorization automáticos
 * - Validación de tokens antes de operaciones críticas
 *
 * @architecture
 * - Cliente: Gateway Client (no apiClient)
 * - Backend: ms-auth via API Gateway
 * - Store: authStore.ts (Zustand)
 * - Types: auth.types.ts, user.types.ts`
 *
 * @note
 * - Este servicio NO maneja CRUD de usuarios (usar usersService.ts)
 * - El registro (POST /api/auth/register) NO devuelve token JWT
 * - Solo el login (POST /api/auth/login) devuelve token JWT
 * - Todos los métodos lanzan errores que deben ser capturados
 * - Los tokens se gestionan automáticamente por el gateway client
 *
 * @see {@link usersService} Para gestión de usuarios
 * @see {@link gatewayClient} Para configuración del cliente
 * @see {@link authStore} Para estado de autenticación
 */

import type { LoginResponse as AuthLoginResponse } from '@/types/auth.types';
import type { User } from '@/types/user.types';

import { gateway } from '../gateway/gatewayClient';

// Re-exportar tipo para uso externo
export type LoginResponse = AuthLoginResponse;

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
 * @note El backend NO devuelve token JWT en el registro, solo los datos del usuario.
 * El usuario debe hacer login después del registro para obtener el token.
 */
export interface RegisterResponse {
  id: number;
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  role: string;
  status: string;
  emailConfirmed: boolean;
  lastLogin: string | null;
  registrationDate: string;
  createdAt: string;
  updatedAt: string;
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
   * @throws Error si las credenciales son inválidas o hay error en el servidor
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
   * @throws Error si falla el logout en el servidor
   */
  async logout(email: string): Promise<void> {
    return gateway.post<void>('users', '/api/Auth/logout', { email });
  },

  /**
   * Registro de nuevo usuario
   * POST /api/Auth/register
   *
   * @param userData - Datos del nuevo usuario
   * @returns Datos del usuario creado con preferencias por defecto
   * @throws Error si el email ya existe o fallan las validaciones
   * @note NO devuelve token JWT. El usuario debe hacer login después del registro.
   */
  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    return gateway.post<RegisterResponse>('users', '/api/Auth/register', userData);
  },

  /**
   * Obtener usuario actual autenticado
   * GET /api/Auth/me
   *
   * @returns Datos del usuario actual
   * @throws Error si el token no es válido o expiró
   */
  async getCurrentUser(): Promise<User> {
    return gateway.get<User>('users', '/api/Auth/me');
  },

  /**
   * Refresh del token JWT
   * POST /api/Auth/refresh
   *
   * @returns Nuevo token y fecha de expiración
   * @throws Error si el token actual no es válido o no puede renovarse
   */
  async refreshToken(): Promise<RefreshTokenResponse> {
    return gateway.post<RefreshTokenResponse>('users', '/api/Auth/refresh', {});
  },

  /**
   * Validar si el token actual es válido
   * GET /api/Auth/validate
   *
   * @returns Si el token es válido y opcionalmente datos del usuario
   * @throws Error si falla la validación en el servidor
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
   * @throws Error si el email no existe o falla la operación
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
   * @throws Error si la contraseña actual es incorrecta o falla la operación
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
   * @throws Error si el usuario no existe o ya está confirmado
   */
  async confirmEmail(userId: number): Promise<MessageResponse> {
    return gateway.post<MessageResponse>('users', `/api/Auth/confirm-email/${userId}`, {});
  },
};
