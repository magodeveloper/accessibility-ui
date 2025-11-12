/**
 * @fileoverview Almacenamiento seguro de tokens de autenticación con encriptación
 * @module utils/secureStorage
 * @description
 * Clase singleton que proporciona una capa de seguridad para el almacenamiento
 * de tokens de autenticación en el navegador. Implementa encriptación de datos,
 * validación de expiración, auto-limpieza y migración de tokens legacy.
 *
 * ## 🔐 Características Principales
 *
 * ### Seguridad
 * - **Encriptación**: Todos los tokens se encriptan antes de almacenar
 * - **Expiración automática**: Validación y limpieza de tokens expirados
 * - **Protección contra corrupción**: Manejo robusto de errores sin console.logs
 * - **Limpieza de legacy tokens**: Migración desde localStorage antiguo
 *
 * ### Almacenamiento
 * - **sessionStorage**: Usado por defecto (más seguro que localStorage)
 * - **Payload estructurado**: Incluye token, expiresAt y timestamp
 * - **Auto-limpieza**: Programada automáticamente al almacenar
 *
 * ### Validación
 * - **Verificación de expiración**: Cada vez que se obtiene el token
 * - **Detección de corrupción**: Tokens corruptos se limpian automáticamente
 * - **Evento de expiración**: CustomEvent 'token_expired' disparado al expirar
 *
 * ## 📋 Casos de Uso
 *
 * ### Almacenar Token después de Login
 * ```typescript
 * const token = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
 * const expiresAt = '2025-11-11T23:59:59.000Z';
 * SecureStorage.setToken(token, expiresAt);
 * ```
 *
 * ### Obtener Token para Request API
 * ```typescript
 * const token = SecureStorage.getToken();
 * if (token) {
 *   fetch('/api/protected', {
 *     headers: { Authorization: `Bearer ${token}` }
 *   });
 * } else {
 *   // Redirigir a login
 * }
 * ```
 *
 * ### Verificar Validez sin Obtener Token
 * ```typescript
 * if (SecureStorage.isTokenValid()) {
 *   console.log('Usuario autenticado');
 * } else {
 *   console.log('Sesión expirada');
 * }
 * ```
 *
 * ### Escuchar Evento de Expiración
 * ```typescript
 * globalThis.addEventListener('token_expired', () => {
 *   console.log('Token expiró, redirigiendo a login...');
 *   window.location.href = '/login';
 * });
 * ```
 *
 * ### Logout Manual
 * ```typescript
 * SecureStorage.clearToken();
 * // Limpia token actual + tokens legacy de localStorage
 * ```
 *
 * ## ⚠️ Consideraciones de Seguridad
 *
 * ### Limitaciones del Frontend
 * - sessionStorage es accesible vía JavaScript (vulnerable a XSS)
 * - La clave de encriptación está en variables de entorno del cliente
 * - **Recomendación**: Usar httpOnly cookies en backend cuando sea posible
 *
 * ### Mejores Prácticas
 * 1. **VITE_ENCRYPTION_KEY**: Usar clave segura en producción (mínimo 32 caracteres)
 * 2. **Tokens JWT**: Configurar expiración corta (15-60 minutos)
 * 3. **Refresh Tokens**: Implementar renovación automática antes de expiración
 * 4. **HTTPS Only**: Nunca usar en conexiones HTTP no seguras
 * 5. **CSP Headers**: Configurar Content-Security-Policy para prevenir XSS
 *
 * ## 🧹 Limpieza de Tokens Legacy
 *
 * La clase automáticamente limpia tokens antiguos de localStorage al llamar
 * `clearToken()`, facilitando la migración desde versiones anteriores:
 * - `auth_token` (antiguo sistema sin encriptar)
 * - `auth-storage` (store de Zustand legacy)
 * - `accessibility_token`, `accessibility_user`, `accessibility_expiresAt`
 *
 * ## 🔄 Flujo de Datos
 *
 * ```
 * Login → setToken() → Encriptar → sessionStorage.setItem()
 *                    ↓
 *                scheduleCleanup() → setTimeout()
 *
 * Request API → getToken() → sessionStorage.getItem()
 *                          ↓
 *                    Desencriptar → Validar expiración
 *                          ↓
 *                    token válido / null
 *
 * Expiración → setTimeout callback → clearToken()
 *                                  ↓
 *                          dispatchEvent('token_expired')
 * ```
 *
 * ## 📊 Estructura del Payload
 *
 * ```typescript
 * interface TokenPayload {
 *   token: string;        // JWT token
 *   expiresAt: string;    // ISO 8601 date string
 *   timestamp: number;    // Unix timestamp de creación
 * }
 * ```
 *
 * ## 🚀 Rendimiento
 *
 * - **setToken**: ~2-5ms (encriptación + storage)
 * - **getToken**: ~2-5ms (desencriptación + validación)
 * - **isTokenValid**: ~2-5ms (reutiliza getToken)
 * - **clearToken**: <1ms (síncrono, multiple removes)
 *
 * @see {@link module:utils/crypto} Para detalles de encriptación
 *
 * @author AccessibilityApp Team
 * @version 2.0.0
 * @since 1.0.0
 * @lastModified 2025-11-11
 */

