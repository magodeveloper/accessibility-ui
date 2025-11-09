/**
 * @fileoverview Tipos y Definiciones de Usuario
 * @module types/user.types
 * @version 1.0.0
 * @author Equipo AccessibilityApp
 * @description
 * Definiciones TypeScript para entidades de Usuario, DTOs de autenticación,
 * y tipos relacionados con la gestión de usuarios en el sistema.
 * Todos los tipos están alineados exactamente con las respuestas del backend.
 *
 * @features
 * - ✅ Interface User alineada con entidad backend (camelCase)
 * - ✅ DTOs exactos para creación y actualización de usuarios
 * - ✅ Tipos de autenticación (Login, Logout, Reset Password)
 * - ✅ Separación entre User, PublicUser y AuthenticatedUser
 * - ✅ Validaciones y constantes para campos de usuario
 * - ✅ Soporte para usuarios con preferencias embebidas
 * - ✅ Type-safe para toda la aplicación
 *
 * @entities
 * - User: Entidad completa de usuario con preferencias opcionales
 * - PublicUser: Usuario sin datos sensibles (sin password)
 * - AuthenticatedUser: Usuario con preferencias incluidas
 *
 * @dtos
 * CREATE:
 * - CreateUserDTO: Crear usuario simple
 * - CreateUserWithPreferencesDTO: Crear usuario + preferencias
 * - CreateUserWithPreferencesResponse: Respuesta del backend
 *
 * UPDATE:
 * - UpdateUserDTO: Actualizar usuario simple
 * - UpdateUserWithPreferencesDTO: Actualizar usuario + preferencias
 * - UpdateUserWithPreferencesResponse: Respuesta del backend
 *
 * AUTH:
 * - LoginRequest/LoginResponse: POST /api/Auth/login
 * - LogoutRequest/LogoutResponse: POST /api/Auth/logout
 * - ResetPasswordRequest/ResetPasswordResponse: POST /api/Auth/reset-password
 * - ConfirmEmailResponse: POST /api/Auth/confirm-email/{userId}
 * - ForgotPasswordRequest: Solicitud de recuperación de contraseña
 * - ChangePasswordRequest: Cambio de contraseña autenticado
 *
 * @backendAlignment
 * Todas las interfaces están sincronizadas con el backend .NET:
 * - Campos en camelCase (emailConfirmed, lastLogin, registrationDate)
 * - LoginResponse incluye token, expiresAt, user completo con preference
 * - RegisterResponse NO incluye token (solo user + preferences + message)
 * - Preference embebida tiene estructura exacta del backend
 *
 * @validation
 * USER_VALIDATION contiene reglas de validación:
 * - nickname: 3-20 caracteres, solo alfanuméricos
 * - name/lastname: 2-50 caracteres
 * - email: Patrón email válido
 * - password: 8-128 caracteres, números, símbolos, mayúsculas/minúsculas
 *
 * @exports
 * - User, PublicUser, AuthenticatedUser
 * - CreateUserDTO, CreateUserWithPreferencesDTO
 * - UpdateUserDTO, UpdateUserWithPreferencesDTO
 * - LoginRequest, LoginResponse, LogoutRequest, LogoutResponse
 * - ResetPasswordRequest, ResetPasswordResponse
 * - ForgotPasswordRequest, ChangePasswordRequest
 * - USER_VALIDATION
 *
 * @see {@link @/types/preference.types} - Tipos de preferencias de usuario
 * @see {@link @/types/common.types} - UserRole, UserStatus enums
 * @see {@link @/types/base.types} - BaseEntity interface
 * @see {@link @/api/services/authService} - Servicio de autenticación
 * @see {@link @/api/services/usersService} - Servicio de usuarios
 */

import type { BaseEntity } from './base.types';
import type { UserRole, UserStatus } from './common.types';
import type { UserPreferences } from './preference.types';

// ===============================
// ENTIDAD USER ALINEADA CON BACKEND
// ===============================

/**
 * Entidad completa de Usuario alineada con el backend .NET
 * Extiende BaseEntity (id, createdAt, updatedAt)
 *
 * @interface User
 * @extends {BaseEntity}
 * @property {string} nickname - Nombre de usuario único (3-20 caracteres)
 * @property {string} name - Nombre del usuario
 * @property {string} lastname - Apellido del usuario
 * @property {string} email - Email único del usuario
 * @property {string} [password] - Contraseña hasheada (solo en creación)
 * @property {UserRole} role - Rol del usuario (admin, user)
 * @property {UserStatus} status - Estado del usuario (active, inactive, suspended)
 * @property {boolean} emailConfirmed - Si el email ha sido confirmado
 * @property {string | null} lastLogin - Fecha del último login (ISO string)
 * @property {string} registrationDate - Fecha de registro (ISO string)
 * @property {UserPreferences} [preference] - Preferencias del usuario (incluidas en login)
 */
