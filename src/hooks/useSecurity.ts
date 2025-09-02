import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';

import { InputSanitizer, SecurityValidators } from '@/utils/security';

// Tipos para datos de formulario
type FormDataValue = string | number | boolean | Array<string | number | boolean>;
type FormDataObject = Record<string, FormDataValue>;

// Hook para validaciones de seguridad en formularios
export function useSecurity() {
  const [isSecurityEnabled, setIsSecurityEnabled] = useState(true);
  const [securityAlerts, setSecurityAlerts] = useState<string[]>([]);

  // Sanitizar datos de entrada
  const sanitizeInput = useCallback(
    (input: string, type: 'text' | 'email' | 'url' | 'filename' = 'text'): string => {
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
        toast.error(message);
        throw error;
      }
    },
    [],
  );

  // Validar fuerza de contraseña
  const validatePassword = useCallback((password: string) => {
    const result = SecurityValidators.validatePasswordStrength(password);

    if (!result.isValid) {
      setSecurityAlerts(result.suggestions);
    } else {
      setSecurityAlerts([]);
    }

    return result;
  }, []);

  // Detectar contenido malicioso
  const detectMaliciousContent = useCallback((input: string): boolean => {
    const isSqlInjection = SecurityValidators.detectSqlInjection(input);
    const isXss = SecurityValidators.detectXss(input);

    if (isSqlInjection || isXss) {
      toast.error('Contenido potencialmente peligroso detectado');
      console.warn('Security alert:', { input, isSqlInjection, isXss });
      return true;
    }

    return false;
  }, []);

  // Validar rate limiting
  const checkRateLimit = useCallback((action: string, maxRequests: number = 10): boolean => {
    const allowed = SecurityValidators.checkRateLimit(action, maxRequests);

    if (!allowed) {
      toast.error('Demasiadas peticiones - Intenta más tarde');
    }

    return allowed;
  }, []);

  // Sanitizar datos de formulario completos
  const sanitizeFormData = useCallback((data: FormDataObject): FormDataObject => {
    try {
      return InputSanitizer.sanitizeFormData(data);
    } catch (error) {
      toast.error('Error al procesar datos del formulario');
      throw error;
    }
  }, []);

  // Monitorear alertas de seguridad
  useEffect(() => {
    const handleSecurityEvent = (event: CustomEvent) => {
      console.warn('Security event:', event.detail);
      toast.warning(`Alerta de seguridad: ${event.detail.message}`);
    };

    window.addEventListener('security_alert', handleSecurityEvent as (event: Event) => void);

    return () => {
      window.removeEventListener('security_alert', handleSecurityEvent as (event: Event) => void);
    };
  }, []);

  // Generar reporte de seguridad
  const generateSecurityReport = useCallback(() => {
    const report = {
      timestamp: new Date().toISOString(),
      securityEnabled: isSecurityEnabled,
      alerts: securityAlerts,
      userAgent: navigator.userAgent,
      url: window.location.href,
    };

    console.log('Security Report:', report);
    return report;
  }, [isSecurityEnabled, securityAlerts]);

  return {
    // Estado
    isSecurityEnabled,
    securityAlerts,

    // Funciones de sanitización
    sanitizeInput,
    sanitizeFormData,

    // Funciones de validación
    validatePassword,
    detectMaliciousContent,
    checkRateLimit,

    // Utilidades
    generateSecurityReport,

    // Configuración
    setIsSecurityEnabled,
  };
}

// Hook específico para autenticación segura
export function useAuthSecurity() {
  const security = useSecurity();

  const validateLoginData = useCallback(
    (email: string, password: string) => {
      try {
        // Sanitizar email
        const cleanEmail = security.sanitizeInput(email, 'email');

        // Validar contraseña
        const passwordValidation = security.validatePassword(password);

        // Verificar rate limiting para login
        const rateLimitOk = security.checkRateLimit('login', 5); // Máximo 5 intentos por minuto

        if (!rateLimitOk) {
          throw new Error('Demasiados intentos de login');
        }

        return {
          email: cleanEmail,
          password, // No sanitizar la contraseña para no alterar su valor
          isPasswordValid: passwordValidation.isValid,
          passwordScore: passwordValidation.score,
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
        // Sanitizar todos los datos
        const sanitizedData = security.sanitizeFormData(userData);

        // Validaciones específicas
        if (typeof sanitizedData.email === 'string') {
          sanitizedData.email = security.sanitizeInput(sanitizedData.email, 'email');
        }

        if (typeof sanitizedData.password === 'string') {
          const passwordValidation = security.validatePassword(sanitizedData.password);
          if (!passwordValidation.isValid) {
            throw new Error('La contraseña no cumple con los requisitos de seguridad');
          }
        }

        // Rate limiting para registro
        const rateLimitOk = security.checkRateLimit('register', 3); // Máximo 3 registros por minuto
        if (!rateLimitOk) {
          throw new Error('Demasiados intentos de registro');
        }

        return sanitizedData;
      } catch (error) {
        console.error('Registration validation error:', error);
        throw error;
      }
    },
    [security],
  );

  return {
    ...security,
    validateLoginData,
    validateRegistrationData,
  };
}
