// === UTILIDADES DE SANITIZACIÓN Y VALIDACIÓN ===

// Tipos para datos de formulario
type FormDataValue = string | number | boolean | Array<string | number | boolean>;
type FormDataObject = Record<string, FormDataValue>;

export class InputSanitizer {
  // Sanitizar texto general (prevenir XSS básico)
  static sanitizeText(input: string): string {
    if (!input || typeof input !== 'string') return '';

    return input
      .trim()
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;')
      .replace(/\//g, '&#x2F;')
      .replace(/\\/g, '&#x5C;')
      .replace(/&/g, '&amp;'); // Debe ir al final
  }

  // Sanitizar email
  static sanitizeEmail(email: string): string {
    if (!email || typeof email !== 'string') return '';

    // Remover espacios y convertir a lowercase
    const cleaned = email.trim().toLowerCase();

    // Validación básica de formato
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(cleaned)) {
      throw new Error('Formato de email inválido');
    }

    return cleaned;
  }

  // Sanitizar URL (para análisis de accesibilidad)
  static sanitizeUrl(url: string): string {
    if (!url || typeof url !== 'string') return '';

    try {
      const urlObj = new URL(url.trim());

      // Solo permitir http y https
      if (!['http:', 'https:'].includes(urlObj.protocol)) {
        throw new Error('Protocolo no permitido');
      }

      // Prevenir URLs maliciosas comunes
      const hostname = urlObj.hostname.toLowerCase();
      const blockedDomains = ['localhost', '127.0.0.1', '0.0.0.0'];

      // En producción, bloquear localhost
      if (import.meta.env.PROD && blockedDomains.some(blocked => hostname.includes(blocked))) {
        throw new Error('Dominio no permitido');
      }

      return urlObj.toString();
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
      throw new Error(`URL inválida: ${errorMessage}`);
    }
  }

  // Sanitizar nombre de archivo
  static sanitizeFileName(fileName: string): string {
    if (!fileName || typeof fileName !== 'string') return '';

    return fileName
      .trim()
      .replace(/[^a-zA-Z0-9._-]/g, '_') // Solo caracteres seguros
      .replace(/^\.+/, '') // Remover puntos al inicio
      .substring(0, 255); // Limitar longitud
  }

  // Validar y sanitizar datos de formulario
  static sanitizeFormData(data: FormDataObject): FormDataObject {
    const sanitized: FormDataObject = {};

    for (const [key, value] of Object.entries(data)) {
      if (typeof value === 'string') {
        sanitized[key] = this.sanitizeText(value);
      } else if (typeof value === 'number') {
        sanitized[key] = Number.isFinite(value) ? value : 0;
      } else if (typeof value === 'boolean') {
        sanitized[key] = Boolean(value);
      } else if (Array.isArray(value)) {
        sanitized[key] = value.map((item: string | number | boolean) =>
          typeof item === 'string' ? this.sanitizeText(item) : item,
        );
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }
}

// Validadores específicos
export class SecurityValidators {
  // Validar fuerza de contraseña
  static validatePasswordStrength(password: string): {
    isValid: boolean;
    score: number;
    suggestions: string[];
  } {
    const suggestions: string[] = [];
    let score = 0;

    if (!password || password.length < 8) {
      suggestions.push('Usar al menos 8 caracteres');
    } else {
      score += 1;
    }

    if (!/[a-z]/.test(password)) {
      suggestions.push('Incluir letras minúsculas');
    } else {
      score += 1;
    }

    if (!/[A-Z]/.test(password)) {
      suggestions.push('Incluir letras mayúsculas');
    } else {
      score += 1;
    }

    if (!/\d/.test(password)) {
      suggestions.push('Incluir números');
    } else {
      score += 1;
    }

    if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
      suggestions.push('Incluir caracteres especiales');
    } else {
      score += 1;
    }

    // Penalizar patrones comunes
    const commonPatterns = [/123456/, /password/i, /qwerty/i, /admin/i, /login/i];

    if (commonPatterns.some(pattern => pattern.test(password))) {
      suggestions.push('Evitar patrones comunes');
      score -= 1;
    }

    return {
      isValid: score >= 3,
      score: Math.max(0, score),
      suggestions,
    };
  }

  // Detectar posibles inyecciones SQL (aunque sea frontend)
  static detectSqlInjection(input: string): boolean {
    const sqlPatterns = [
      /(\bselect\b|\bunion\b|\binsert\b|\bupdate\b|\bdelete\b)/i,
      /(\bdrop\b|\bcreate\b|\balter\b)/i,
      /(\bor\b\s+\d+\s*=\s*\d+)/i,
      /(\band\b\s+\d+\s*=\s*\d+)/i,
      /(--|\/\*|\*\/|;)/,
      /(\bexec\b|\bexecute\b|\bsp_\w+)/i,
    ];

    return sqlPatterns.some(pattern => pattern.test(input));
  }

  // Detectar XSS básico
  static detectXss(input: string): boolean {
    const xssPatterns = [
      /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
      /<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi,
      /javascript:/i,
      /on\w+\s*=\s*["'][^"']*["']/i,
      /<img[^>]*src\s*=\s*["']?javascript:/i,
    ];

    return xssPatterns.some(pattern => pattern.test(input));
  }

  // Validar rate limiting básico
  static checkRateLimit(key: string, maxRequests: number = 10, windowMs: number = 60000): boolean {
    const now = Date.now();
    const storageKey = `rate_limit_${key}`;

    let requests: number[] = [];
    try {
      const stored = sessionStorage.getItem(storageKey);
      if (stored) {
        requests = JSON.parse(stored).filter((time: number) => now - time < windowMs);
      }
    } catch (error) {
      console.warn('Error reading rate limit data:', error);
    }

    if (requests.length >= maxRequests) {
      return false; // Rate limit exceeded
    }

    requests.push(now);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(requests));
    } catch (error) {
      console.warn('Error storing rate limit data:', error);
    }

    return true;
  }
}
