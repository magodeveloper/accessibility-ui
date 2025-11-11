import { zodResolver } from '@hookform/resolvers/zod';
import Lock from '@mui/icons-material/Lock';
import LockReset from '@mui/icons-material/LockReset';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { useNotify } from '@/hooks/useNotify';
import { useUsers } from '@/hooks/useUsers';
import { ErrorHandler } from '@/utils/errorHandler';

const resetSchema = z
  .object({
    new_password: z.string().min(6, 'reset.errors.new_password'),
    confirm_password: z.string().min(1, 'reset.errors.confirm_password'),
  })
  .refine(data => data.new_password === data.confirm_password, {
    message: 'reset.errors.confirm_password_mismatch',
    path: ['confirm_password'],
  });

type ResetFormData = z.infer<typeof resetSchema>;

export const ResetPasswordForm = () => {
  const { t } = useTranslation();
  const { resetPassword } = useUsers();
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const notify = useNotify();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (data: ResetFormData) => {
    if (!token) {
      notify.showError(t('reset.error'), t('reset.invalidToken'));
      return;
    }

    setIsLoading(true);

    try {
      await resetPassword({
        // FIXME: API expects email and newPassword, but we only have token from URL
        // Need to modify API to accept token or get email from token
        email: '', // TODO: Get email from token or modify API
        newPassword: data.new_password,
      });

      notify.showSuccess(t('reset.success'), t('reset.successMessage'));

      // Redirect to login after successful reset
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error) {
      console.error('Reset password error:', error);
      const errorMessage = ErrorHandler.extractErrorMessage(error, t('reset.serverError'));
      notify.showError(t('reset.error'), errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      component="form"
      aria-label={t('reset.title')}
      aria-live="polite"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      display="flex"
      flexDirection="column"
      gap={2}
    >
      <TextField
        label={t('reset.new_password')}
        type="password"
        fullWidth
        variant="outlined"
        disabled={isLoading}
        {...register('new_password')}
        error={!!errors.new_password}
        helperText={errors.new_password ? t(errors.new_password.message as string) : ''}
        slotProps={{
          input: {
            'aria-label': t('reset.new_password'),
            'aria-invalid': !!errors.new_password,
            startAdornment: (
              <InputAdornment position="start">
                <LockReset />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        label={t('reset.confirm_password')}
        type="password"
        fullWidth
        variant="outlined"
        disabled={isLoading}
        {...register('confirm_password')}
        error={!!errors.confirm_password}
        helperText={errors.confirm_password ? t(errors.confirm_password.message as string) : ''}
        slotProps={{
          input: {
            'aria-label': t('reset.confirm_password'),
            'aria-invalid': !!errors.confirm_password,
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
        disabled={isLoading}
        className="w-full py-3 text-lg font-semibold"
        startIcon={isLoading ? <CircularProgress size={20} /> : undefined}
      >
        {isLoading ? t('reset.loading') : t('reset.submit')}
      </Button>
    </Box>
  );
};
