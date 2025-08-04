import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  TextField,
  InputAdornment,
} from '@mui/material';
import { useTranslation } from 'react-i18next';
import { useUsers } from '@/hooks/useUsers';
import { toast } from 'sonner';
import { LockReset } from '@mui/icons-material';
import { useParams } from 'react-router-dom';

const resetSchema = z.object({
  new_password: z.string().min(6, { message: 'reset.errors.new_password' }),
});

type ResetFormData = z.infer<typeof resetSchema>;

export const ResetPasswordForm = () => {
  const { t } = useTranslation();
  const { resetPassword } = useUsers();
  const { token } = useParams<{ token: string }>();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetFormData>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (data: ResetFormData) => {
    try {
      await resetPassword({ token: token || '', new_password: data.new_password });
      toast.success(t('reset.success'));
    } catch (error) {
      console.error('Reset password error:', error);
      toast.error(t('reset.error'));
    }
  };

  return (
    <Box
      component="form"
      role="form"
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

      <Button
        type="submit"
        variant="contained"
        size="large"
        fullWidth
        disabled={isSubmitting}
        aria-busy={isSubmitting}
      >
        {isSubmitting ? t('reset.loading') : t('reset.submit')}
      </Button>
    </Box>
  );
};