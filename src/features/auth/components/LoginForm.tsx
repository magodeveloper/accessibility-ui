// src/features/auth/components/LoginForm.tsx
import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';

import { useUsers } from '@/hooks/useUsers';
import { usersService } from '@/api/usersService';

import {
  Box,
  Button,
  TextField,
  InputAdornment
} from '@mui/material';

import { Email, Lock, Login as LoginIcon } from '@mui/icons-material';
import { toast } from 'sonner';

const loginSchema = z.object({
  email: z.string().email({ message: 'Correo inválido' }),
  password: z.string().min(6, { message: 'Mínimo 6 caracteres' }),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginForm = () => {
  const { t } = useTranslation();
  const { login } = useUsers();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (formData: LoginFormData) => {
    try {
      const response = await usersService.getAuthenticated(formData.email, formData.password);
      if (response) {
        login(response);
        toast.success(t('login.success'));
        navigate('/');
      } else {
        toast.error(t('login.invalidCredentials'));
      }
    } catch (error) {
      console.error('Login error:', error);
      toast.error(t('login.serverError'));
    }
  };

  return (
    <Box
      component="form"
      role="form"
      aria-live="polite"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      display="flex"
      flexDirection="column"
      gap={2}
    >
      <TextField
        id="email"
        label={t('login.email')}
        autoComplete="email"
        type="email"
        fullWidth
        variant="outlined"
        {...register('email')}
        error={!!errors.email}
        helperText={errors.email?.message}
        slotProps={{
          input: {
            'aria-label': t('login.email'),
            startAdornment: (
              <InputAdornment position="start">
                <Email />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        label={t('login.password')}
        type="password"
        fullWidth
        variant="outlined"
        {...register('password')}
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start">
                <Lock />
              </InputAdornment>
            ),
          },
        }}
      />

      <Button
        type="submit"
        variant="contained"
        color="primary"
        size="large"
        fullWidth
        startIcon={<LoginIcon />}
        disabled={isSubmitting}
        aria-busy={isSubmitting}
      >
        {isSubmitting ? t('login.loading') : t('login.submit')}
      </Button>
    </Box>
  );
};