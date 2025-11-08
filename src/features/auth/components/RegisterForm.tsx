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
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { authService } from '@/api/services/authService';
import { useNotify } from '@/hooks/useNotify';

// Schema de validación
const registerSchema = z
  .object({
    name: z.string().min(2, 'register.validation.name.min'),
    lastname: z.string().min(2, 'register.validation.lastname.min'),
    nickname: z.string().optional(),
    email: z.string().email({ message: 'register.validation.email.invalid' }),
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

export const RegisterForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { showSuccess, showError } = useNotify();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (formData: RegisterFormData) => {
    setIsLoading(true);

    try {
      console.log('🔵 RegisterForm: Iniciando registro con', formData.email);

      // 1. Registrar el usuario (solo crea el usuario, no devuelve token)
      await authService.register({
        name: formData.name,
        lastname: formData.lastname,
        nickname: formData.nickname,
        email: formData.email,
        password: formData.password,
      });

      console.log('✅ RegisterForm: Usuario registrado exitosamente');

      // 2. Mostrar notificación de éxito
      showSuccess(t('register.success.title'), t('register.success.message'));

      // 3. Redirigir al login para que el usuario inicie sesión
      setTimeout(() => {
        navigate('/login', { replace: true });
      }, 1500);
    } catch (error: unknown) {
      console.error('❌ RegisterForm: Error en registro:', error);

      // Mostrar error al usuario
      const errorMessage = error instanceof Error ? error.message : t('register.errors.generic');
      showError(t('register.errors.title'), errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ width: '100%' }}>
      {/* Name Field */}
      <TextField
        {...register('name')}
        fullWidth
        label={t('register.name')}
        type="text"
        variant="outlined"
        margin="normal"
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
        margin="normal"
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
      />

      {/* Nickname Field (Optional) */}
      <TextField
        {...register('nickname')}
        fullWidth
        label={t('register.nickname')}
        type="text"
        variant="outlined"
        margin="normal"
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
      />

      {/* Email Field */}
      <TextField
        {...register('email')}
        fullWidth
        label={t('register.email')}
        type="email"
        variant="outlined"
        margin="normal"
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
      />

      {/* Password Field */}
      <TextField
        {...register('password')}
        fullWidth
        label={t('register.password')}
        type="password"
        variant="outlined"
        margin="normal"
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
      />

      {/* Confirm Password Field */}
      <TextField
        {...register('confirmPassword')}
        fullWidth
        label={t('register.confirmPassword')}
        type="password"
        variant="outlined"
        margin="normal"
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
      />

      {/* Submit Button */}
      <Button
        type="submit"
        fullWidth
        disabled={isLoading}
        variant="contained"
        sx={{ mt: 3, mb: 2 }}
        startIcon={<PersonAdd />}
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
