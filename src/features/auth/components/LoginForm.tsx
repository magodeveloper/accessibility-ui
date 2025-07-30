// src/features/auth/components/LoginForm.tsx
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '../../../hooks/useAuth';
import { authService } from '../../../api/authService';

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
  const { login } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const response = await authService.login(data);
      login(response);
      toast.success(t('login.success'));
      navigate('/'); // Redirige al Home o Dashboard
    } catch (error) {
      console.error('Login error:', error);
      toast.error(t('login.error'));
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate display="flex" flexDirection="column" gap={2}>
      <TextField
        label={t('login.email')}
        type="email"
        fullWidth
        variant="outlined"
        {...register('email')}
        error={!!errors.email}
        helperText={errors.email?.message}
        slotProps={{
          input: {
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
      >
        {isSubmitting ? t('login.loading') : t('login.submit')}
      </Button>
    </Box>
  );
};