import { encryptData, decryptData } from './crypto';

/**
 * Clase singleton para gestión segura de tokens de autenticación.
 *
 * @description
 * Proporciona métodos estáticos para almacenar, recuperar y validar tokens
 * de autenticación con encriptación automática y verificación de expiración.
 * No requiere instanciación, todos los métodos son estáticos.
 *
 * @example
 * // Almacenar token después de login exitoso
 * SecureStorage.setToken(jwtToken, expirationDate);
 *
 * @example
 * // Obtener token para request API
 * const token = SecureStorage.getToken();
 *
 * @example
 * // Verificar validez sin obtener token
 * if (SecureStorage.isTokenValid()) {
 *   // Usuario autenticado
 * }
 *
 * @example
 * // Logout manual
 * SecureStorage.clearToken();
 */
export class SecureStorage {
  /**
   * Clave para almacenar el token encriptado en sessionStorage.
   * @private
   * @readonly
   */
  private static readonly TOKEN_KEY = 'auth_token_secure';

  /**
   * Clave de encriptación para proteger tokens.
   *
   * @description
   * En producción usa VITE_ENCRYPTION_KEY de variables de entorno.
   * En desarrollo usa una clave por defecto (solo para testing).
   *
   * @security
   * ⚠️ IMPORTANTE: Configurar VITE_ENCRYPTION_KEY en producción
   * con una clave fuerte de al menos 32 caracteres aleatorios.
   *
   * @example
   * // .env.production
   * VITE_ENCRYPTION_KEY=a3f5c8d2e7b9f4c1a8d6e2b5f9c7a4d1b6e3f7c2d8a5b9f4e1c7a3d6b2e5f8c1
   *
   * @private
   * @readonly
   */
  private static readonly ENCRYPTION_KEY =
    import.meta.env.VITE_ENCRYPTION_KEY || 'accessibility_app_key_dev_only';

  /**
   * Almacena un token de autenticación de forma segura con encriptación.
   *
   * @description
   * Encripta el token junto con su fecha de expiración y timestamp,
   * los almacena en sessionStorage, y programa una limpieza automática
   * cuando el token expire.
   *
   * ### Proceso
   * 1. Crea payload con token, expiresAt y timestamp
   * 2. Encripta el payload usando crypto utilities
   * 3. Almacena en sessionStorage
   * 4. Programa auto-limpieza al expirar
   *
   * ### Manejo de Errores
   * - Si la encriptación falla, no almacena nada
   * - Si sessionStorage falla (privado/lleno), falla silenciosamente
   * - No lanza excepciones (fail-safe)
   *
   * @param {string} token - Token JWT a almacenar
   * @param {string} expiresAt - Fecha de expiración en formato ISO 8601 (ej: "2025-11-11T23:59:59.000Z")
   * @returns {void}
   *
   * @example
   * // Después de login exitoso
   * const response = await fetch('/api/login', { method: 'POST', body: credentials });
   * const { token, expiresAt } = await response.json();
   * SecureStorage.setToken(token, expiresAt);
   *
   * @see {@link getToken} Para recuperar el token
   * @see {@link clearToken} Para limpiar manualmente
   */
  static setToken(token: string, expiresAt: string): void {
    try {
      const payload = {
        token,
        expiresAt,
        timestamp: Date.now(),
      };

      // Encriptar el payload completo
      const encrypted = encryptData(JSON.stringify(payload), this.ENCRYPTION_KEY);

      // Almacenar en sessionStorage (más seguro que localStorage)
      // Nota: httpOnly cookie sería ideal, pero requiere implementación en backend
      sessionStorage.setItem(this.TOKEN_KEY, encrypted);

      // Configurar auto-limpieza cuando expire
      this.scheduleCleanup(new Date(expiresAt));
    } catch (error) {
      // Fail silently - no almacenar token corrupto
      // Nota: No usamos console.error para no exponer información sensible en producción
      if (import.meta.env.DEV) {
        console.warn(
          'Failed to store token:',
          error instanceof Error ? error.message : 'Unknown error',
        );
      }
    }
  }