export interface User extends BaseEntity {
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password?: string;
  role: UserRole;
  status: UserStatus;
  emailConfirmed: boolean;
  lastLogin: string | null;
  registrationDate: string;
  preference?: UserPreferences;
}

// ===============================
// DTOs EXACTOS SEGÚN BACKEND
// ===============================

/**
 * DTO para crear usuario con preferencias por defecto
 * Endpoint: POST /api/users-with-preferences
 *
 * @interface CreateUserWithPreferencesDTO
 */
export interface CreateUserWithPreferencesDTO {
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password: string;
}

/**
 * DTO para crear usuario simple
 * Endpoint: POST /api/users
 *
 * @interface CreateUserDTO
 */
export interface CreateUserDTO {
  nickname: string;
  name: string;
  lastname: string;
  email: string;
  password: string;
  role?: UserRole;
}

/**
 * DTO para actualizar usuario y sus preferencias
 * Endpoint: PATCH /api/users-with-preferences/by-email/{email}
 *
 * @interface UpdateUserWithPreferencesDTO
 */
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

/**
 * DTO para actualizar usuario simple
 * Endpoint: PATCH /api/users/{id}
 *
 * @interface UpdateUserDTO
 */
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

// ===============================
// TIPOS DE AUTENTICACIÓN EXACTOS SEGÚN BACKEND
// ===============================

/**
 * Request para login de usuario
 * Endpoint: POST /api/Auth/login
 *
 * @interface LoginRequest
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Response de login con token JWT y datos completos del usuario
 * Endpoint: POST /api/Auth/login
 * IMPORTANTE: Este es el ÚNICO endpoint que devuelve token JWT
 *
 * @interface LoginResponse
 * @property {string} token - JWT token para autenticación
 * @property {string} expiresAt - Fecha de expiración del token (ISO string)
 * @property {object} user - Datos completos del usuario con preferencias embebidas
 */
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

/**
 * Request para logout de usuario
 * Endpoint: POST /api/Auth/logout
 *
 * @interface LogoutRequest
 */
export interface LogoutRequest {
  email: string;
}

/**
 * Response de logout
 * Endpoint: POST /api/Auth/logout
 *
 * @interface LogoutResponse
 */
export interface LogoutResponse {
  message: string;
}

/**
 * Request para resetear contraseña
 * Endpoint: POST /api/Auth/reset-password
 *
 * @interface ResetPasswordRequest
 */
export interface ResetPasswordRequest {
  email: string;
  newPassword: string;
}

/**
 * Response de reset password
 * Endpoint: POST /api/Auth/reset-password
 *
 * @interface ResetPasswordResponse
 */
export interface ResetPasswordResponse {
  message: string;
}

/**
 * Response de confirmación de email
 * Endpoint: POST /api/Auth/confirm-email/{userId}
 *
 * @interface ConfirmEmailResponse
 */
export interface ConfirmEmailResponse {
  message: string;
}

/**
 * Response al crear usuario con preferencias
 * Endpoint: POST /api/users-with-preferences
 * NOTA: NO incluye token JWT, solo user + preferences + message
 *
 * @interface CreateUserWithPreferencesResponse
 */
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

/**
 * Response al actualizar usuario con preferencias
 * Endpoint: PATCH /api/users-with-preferences/by-email/{email}
 *
 * @interface UpdateUserWithPreferencesResponse
 */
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

// ===============================
// USUARIO PÚBLICO Y AUTENTICADO
// ===============================

/**
 * Usuario público sin datos sensibles (sin password)
 * Usado para mostrar información de usuarios a otros usuarios
 *
 * @interface PublicUser
 */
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

/**
 * Usuario autenticado con preferencias incluidas
 * Usado después del login o cuando se necesitan las preferencias
 *
 * @interface AuthenticatedUser
 * @extends {PublicUser}
 */
export interface AuthenticatedUser extends PublicUser {
  preference: UserPreferences;
}

// ===============================
// TIPOS ADICIONALES Y VALIDACIONES
// ===============================

/**
 * Request para solicitar recuperación de contraseña
 * Envía email con enlace de recuperación
 *
 * @interface ForgotPasswordRequest
 */
export interface ForgotPasswordRequest {
  email: string;
}

/**
 * Request para cambiar contraseña estando autenticado
 * Requiere contraseña actual para validación
 *
 * @interface ChangePasswordRequest
 */
export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
}

// ===============================
// UTILIDADES PARA VALIDACIÓN
// ===============================

/**
 * Constantes de validación para campos de usuario
 * Usadas en formularios y validación de datos
 *
 * @constant USER_VALIDATION
 * @property {object} nickname - Validación de nickname (3-20 chars, alfanumérico)
 * @property {object} name - Validación de nombre (2-50 chars)
 * @property {object} lastname - Validación de apellido (2-50 chars)
 * @property {object} email - Validación de email (patrón regex)
 * @property {object} password - Validación de contraseña (8-128 chars, requisitos de seguridad)
 */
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
