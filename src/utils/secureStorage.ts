// === ALMACENAMIENTO SEGURO DE TOKENS ===
import { encryptData, decryptData } from './crypto';

export class SecureStorage {
  private static readonly TOKEN_KEY = 'auth_token_secure';

  // 🔒 Usar variable de entorno en producción, fallback para desarrollo
  private static readonly ENCRYPTION_KEY =
    import.meta.env.VITE_ENCRYPTION_KEY || 'accessibility_app_key_dev_only';

  // Almacenar token de forma segura
  static setToken(token: string, expiresAt: string): void {
    try {
      const payload = {
        token,
        expiresAt,
        timestamp: Date.now(),
      };

      // Encriptar el payload
      const encrypted = encryptData(JSON.stringify(payload), this.ENCRYPTION_KEY);

      // Almacenar en httpOnly cookie sería ideal, pero como fallback usamos sessionStorage
      sessionStorage.setItem(this.TOKEN_KEY, encrypted);

      // Configurar auto-limpieza
      this.scheduleCleanup(new Date(expiresAt));
    } catch (error) {
      console.error('Error storing secure token:', error);
    }
  }

  // Obtener token de forma segura
  static getToken(): string | null {
    try {
      const encrypted = sessionStorage.getItem(this.TOKEN_KEY);
      if (!encrypted) return null;

      const decrypted = decryptData(encrypted, this.ENCRYPTION_KEY);
      const payload = JSON.parse(decrypted);

      // Verificar expiración
      const now = new Date();
      const expires = new Date(payload.expiresAt);

      if (expires <= now) {
        this.clearToken();
        return null;
      }

      return payload.token;
    } catch (error) {
      console.error('Error retrieving secure token:', error);
      this.clearToken(); // Limpiar token corrupto
      return null;
    }
  }

  // Limpiar token
  static clearToken(): void {
    sessionStorage.removeItem(this.TOKEN_KEY);

    // 🧹 Limpiar tokens legacy de localStorage
    localStorage.removeItem('auth_token');
    localStorage.removeItem('auth-storage'); // Store de Zustand antiguo
    localStorage.removeItem('accessibility_token');
    localStorage.removeItem('accessibility_user');
    localStorage.removeItem('accessibility_expiresAt');
  }

  // Verificar si el token es válido
  static isTokenValid(): boolean {
    return this.getToken() !== null;
  }

  // Programar limpieza automática
  private static scheduleCleanup(expiresAt: Date): void {
    const timeout = expiresAt.getTime() - Date.now();
    if (timeout > 0) {
      setTimeout(() => {
        this.clearToken();
        // Disparar evento de expiración
        globalThis.dispatchEvent(new CustomEvent('token_expired'));
      }, timeout);
    }
  }
}
