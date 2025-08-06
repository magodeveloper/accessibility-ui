import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  Box,
  Button,
  TextField,
  InputAdornment,
} from '@mui/material';
import { toast } from 'sonner';
import { Email } from '@mui/icons-material';
import { useUsers } from '@/hooks/useUsers';
import { useTranslation } from 'react-i18next';

const forgotSchema = z.object({
  email: z.string().email({ message: 'forgot.errors.email' }),
});

type ForgotFormData = z.infer<typeof forgotSchema>;

export const ForgotPasswordForm = () => {
  const { t } = useTranslation();
  const { recoverPassword } = useUsers();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotFormData>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: ForgotFormData) => {
    try {
      await recoverPassword({ email: data.email });
      toast.success(t('forgot.success'));
    } catch (error) {
      console.error('Recover password error:', error);
      toast.error(t('forgot.error'));
    }
  };

  return (
    <Box
      component="form"
      role="form"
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
        size="large"
        fullWidth
        disabled={isSubmitting}
        aria-busy={isSubmitting}
      >
        {isSubmitting ? t('forgot.loading') : t('forgot.submit')}
      </Button>
    </Box>
  );
};