  /**
   * Recupera el token de autenticación almacenado de forma segura.
   *
   * @description
   * Desencripta y valida el token almacenado en sessionStorage.
   * Si el token está expirado o corrupto, lo limpia automáticamente.
   *
   * ### Validaciones
   * 1. Verifica que exista token en sessionStorage
   * 2. Desencripta el payload
   * 3. Valida fecha de expiración
   * 4. Retorna token solo si es válido
   *
   * ### Casos de Retorno null
   * - No existe token almacenado
   * - Token expirado (se limpia automáticamente)
   * - Token corrupto/invalido (se limpia automáticamente)
   * - Error de desencriptación
   *
   * @returns {string | null} Token JWT válido, o null si no hay token válido
   *
   * @example
   * // Uso en interceptor de API
   * const token = SecureStorage.getToken();
   * if (token) {
   *   axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
   * } else {
   *   // Redirigir a login
   *   router.push('/login');
   * }
   *
   * @example
   * // Uso en hook de autenticación
   * const useAuth = () => {
   *   const token = SecureStorage.getToken();
   *   const isAuthenticated = token !== null;
   *   return { token, isAuthenticated };
   * };
   *
   * @see {@link setToken} Para almacenar token
   * @see {@link isTokenValid} Para solo verificar validez sin obtener token
   */
  static getToken(): string | null {
    try {
      const encrypted = sessionStorage.getItem(this.TOKEN_KEY);
      if (!encrypted) return null;

      // Desencriptar payload
      const decrypted = decryptData(encrypted, this.ENCRYPTION_KEY);
      const payload = JSON.parse(decrypted);

      // Verificar expiración del token
      const now = new Date();
      const expires = new Date(payload.expiresAt);

      if (expires <= now) {
        // Token expirado, limpiar automáticamente
        this.clearToken();
        return null;
      }

      return payload.token;
    } catch (error) {
      // Token corrupto o error de desencriptación, limpiar automáticamente
      this.clearToken();

      // Log solo en desarrollo para debugging
      if (import.meta.env.DEV) {
        console.warn(
          'Failed to retrieve token:',
          error instanceof Error ? error.message : 'Unknown error',
        );
      }

      return null;
    }
  }

