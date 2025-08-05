import { z } from 'zod';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Box, Button, TextField, InputAdornment } from '@mui/material';
import { Person, Email, Lock } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { useUsers } from '@/hooks/useUsers';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';

const registerSchema = z
  .object({
    nickname: z.string().min(3, { message: 'register.errors.nickname' }),
    name: z.string().min(1, { message: 'register.errors.name' }),
    lastname: z.string().min(1, { message: 'register.errors.lastname' }),
    email: z.string().email({ message: 'register.errors.email' }),
    password: z.string().min(6, { message: 'register.errors.password' }),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'register.errors.confirm_password_mismatch',
    path: ['confirm_password'],
  });

type RegisterFormData = z.infer<typeof registerSchema>;

export const RegisterForm = () => {
  const { t } = useTranslation();
  const { register: registerUser } = useUsers();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const { confirm_password, ...payload } = data;
      await registerUser({ ...payload, id: Date.now() });
      toast.success(t('register.success'));
      navigate('/login');
    } catch (error) {
      console.error('Registration error:', error);
      toast.error(t('register.error'));
    }
  };

  return (
    <Box
      component="form"
      role="form"
      aria-label={t('register.title')}
      aria-live="polite"
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      display="flex"
      flexDirection="column"
      gap={2}
    >
      <TextField
        label={t('register.nickname')}
        fullWidth
        variant="outlined"
        {...register('nickname')}
        error={!!errors.nickname}
        helperText={errors.nickname ? t(errors.nickname.message as string) : ''}
        slotProps={{
          input: {
            'aria-label': t('register.nickname'),
            'aria-invalid': !!errors.nickname,
            startAdornment: (
              <InputAdornment position="start">
                <Person />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        label={t('register.name')}
        fullWidth
        variant="outlined"
        {...register('name')}
        error={!!errors.name}
        helperText={errors.name ? t(errors.name.message as string) : ''}
        slotProps={{
          input: {
            'aria-label': t('register.name'),
            'aria-invalid': !!errors.name,
            startAdornment: (
              <InputAdornment position="start">
                <Person />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        label={t('register.lastname')}
        fullWidth
        variant="outlined"
        {...register('lastname')}
        error={!!errors.lastname}
        helperText={errors.lastname ? t(errors.lastname.message as string) : ''}
        slotProps={{
          input: {
            'aria-label': t('register.lastname'),
            'aria-invalid': !!errors.lastname,
            startAdornment: (
              <InputAdornment position="start">
                <Person />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        label={t('register.email')}
        fullWidth
        variant="outlined"
        type="email"
        {...register('email')}
        error={!!errors.email}
        helperText={errors.email ? t(errors.email.message as string) : ''}
        slotProps={{
          input: {
            'aria-label': t('register.email'),
            'aria-invalid': !!errors.email,
            startAdornment: (
              <InputAdornment position="start">
                <Email />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        label={t('register.password')}
        fullWidth
        variant="outlined"
        type="password"
        {...register('password')}
        error={!!errors.password}
        helperText={errors.password ? t(errors.password.message as string) : ''}
        slotProps={{
          input: {
            'aria-label': t('register.password'),
            'aria-invalid': !!errors.password,
            startAdornment: (
              <InputAdornment position="start">
                <Lock />
              </InputAdornment>
            ),
          },
        }}
      />

      <TextField
        label={t('register.confirm_password')}
        fullWidth
        variant="outlined"
        type="password"
        {...register('confirm_password')}
        error={!!errors.confirm_password}
        helperText={
          errors.confirm_password &&
          t(errors.confirm_password.message ?? 'register.errors.confirm_password')
        }
        slotProps={{
          input: {
            'aria-label': t('register.confirm_password'),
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
        color="primary"
        size="large"
        fullWidth
        aria-busy={isSubmitting}
        disabled={isSubmitting}
      >
        {isSubmitting ? t('register.loading') : t('register.submit')}
      </Button>
    </Box>
  );
};