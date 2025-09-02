import { zodResolver } from '@hookform/resolvers/zod';
import { Email, Lock, Login as LoginIcon, LockReset } from '@mui/icons-material';
import { Box, TextField, InputAdornment, Link, Button } from '@mui/material';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { z } from 'zod';

import { useAuth } from '@/hooks/useAuth';

// Schema de validación
const loginSchema = z.object({
  email: z.string().email('login.validation.email.invalid'),
  password: z.string().min(1, 'login.validation.password.required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

const LoginForm = () => {
  const { t } = useTranslation();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (formData: LoginFormData) => {
    setIsLoading(true);
    setError('');

    try {
      const result = await login(formData.email, formData.password);

      if (result) {
        navigate('/dashboard', { replace: true });
      } else {
        const errorMessage = t('login.error.generic');
        setError(errorMessage);
      }
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : t('login.error.generic');
      console.error('Login error:', error);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ width: '100%' }}>
      {/* Email Field */}
      <TextField
        {...register('email')}
        fullWidth
        label={t('login.email')}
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
        label={t('login.password')}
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

      {/* Error Message */}
      {error && <Box sx={{ color: 'error.main', mt: 1, fontSize: '0.875rem' }}>{error}</Box>}

      {/* Submit Button */}
      <Button
        type="submit"
        fullWidth
        disabled={isLoading}
        variant="contained"
        sx={{ mt: 3, mb: 2 }}
        startIcon={<LoginIcon />}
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
            '&:hover': {
              textDecoration: 'underline',
            },
          }}
        >
          <LockReset fontSize="small" />
          {t('login.forgotLink')}
        </Link>
      </Box>
    </Box>
  );
};

export default LoginForm;
