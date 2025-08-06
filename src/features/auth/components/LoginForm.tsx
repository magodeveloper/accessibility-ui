import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { useUsers } from '@/hooks/useUsers';
import { useTranslation } from 'react-i18next';
import { usersService } from '@/api/usersService';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, Link as RouterLink } from 'react-router-dom';

import {
  Box,
  Button,
  TextField,
  InputAdornment,
  Link
} from '@mui/material';

import {
  Email,
  Lock,
  Login as LoginIcon,
  PersonAddAlt,
  LockReset,
} from '@mui/icons-material';

import { toast } from 'sonner';

const loginSchema = z.object({
  email: z.string().email({ message: 'login.errors.email' }),
  password: z.string().min(6, { message: 'login.errors.password' }),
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
      const response = await usersService.getAuthenticated(
        formData.email,
        formData.password
      );
      if (response) {
        login(formData.email, formData.password);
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
      aria-label={t('login.title')}
      aria-live="polite"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      display="flex"
      flexDirection="column"
      gap={2}
    >
      <TextField
        label={t('login.email')}
        autoComplete="email"
        type="email"
        fullWidth
        variant="outlined"
        {...register('email')}
        error={!!errors.email}
        helperText={errors.email ? t(errors.email.message as string) : ''}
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
        error={!!errors.password}
        helperText={errors.password ? t(errors.password.message as string) : ''}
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

      <Box display="flex" justifyContent="space-between" mt={2}>
        <Link
          component={RouterLink}
          to="/register"
          variant="body2"
          underline="hover"
          sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
        >
          <PersonAddAlt fontSize="small" />
          {t('login.registerLink')}
        </Link>

        <Link
          component={RouterLink}
          to="/forgot-password"
          variant="body2"
          underline="hover"
          sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}
        >
          <LockReset fontSize="small" />
          {t('login.forgotLink')}
        </Link>
      </Box>
    </Box>
  );
};