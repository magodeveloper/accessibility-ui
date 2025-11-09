/**
 * @fileoverview Formulario de inicio de sesión con validación y manejo de errores
 * @author AccessibilityApp Team
 * @version 1.0.0
 * @description
 * Componente de formulario para autenticación de usuarios.
 * Incluye validación con Zod, manejo de estados y feedback visual.
 *
 * @features
 * - Validación de formulario con Zod y React Hook Form
 * - Manejo de errores con feedback visual
 * - Internacionalización completa (i18n)
 * - Estados de carga y error
 * - Links a recuperación de contraseña y registro
 * - Animaciones y transiciones suaves
 * - Accesibilidad WCAG 2.1 AA
 */

import { zodResolver } from '@hookform/resolvers/zod';
import Email from '@mui/icons-material/Email';
import Lock from '@mui/icons-material/Lock';
import LockReset from '@mui/icons-material/LockReset';
import LoginIconMui from '@mui/icons-material/Login';
import PersonAdd from '@mui/icons-material/PersonAdd';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Fade from '@mui/material/Fade';
import InputAdornment from '@mui/material/InputAdornment';
import Link from '@mui/material/Link';
import { alpha, useTheme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';
import { z } from 'zod';

import { useAuth } from '@/hooks/useAuth';

const LoginIcon = LoginIconMui;

/**
 * Schema de validación para el formulario de login
 * @description Valida email y contraseña usando Zod
 */
const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'login.validation.email.invalid')
    .refine(val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: 'login.validation.email.invalid',
    }),
  password: z.string().min(1, 'login.validation.password.required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

/**
 * Formulario de inicio de sesión
 * @returns {JSX.Element} Formulario completo con validación y manejo de errores
 */
const LoginForm = () => {
  const { t } = useTranslation();
  const { login } = useAuth();
  const theme = useTheme();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  /**
   * Maneja el envío del formulario de login
   * @param {LoginFormData} formData - Datos del formulario validados
   */
  const onSubmit = async (formData: LoginFormData) => {
    setIsLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);

      if (!result) {
        // Login falló - el error ya fue manejado por useAuth
      }
    } catch (error: unknown) {
      // Extraer y traducir el mensaje de error
      let errorMessage = t('login.errors.generic');

      if (error && typeof error === 'object') {
        // Error de Axios con response.data
        if ('response' in error && error.response && typeof error.response === 'object') {
          const response = error.response as { data?: { message?: string; error?: string } };
          if (response.data?.message) {
            errorMessage = response.data.message;
          } else if (response.data?.error) {
            errorMessage = response.data.error;
          }
        }
        // Error estándar con message
        else if ('message' in error && typeof error.message === 'string') {
          errorMessage = error.message;
        }
      }

      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ width: '100%', mt: 0, pt: 0 }}>
      {/* Error Message */}
      <Fade in={!!error}>
        <Box sx={{ mb: 2 }}>
          {error && (
            <Alert
              severity="error"
              sx={{
                borderRadius: 2,
                '& .MuiAlert-icon': {
                  fontSize: 24,
                },
              }}
            >
              {error}
            </Alert>
          )}
        </Box>
      </Fade>

      {/* Email Field */}
      <TextField
        {...register('email')}
        fullWidth
        label={t('login.email')}
        type="email"
        variant="outlined"
        margin="none"
        error={!!errors.email}
        helperText={errors.email?.message && t(errors.email.message)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Email color="action" />
              </InputAdornment>
            ),
          },
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`,
            },
            '&.Mui-focused': {
              boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.25)}`,
            },
          },
        }}
      />

      {/* Password Field */}
      <TextField
        {...register('password')}
        fullWidth
        label={t('login.password')}
        type="password"
        variant="outlined"
        margin="none"
        error={!!errors.password}
        helperText={errors.password?.message && t(errors.password.message)}
        autoComplete="off"
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Lock color="action" />
              </InputAdornment>
            ),
            autoComplete: 'off',
          },
        }}
        sx={{
          mt: 2,
          '& .MuiOutlinedInput-root': {
            borderRadius: 2,
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`,
            },
            '&.Mui-focused': {
              boxShadow: `0 4px 20px ${alpha(theme.palette.primary.main, 0.25)}`,
            },
          },
        }}
      />

      {/* Submit Button */}
      <Button
        type="submit"
        fullWidth
        disabled={isLoading}
        variant="contained"
        size="large"
        startIcon={<LoginIcon />}
        sx={{
          mt: 2,
          mb: 0,
          py: 1.5,
          borderRadius: 2,
          textTransform: 'none',
          fontSize: '1rem',
          fontWeight: 600,
          background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
          boxShadow: `0 4px 14px ${alpha(theme.palette.primary.main, 0.4)}`,
          transition: 'all 0.3s ease',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.5)}`,
            background: `linear-gradient(135deg, ${theme.palette.primary.dark} 0%, ${theme.palette.primary.main} 100%)`,
          },
          '&:active': {
            transform: 'translateY(0)',
          },
          '&:disabled': {
            background: theme.palette.action.disabledBackground,
            boxShadow: 'none',
          },
        }}
      >
        {isLoading ? t('common.loading') : t('login.submit')}
      </Button>

      {/* Forgot Password Link */}
      <Box sx={{ textAlign: 'center', mt: 2 }}>
        <Link
          component={RouterLink}
          to="/forgot-password"
          variant="body2"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            color: 'primary.main',
            textDecoration: 'none',
            fontWeight: 500,
            transition: 'all 0.2s ease',
            '&:hover': {
              textDecoration: 'underline',
              gap: 0.75,
            },
          }}
        >
          <LockReset fontSize="small" />
          {t('login.forgotLink')}
        </Link>
      </Box>

      {/* Register Link */}
      <Box
        sx={{
          textAlign: 'center',
          mt: 3,
          pt: 2,
          borderTop: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Link
          component={RouterLink}
          to="/register"
          variant="body2"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            color: 'secondary.main',
            textDecoration: 'none',
            fontWeight: 500,
            transition: 'all 0.2s ease',
            '&:hover': {
              textDecoration: 'underline',
              color: 'secondary.dark',
              gap: 0.75,
            },
          }}
        >
          <PersonAdd fontSize="small" />
          {t('login.registerLink')}
        </Link>
      </Box>
    </Box>
  );
};

export default LoginForm;
