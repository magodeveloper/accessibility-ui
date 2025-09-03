import { useCallback, useEffect, useRef, useState, useMemo } from 'react';
import { toast } from 'sonner';

import { InputSanitizer, SecurityValidators } from '@/utils/security';

// Tipos optimizados
type FormDataValue = string | number | boolean | Array<string | number | boolean>;
type FormDataObject = Record<string, FormDataValue>;
type SanitizationType = 'text' | 'email' | 'url' | 'filename';
type SecurityAction = 'login' | 'register' | 'api_call' | 'form_submit';

interface SecurityAlert {
  id: string;
  type: 'warning' | 'error' | 'info';
  message: string;
  timestamp: number;
}

interface SecurityConfig {
  enableRateLimit: boolean;
  enableXssDetection: boolean;
  enableSqlDetection: boolean;
  maxAlerts: number;
  rateLimitWindows: Record<SecurityAction, number>;
}

interface PasswordValidationResult {
  isValid: boolean;
  score: number;
  suggestions: string[];
  strength: 'weak' | 'fair' | 'good' | 'strong';
}

interface SecurityReport {
  timestamp: string;
  securityEnabled: boolean;
  alerts: SecurityAlert[];
  userAgent: string;
  url: string;
  rateLimitStatus: Record<string, number>;
}

// Configuración por defecto
const DEFAULT_CONFIG: SecurityConfig = {
  enableRateLimit: true,
  enableXssDetection: true,
  enableSqlDetection: true,
  maxAlerts: 10,
  rateLimitWindows: {
    login: 5,
    register: 3,
    api_call: 20,
    form_submit: 10,
  },
};

const isDev = import.meta.env.DEV;

