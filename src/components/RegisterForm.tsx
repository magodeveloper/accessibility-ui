/**
 * @fileoverview Formulario de registro de usuarios con validación completa
 * @author AccessibilityApp Team
 * @version 1.0.0
 * @description
 * Componente de formulario para registro de nuevos usuarios.
 * Incluye validación robusta con Zod, manejo de errores y feedback visual.
 *
 * @features
 * - Validación completa con Zod y React Hook Form
 * - Requisitos de contraseña segura (8+ caracteres, mayúsculas, minúsculas, números, caracteres especiales)
 * - Confirmación de contraseña
 * - Campos opcionales (nickname)
 * - Manejo de errores con notificaciones
 * - Internacionalización completa (i18n)
 * - Redirección automática a login tras registro exitoso
 * - Accesibilidad WCAG 2.1 AA
 */

import { zodResolver } from '@hookform/resolvers/zod';
import AccountCircle from '@mui/icons-material/AccountCircle';
import Badge from '@mui/icons-material/Badge';
import Email from '@mui/icons-material/Email';
import Lock from '@mui/icons-material/Lock';
import PersonAdd from '@mui/icons-material/PersonAdd';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import InputAdornment from '@mui/material/InputAdornment';
import Link from '@mui/material/Link';
import { alpha, useTheme } from '@mui/material/styles';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { useNotify } from '@/hooks/useNotify';
import { useUsers } from '@/hooks/useUsers';
import { ErrorHandler } from '@/utils/errorHandler';

/**
 * Schema de validación para el formulario de registro
 * @description Valida todos los campos incluyendo requisitos de contraseña segura
 */
const registerSchema = z
  .object({
    name: z.string().min(2, 'register.validation.name.min'),
    lastname: z.string().min(2, 'register.validation.lastname.min'),
    nickname: z.string().optional(),
    email: z
      .string()
      .min(1, 'register.validation.email.invalid')
      .refine(val => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
        message: 'register.validation.email.invalid',
      }),
    password: z
      .string()
      .min(8, 'register.validation.password.min')
      .regex(/[A-Z]/, 'register.validation.password.uppercase')
      .regex(/[a-z]/, 'register.validation.password.lowercase')
      .regex(/\d/, 'register.validation.password.number')
      .regex(/[^A-Za-z0-9]/, 'register.validation.password.special'),
    confirmPassword: z.string().min(1, 'register.validation.confirmPassword.required'),
  })
  .refine(data => data.password === data.confirmPassword, {
    message: 'register.validation.confirmPassword.match',
    path: ['confirmPassword'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

/**
 * Formulario de registro de usuarios
 * @returns {JSX.Element} Formulario completo con validación y manejo de errores
 */
export const RegisterForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const { showSuccess, showError } = useNotify();
  const { register: registerUser, isRegisterLoading } = useUsers();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  /**
   * Maneja el envío del formulario de registro
   * @param {RegisterFormData} formData - Datos del formulario validados
   */
  const onSubmit = async (formData: RegisterFormData) => {
    setIsSubmitting(true);

    try {
      // Registrar el usuario usando el hook
      registerUser(
        {
          name: formData.name,
          lastname: formData.lastname,
          nickname: formData.nickname,
          email: formData.email,
          password: formData.password,
        },
        {
          onSuccess: () => {
            // Mostrar notificación de éxito
            showSuccess(t('register.success.title'), t('register.success.message'));

            // Redirigir al login para que el usuario inicie sesión
            setTimeout(() => {
              navigate('/login', { replace: true });
            }, 1500);
          },
          onError: (error: Error) => {
            // Extraer mensaje del backend usando ErrorHandler
            const errorMessage = ErrorHandler.extractErrorMessage(
              error,
              t('register.errors.generic'),
            );
            showError(t('register.errors.title'), errorMessage);
          },
        },
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const isLoading = isRegisterLoading || isSubmitting;

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ width: '100%', mt: 0, pt: 0 }}>
      {/* Name Field */}
      <TextField
        {...register('name')}
        fullWidth
        label={t('register.name')}
        type="text"
        variant="outlined"
        margin="none"
        error={!!errors.name}
        helperText={errors.name?.message && t(errors.name.message)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <AccountCircle color="action" />
              </InputAdornment>
            ),
          },
        }}
      />

      {/* Lastname Field */}
      <TextField
        {...register('lastname')}
        fullWidth
        label={t('register.lastname')}
        type="text"
        variant="outlined"
        margin="none"
        error={!!errors.lastname}
        helperText={errors.lastname?.message && t(errors.lastname.message)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <AccountCircle color="action" />
              </InputAdornment>
            ),
          },
        }}
        sx={{ mt: 2 }}
      />

      {/* Nickname Field (Optional) */}
      <TextField
        {...register('nickname')}
        fullWidth
        label={t('register.nickname')}
        type="text"
        variant="outlined"
        margin="none"
        error={!!errors.nickname}
        helperText={errors.nickname?.message && t(errors.nickname.message)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Badge color="action" />
              </InputAdornment>
            ),
          },
        }}
        sx={{ mt: 2 }}
      />

      {/* Email Field */}
      <TextField
        {...register('email')}
        fullWidth
        label={t('register.email')}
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
        sx={{ mt: 2 }}
      />

      {/* Password Field */}
      <TextField
        {...register('password')}
        fullWidth
        label={t('register.password')}
        type="password"
        variant="outlined"
        margin="none"
        error={!!errors.password}
        helperText={errors.password?.message && t(errors.password.message)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Lock color="action" />
              </InputAdornment>
            ),
          },
        }}
        sx={{ mt: 2 }}
      />

      {/* Confirm Password Field */}
      <TextField
        {...register('confirmPassword')}
        fullWidth
        label={t('register.confirmPassword')}
        type="password"
        variant="outlined"
        margin="none"
        error={!!errors.confirmPassword}
        helperText={errors.confirmPassword?.message && t(errors.confirmPassword.message)}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Lock color="action" />
              </InputAdornment>
            ),
          },
        }}
        sx={{ mt: 2 }}
      />

      {/* Submit Button */}
      <Button
        type="submit"
        fullWidth
        disabled={isLoading}
        variant="contained"
        size="large"
        startIcon={<PersonAdd />}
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
        {isLoading ? t('common.loading') : t('register.submit')}
      </Button>

      {/* Login Link */}
      <Box sx={{ textAlign: 'center', mt: 2 }}>
        <Link
          component={RouterLink}
          to="/login"
          variant="body2"
          sx={{
            color: 'primary.main',
            textDecoration: 'none',
            '&:hover': {
              textDecoration: 'underline',
            },
          }}
        >
          {t('register.loginLink')}
        </Link>
      </Box>
    </Box>
  );
};