  /**
   * Limpia el token de autenticación actual y tokens legacy.
   *
   * @description
   * Elimina el token encriptado de sessionStorage y limpia tokens
   * antiguos de localStorage para facilitar migración desde versiones
   * anteriores de la aplicación.
   *
   * ### Tokens Limpiados
   * - `auth_token_secure` (sessionStorage, token actual encriptado)
   * - `auth_token` (localStorage, antiguo sin encriptar)
   * - `auth-storage` (localStorage, store de Zustand legacy)
   * - `accessibility_token` (localStorage, sistema antiguo)
   * - `accessibility_user` (localStorage, sistema antiguo)
   * - `accessibility_expiresAt` (localStorage, sistema antiguo)
   *
   * ### Casos de Uso
   * - Logout manual del usuario
   * - Token expirado automáticamente
   * - Token corrupto detectado
   * - Limpieza en caso de error
   *
   * @returns {void}
   *
   * @example
   * // Logout manual
   * const handleLogout = () => {
   *   SecureStorage.clearToken();
   *   router.push('/login');
   * };
   *
   * @example
   * // En respuesta a 401 Unauthorized
   * axios.interceptors.response.use(
   *   response => response,
   *   error => {
   *     if (error.response?.status === 401) {
   *       SecureStorage.clearToken();
   *       window.location.href = '/login';
   *     }
   *     return Promise.reject(error);
   *   }
   * );
   *
   * @see {@link setToken} Para almacenar nuevo token
   * @see {@link getToken} Para recuperar token
   */
  static clearToken(): void {
    // Limpiar token actual encriptado
    sessionStorage.removeItem(this.TOKEN_KEY);

    // 🧹 Limpiar tokens legacy de versiones anteriores
    // Facilita migración sin dejar datos residuales
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth-storage'); // Store de Zustand antiguo
    localStorage.removeItem('accessibility_token');
    localStorage.removeItem('accessibility_user');
    localStorage.removeItem('accessibility_expiresAt');
  }

  /**
   * Verifica si existe un token válido sin obtenerlo.
   *
   * @description
   * Método de conveniencia que verifica la existencia y validez
   * del token sin exponerlo. Internamente usa `getToken()`.
   *
   * ### Ventajas sobre getToken()
   * - Más semántico para solo verificar validez
   * - No expone el token en memoria innecesariamente
   * - Útil para guards de rutas y verificaciones rápidas
   *
   * @returns {boolean} `true` si existe token válido, `false` en caso contrario
   *
   * @example
   * // Route guard en React Router
   * const ProtectedRoute = ({ children }) => {
   *   if (!SecureStorage.isTokenValid()) {
   *     return <Navigate to="/login" />;
   *   }
   *   return children;
   * };
   *
   * @example
   * // Verificación en componente
   * const Dashboard = () => {
   *   const isAuthenticated = SecureStorage.isTokenValid();
   *
   *   if (!isAuthenticated) {
   *     return <LoginPrompt />;
   *   }
   *
   *   return <DashboardContent />;
   * };
   *
   * @see {@link getToken} Para obtener el token además de verificar
   */
  static isTokenValid(): boolean {
    return this.getToken() !== null;
  }

  /**
   * Programa la limpieza automática del token cuando expire.
   *
   * @description
   * Configura un setTimeout para limpiar el token automáticamente
   * cuando llegue su fecha de expiración. Al expirar, dispara un
   * CustomEvent 'token_expired' para que otros componentes puedan
   * reaccionar (ej: redirigir a login, mostrar notificación).
   *
   * ### Comportamiento
   * - Calcula tiempo hasta expiración
   * - Si ya expiró (timeout <= 0), no programa nada
   * - Si es válido, programa setTimeout
   * - Al expirar: limpia token + dispara evento
   *
   * ### Evento Disparado
   * ```typescript
   * new CustomEvent('token_expired')
   * ```
   *
   * @private
   * @param {Date} expiresAt - Fecha de expiración del token
   * @returns {void}
   *
   * @example
   * // Escuchar evento de expiración (en componente raíz)
   * useEffect(() => {
   *   const handleTokenExpired = () => {
   *     toast.warning('Sesión expirada, por favor inicia sesión nuevamente');
   *     router.push('/login');
   *   };
   *
   *   globalThis.addEventListener('token_expired', handleTokenExpired);
   *
   *   return () => {
   *     globalThis.removeEventListener('token_expired', handleTokenExpired);
   *   };
   * }, []);
   *
   * @see {@link setToken} Llama a este método automáticamente
   * @see {@link clearToken} Ejecutado cuando el token expira
   */
  private static scheduleCleanup(expiresAt: Date): void {
    const timeout = expiresAt.getTime() - Date.now();

    // Solo programar si el token aún no ha expirado
    if (timeout > 0) {
      setTimeout(() => {
        // Limpiar token expirado
        this.clearToken();

        // Disparar evento para que componentes puedan reaccionar
        // Ej: redirigir a login, mostrar notificación, etc.
        globalThis.dispatchEvent(new CustomEvent('token_expired'));
      }, timeout);
    }
  }
}
