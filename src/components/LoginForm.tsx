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

const LoginIcon = LoginIconMui; // Rename for consistency

import { useAuth } from '@/hooks/useAuth';

// Schema de validación
const loginSchema = z.object({
  email: z.string().email({ message: 'login.validation.email.invalid' }),
  password: z.string().min(1, 'login.validation.password.required'),
});

type LoginFormData = z.infer<typeof loginSchema>;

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

  const onSubmit = async (formData: LoginFormData) => {
    setIsLoading(true);
    setError('');

    try {
      console.log('🔐 LoginForm: Intentando login con', formData.email);
      const result = await login(formData.email, formData.password);

      if (!result) {
        // Login falló - el error ya fue manejado por useAuth
        console.warn('⚠️ LoginForm: Login falló');
      }
    } catch (error: unknown) {
      // Extraer el mensaje de error del backend
      let errorMessage = t('login.errors.generic');

      if (error && typeof error === 'object') {
        // Caso 1: Error de Axios con response.data.message
        if ('response' in error && error.response && typeof error.response === 'object') {
          const response = error.response as { data?: { message?: string; error?: string } };
          if (response.data?.message) {
            errorMessage = response.data.message;
          } else if (response.data?.error) {
            errorMessage = response.data.error;
          }
        }
        // Caso 2: Error estándar con message
        else if ('message' in error && typeof error.message === 'string') {
          errorMessage = error.message;
        }
      }

      console.error('❌ LoginForm: Error en login:', errorMessage);
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} sx={{ width: '100%' }}>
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
        margin="normal"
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
          mt: 3,
          mb: 2,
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