// Hook principal optimizado para validaciones de seguridad
export function useSecurity(config: Partial<SecurityConfig> = {}) {
  const mergedConfig = useMemo(() => ({ ...DEFAULT_CONFIG, ...config }), [config]);

  const [isSecurityEnabled, setIsSecurityEnabled] = useState(true);
  const [alerts, setAlerts] = useState<SecurityAlert[]>([]);
  const alertIdCounter = useRef(0);
  const rateLimitCache = useRef<Map<string, number[]>>(new Map());

  // Función optimizada para agregar alertas
  const addAlert = useCallback(
    (type: SecurityAlert['type'], message: string) => {
      const alert: SecurityAlert = {
        id: `alert_${++alertIdCounter.current}`,
        type,
        message,
        timestamp: Date.now(),
      };

      setAlerts(prev => {
        const newAlerts = [alert, ...prev].slice(0, mergedConfig.maxAlerts);
        return newAlerts;
      });

      // Toast notification
      switch (type) {
        case 'error':
          toast.error(message);
          break;
        case 'warning':
          toast.warning(message);
          break;
        default:
          toast.info(message);
      }

      if (isDev) {
        console.warn('Security Alert:', alert);
      }
    },
    [mergedConfig.maxAlerts],
  );

  // Limpiar alertas antiguas
  const clearOldAlerts = useCallback(() => {
    const now = Date.now();
    const maxAge = 5 * 60 * 1000; // 5 minutos

    setAlerts(prev => prev.filter(alert => now - alert.timestamp < maxAge));
  }, []);

  // Limpiar alertas periódicamente
  useEffect(() => {
    const interval = setInterval(clearOldAlerts, 60000); // Cada minuto
    return () => clearInterval(interval);
  }, [clearOldAlerts]);

  // Sanitización optimizada con cache
  const sanitizeInput = useCallback(
    (input: string, type: SanitizationType = 'text'): string => {
      if (!isSecurityEnabled) return input;

      try {
        switch (type) {
          case 'email':
            return InputSanitizer.sanitizeEmail(input);
          case 'url':
            return InputSanitizer.sanitizeUrl(input);
          case 'filename':
            return InputSanitizer.sanitizeFileName(input);
          default:
            return InputSanitizer.sanitizeText(input);
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Error de validación';
        addAlert('error', message);
        throw error;
      }
    },
    [isSecurityEnabled, addAlert],
  );

  // Validación de contraseña optimizada
  const validatePassword = useCallback(
    (password: string): PasswordValidationResult => {
      if (!isSecurityEnabled) {
        return {
          isValid: true,
          score: 100,
          suggestions: [],
          strength: 'strong',
        };
      }

      const result = SecurityValidators.validatePasswordStrength(password);

      // Determinar fuerza basada en score
      let strength: PasswordValidationResult['strength'] = 'weak';
      if (result.score >= 80) strength = 'strong';
      else if (result.score >= 60) strength = 'good';
      else if (result.score >= 40) strength = 'fair';

      if (!result.isValid && result.suggestions.length > 0) {
        addAlert('warning', 'Contraseña débil: ' + result.suggestions.join(', '));
      }

      return {
        ...result,
        strength,
      };
    },
    [isSecurityEnabled, addAlert],
  );

  // Detección de contenido malicioso optimizada
  const detectMaliciousContent = useCallback(
    (input: string): boolean => {
      if (!isSecurityEnabled) return false;

      let isMalicious = false;
      const threats: string[] = [];

      if (mergedConfig.enableSqlDetection) {
        const isSqlInjection = SecurityValidators.detectSqlInjection(input);
        if (isSqlInjection) {
          threats.push('SQL Injection');
          isMalicious = true;
        }
      }

      if (mergedConfig.enableXssDetection) {
        const isXss = SecurityValidators.detectXss(input);
        if (isXss) {
          threats.push('XSS');
          isMalicious = true;
        }
      }

      if (isMalicious) {
        addAlert('error', `Contenido malicioso detectado: ${threats.join(', ')}`);

        if (isDev) {
          console.warn('Security threat detected:', { input, threats });
        }
      }

      return isMalicious;
    },
    [isSecurityEnabled, mergedConfig, addAlert],
  );

  // Rate limiting optimizado con ventana deslizante
  const checkRateLimit = useCallback(
    (action: SecurityAction, customLimit?: number): boolean => {
      if (!isSecurityEnabled || !mergedConfig.enableRateLimit) return true;

      const now = Date.now();
      const windowMs = 60 * 1000; // 1 minuto
      const limit = customLimit ?? mergedConfig.rateLimitWindows[action];

      const key = `${action}_${Math.floor(now / windowMs)}`;
      const requests = rateLimitCache.current.get(key) ?? [];

      // Limpiar requests antiguos
      const validRequests = requests.filter(timestamp => now - timestamp < windowMs);

      if (validRequests.length >= limit) {
        addAlert('error', `Rate limit excedido para ${action}. Intenta más tarde.`);
        return false;
      }

      // Agregar request actual
      validRequests.push(now);
      rateLimitCache.current.set(key, validRequests);

      // Limpiar cache antiguo
      if (rateLimitCache.current.size > 100) {
        const entries = Array.from(rateLimitCache.current.entries());
        entries.slice(0, 50).forEach(([k]) => rateLimitCache.current.delete(k));
      }

      return true;
    },
    [isSecurityEnabled, mergedConfig, addAlert],
  );

  // Sanitizar datos de formulario completos
  const sanitizeFormData = useCallback(
    (data: FormDataObject): FormDataObject => {
      if (!isSecurityEnabled) return data;

      try {
        return InputSanitizer.sanitizeFormData(data);
      } catch (error) {
        addAlert('error', 'Error al procesar datos del formulario');
        throw error;
      }
    },
    [isSecurityEnabled, addAlert],
  );

  // Generar reporte de seguridad optimizado
  const generateSecurityReport = useCallback((): SecurityReport => {
    const rateLimitStatus: Record<string, number> = {};

    // Obtener estado actual de rate limits
    Object.keys(mergedConfig.rateLimitWindows).forEach(action => {
      const now = Date.now();
      const windowMs = 60 * 1000;
      const key = `${action}_${Math.floor(now / windowMs)}`;
      const requests = rateLimitCache.current.get(key) ?? [];
      rateLimitStatus[action] = requests.length;
    });

    const report: SecurityReport = {
      timestamp: new Date().toISOString(),
      securityEnabled: isSecurityEnabled,
      alerts,
      userAgent: navigator.userAgent,
      url: window.location.href,
      rateLimitStatus,
    };

    if (isDev) {
      console.log('Security Report:', report);
    }

    return report;
  }, [isSecurityEnabled, alerts, mergedConfig]);

  // Monitorear eventos de seguridad
  useEffect(() => {
    if (!isSecurityEnabled) return;

    const handleSecurityEvent = (event: Event) => {
      const customEvent = event as CustomEvent;
      const { type = 'warning', message } = customEvent.detail || {};
      addAlert(type, message || 'Evento de seguridad detectado');
    };

    const eventName = 'security_alert';
    window.addEventListener(eventName, handleSecurityEvent);

    return () => {
      window.removeEventListener(eventName, handleSecurityEvent);
    };
  }, [isSecurityEnabled, addAlert]);

  // Limpiar alertas manualmente
  const clearAlerts = useCallback(() => {
    setAlerts([]);
  }, []);

  // Obtener estadísticas de seguridad
  const getSecurityStats = useCallback(() => {
    const errorAlerts = alerts.filter(a => a.type === 'error').length;
    const warningAlerts = alerts.filter(a => a.type === 'warning').length;

    return {
      totalAlerts: alerts.length,
      errorAlerts,
      warningAlerts,
      isHealthy: errorAlerts === 0,
    };
  }, [alerts]);

  return {
    // Estado
    isSecurityEnabled,
    alerts,
    securityStats: getSecurityStats(),

    // Funciones de sanitización
    sanitizeInput,
    sanitizeFormData,

    // Funciones de validación
    validatePassword,
    detectMaliciousContent,
    checkRateLimit,

    // Utilidades
    generateSecurityReport,
    clearAlerts,
    getSecurityStats,

    // Configuración
    setIsSecurityEnabled,
    config: mergedConfig,
  };
}

// Hook específico optimizado para autenticación segura
export function useAuthSecurity(config?: Partial<SecurityConfig>) {
  const security = useSecurity(config);

  const validateLoginData = useCallback(
    (email: string, password: string) => {
      try {
        // Verificar rate limiting primero
        if (!security.checkRateLimit('login')) {
          throw new Error('Demasiados intentos de login');
        }

        // Sanitizar email
        const cleanEmail = security.sanitizeInput(email, 'email');

        // Detectar contenido malicioso en email
        if (security.detectMaliciousContent(cleanEmail)) {
          throw new Error('Email contiene contenido potencialmente peligroso');
        }

        // Validar contraseña (no sanitizar para mantener caracteres especiales)
        const passwordValidation = security.validatePassword(password);

        return {
          email: cleanEmail,
          password, // Mantener password original
          isPasswordValid: passwordValidation.isValid,
          passwordScore: passwordValidation.score,
          passwordStrength: passwordValidation.strength,
          passwordSuggestions: passwordValidation.suggestions,
        };
      } catch (error) {
        console.error('Auth validation error:', error);
        throw error;
      }
    },
    [security],
  );

  const validateRegistrationData = useCallback(
    (userData: FormDataObject) => {
      try {
        // Rate limiting para registro
        if (!security.checkRateLimit('register')) {
          throw new Error('Demasiados intentos de registro');
        }

        // Sanitizar todos los datos
        const sanitizedData = security.sanitizeFormData(userData);

        // Validaciones específicas para email
        if (typeof sanitizedData.email === 'string') {
          const cleanEmail = security.sanitizeInput(sanitizedData.email, 'email');

          if (security.detectMaliciousContent(cleanEmail)) {
            throw new Error('Email contiene contenido malicioso');
          }

          sanitizedData.email = cleanEmail;
        }

        // Validaciones específicas para contraseña
        if (typeof sanitizedData.password === 'string') {
          const passwordValidation = security.validatePassword(sanitizedData.password);

          if (!passwordValidation.isValid) {
            throw new Error(`Contraseña no válida: ${passwordValidation.suggestions.join(', ')}`);
          }

          // Agregar información de fortaleza
          sanitizedData._passwordStrength = passwordValidation.strength;
          sanitizedData._passwordScore = passwordValidation.score;
        }

        return sanitizedData;
      } catch (error) {
        console.error('Registration validation error:', error);
        throw error;
      }
    },
    [security],
  );

  // Validar token JWT (básico)
  const validateToken = useCallback(
    (token: string): boolean => {
      if (!token) return false;

      try {
        // Verificar formato básico de JWT (3 partes separadas por puntos)
        const parts = token.split('.');
        if (parts.length !== 3) return false;

        // Verificar que no contiene contenido malicioso
        if (security.detectMaliciousContent(token)) {
          return false;
        }

        return true;
      } catch (error) {
        console.error('Token validation error:', error);
        return false;
      }
    },
    [security],
  );

  // Generar nonce seguro para CSP
  const generateNonce = useCallback((): string => {
    const array = new Uint8Array(16);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }, []);

  return {
    ...security,
    validateLoginData,
    validateRegistrationData,
    validateToken,
    generateNonce,
  };
}
