/**
 * @fileoverview Tipos de Autenticación y Sesión
 * @module types/auth.types
 * @version 1.0.0
 * @author Equipo AccessibilityApp
 * @description
 * Definiciones TypeScript para autenticación, sesión y estado de usuario autenticado.
 * Tipos alineados exactamente con las respuestas del backend .NET (ms-users).
 *
 * @features
 * - ✅ LoginResponse alineado con LoginResponseDto del backend
 * - ✅ SessionData para manejo de sesión en Zustand
 * - ✅ AuthState para estado global de autenticación
 * - ✅ Tipos anidados con estructura exacta del backend
 * - ✅ Soporte para preferencias opcionales (nullable)
 * - ✅ Type-safe para JWT y expiración
 *
 * @backendAlignment
 * LoginResponse basado en estructura backend .NET:
 * - LoginResponseDto(string Token, DateTime? ExpiresAt, UserWithPreferenceReadDto User)
 * - User incluye PreferenceReadDto? (puede ser null)
 * - Campos en camelCase como en backend
 * - DateTime serializado como ISO string
 *
 * @authentication
 * El flujo de autenticación es:
 * 1. POST /api/Auth/login con LoginRequest
 * 2. Backend retorna LoginResponse con token JWT
 * 3. Token se guarda en SecureStorage
 * 4. SessionData se guarda en authStore
 * 5. AuthState se actualiza con isAuthenticated=true
 *
 * @session
 * SessionData contiene:
 * - token: JWT para autenticación
 * - expiresAt: Fecha de expiración (ISO string)
 * - user: Datos completos del usuario con preferencias
 *
 * @state
 * AuthState contiene:
 * - isAuthenticated: Boolean indicando si hay sesión activa
 * - session: SessionData completa (token + expiresAt + user)
 * - user: Referencia rápida al usuario (shortcut)
 * - preferences: Referencia rápida a preferencias (shortcut)
 *
 * @exports
 * - LoginResponse: Response del endpoint /api/Auth/login
 * - LoginRequest: Request para login
 * - SessionData: Datos de sesión para el store
 * - AuthState: Estado de autenticación global
 *
 * @see {@link @/types/user.types} - Tipos de usuario
 * @see {@link @/types/preference.types} - Tipos de preferencias
 * @see {@link @/store/authStore} - Store de autenticación
 * @see {@link @/api/services/authService} - Servicio de autenticación
 * @see {@link @/utils/secureStorage} - Almacenamiento seguro de tokens
 */

// ===============================
// TIPOS DE AUTENTICACIÓN ALINEADOS CON BACKEND
// ===============================

/**
 * Respuesta del endpoint de login
 * Endpoint: POST /api/Auth/login
 *
 * Basado en: LoginResponseDto(string Token, DateTime? ExpiresAt, UserWithPreferenceReadDto User)
 *
 * @interface LoginResponse
 * @property {string} token - JWT token para autenticación
 * @property {string} expiresAt - Fecha de expiración del token (ISO string)
 * @property {object} user - Datos completos del usuario con preferencias embebidas
 * @property {object|null} user.preference - Preferencias del usuario (puede ser null)
 */
export interface LoginResponse {
  token: string;
  expiresAt: string;
  user: {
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
      aiResponseLevel: string | null;
      fontSize: number;
      createdAt: string;
      updatedAt: string;
    } | null;
  };
}

/**
 * Request para iniciar sesión
 * Endpoint: POST /api/Auth/login
 *
 * @interface LoginRequest
 * @property {string} email - Email del usuario
 * @property {string} password - Contraseña del usuario
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Datos de sesión almacenados en el store de autenticación
 * Contiene el token JWT, su expiración y los datos del usuario
 *
 * @interface SessionData
 * @property {string} token - JWT token
 * @property {string} expiresAt - Fecha de expiración (ISO string)
 * @property {object} user - Datos del usuario (referencia a LoginResponse['user'])
 */
export interface SessionData {
  token: string;
  expiresAt: string;
  user: LoginResponse['user'];
}

/**
 * Estado global de autenticación
 * Usado en authStore (Zustand) para manejar el estado de sesión
 *
 * @interface AuthState
 * @property {boolean} isAuthenticated - Indica si hay una sesión activa
 * @property {SessionData|null} session - Datos completos de la sesión (null si no hay sesión)
 * @property {object|null} user - Referencia rápida al usuario autenticado
 * @property {object|null} preferences - Referencia rápida a las preferencias del usuario
 */
export interface AuthState {
  isAuthenticated: boolean;
  session: SessionData | null;
  user: LoginResponse['user'] | null;
  preferences: LoginResponse['user']['preference'] | null;
}
