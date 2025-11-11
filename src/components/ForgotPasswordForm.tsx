import { zodResolver } from '@hookform/resolvers/zod';
import Email from '@mui/icons-material/Email';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import InputAdornment from '@mui/material/InputAdornment';
import TextField from '@mui/material/TextField';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { useNotify } from '@/hooks/useNotify';
import { ErrorHandler } from '@/utils/errorHandler';

const forgotSchema = z.object({
  email: z.string().email('forgot.errors.email'),
});

type ForgotFormData = z.infer<typeof forgotSchema>;

export const ForgotPasswordForm = () => {
  const { t } = useTranslation();
  const notify = useNotify();
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotFormData) => {
    setIsLoading(true);

    try {
      // NOTA: Implementar forgot password API cuando esté disponible
      console.log('Forgot password request for:', data.email);

      notify.showSuccess(t('forgot.success'), t('forgot.successMessage'));
    } catch (error) {
      console.error('Recover password error:', error);
      const errorMessage = ErrorHandler.extractErrorMessage(error, t('forgot.serverError'));
      notify.showError(t('forgot.error'), errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      component="form"
      aria-label={t('forgot.title')}
      aria-live="polite"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      display="flex"
      flexDirection="column"
      gap={2}
    >
      <TextField
        label={t('forgot.email')}
        type="email"
        fullWidth
        variant="outlined"
        disabled={isLoading}
        {...register('email')}
        error={!!errors.email}
        helperText={errors.email ? t(errors.email.message as string) : ''}
        slotProps={{
          input: {
            'aria-label': t('forgot.email'),
            'aria-invalid': !!errors.email,
            startAdornment: (
              <InputAdornment position="start">
                <Email />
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
        {isLoading ? t('forgot.loading') : t('forgot.submit')}
      </Button>
    </Box>
  );
};
