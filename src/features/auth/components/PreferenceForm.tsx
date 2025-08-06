import {
  Box,
  Button,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
  Switch,
  Slider,
} from '@mui/material';
import { z } from 'zod';
import { toast } from 'sonner';
import { useEffect } from 'react';
import { useUsers } from '@/hooks/useUsers';
import { useTranslation } from 'react-i18next';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { usePreferences } from '@/hooks/usePreferences';
import { Email, Lock, Person } from '@mui/icons-material';

const preferenceSchema = z
  .object({
    name: z.string().min(1),
    lastname: z.string().min(1),
    email: z.string().email(),
    password: z.string().optional(),
    confirm_password: z.string().optional(),

    language: z.enum(['ES', 'EN']),
    visual_theme: z.enum(['CLARO', 'OSCURO']),
    wcag_version: z.enum(['2.0', '2.1', '2.2']),
    wcag_level: z.enum(['A', 'AA', 'AAA']),
    report_format: z.enum(['PDF', 'HTML', 'JSON', 'EXCEL']),
    ai_response_level: z.enum(['BASICO', 'INTERMEDIO', 'DETALLADO']),
    notifications_enabled: z.boolean(),
    font_size: z.number().min(10).max(30),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'preferences.errors.confirm_password_mismatch',
    path: ['confirm_password'],
  });

type PreferenceFormData = z.infer<typeof preferenceSchema>;

export const PreferenceForm = () => {
  const { t } = useTranslation();
  const { currentUser } = useUsers();
  const {
    preferences,
    updatePreferences,
    resetPreferences,
  } = usePreferences();

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<PreferenceFormData>({
    resolver: zodResolver(preferenceSchema),
    defaultValues: {
      name: currentUser?.name ?? '',
      lastname: currentUser?.lastname ?? '',
      email: currentUser?.email ?? '',
      password: '',
      confirm_password: '',
      ...preferences,
    },
  });

  useEffect(() => {
    reset({
      name: currentUser?.name ?? '',
      lastname: currentUser?.lastname ?? '',
      email: currentUser?.email ?? '',
      password: '',
      confirm_password: '',
      ...preferences,
    });
  }, [preferences, currentUser, reset]);

  const onSubmit = async (data: PreferenceFormData) => {
    try {
      await updatePreferences({
        preferences: {
          language: data.language,
          visual_theme: data.visual_theme,
          wcag_version: data.wcag_version,
          wcag_level: data.wcag_level,
          report_format: data.report_format,
          ai_response_level: data.ai_response_level,
          notifications_enabled: data.notifications_enabled,
          font_size: data.font_size,
        },
        user: {
          name: data.name,
          lastname: data.lastname,
          email: data.email,
          ...(data.password ? { password: data.password } : {}),
        },
      });

      toast.success(t('preferences.success'));
    } catch (error) {
      console.error(error);
      toast.error(t('preferences.error'));
    }
  };

  const handleRestore = () => {
    resetPreferences();
    toast.info(t('preferences.restored'));
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} display="flex" flexDirection="column" gap={3}>
      <TextField
        label={t('preferences.name')}
        fullWidth
        {...register('name')}
        error={!!errors.name}
        helperText={errors.name && t('preferences.errors.name')}
        slotProps={{
          input: {
            'aria-label': t('preferences.name'),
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
        label={t('preferences.lastname')}
        fullWidth
        {...register('lastname')}
        error={!!errors.lastname}
        helperText={errors.lastname && t('preferences.errors.lastname')}
        slotProps={{
          input: {
            'aria-label': t('preferences.lastname'),
            'aria-invalid': !!errors.lastname,
          },
        }}
      />

      <TextField
        label={t('preferences.email')}
        fullWidth
        type="email"
        {...register('email')}
        error={!!errors.email}
        helperText={errors.email && t('preferences.errors.email')}
        slotProps={{
          input: {
            'aria-label': t('preferences.email'),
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
        label={t('preferences.password')}
        fullWidth
        type="password"
        {...register('password')}
        error={!!errors.password}
        helperText={errors.password && t('preferences.errors.password')}
        slotProps={{
          input: {
            'aria-label': t('preferences.password'),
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
        label={t('preferences.confirm_password')}
        fullWidth
        type="password"
        {...register('confirm_password')}
        error={!!errors.confirm_password}
        helperText={
          errors.confirm_password &&
          t(errors.confirm_password.message ?? 'preferences.errors.confirm_password')
        }
        slotProps={{
          input: {
            'aria-label': t('preferences.confirm_password'),
            'aria-invalid': !!errors.confirm_password,
            startAdornment: (
              <InputAdornment position="start">
                <Lock />
              </InputAdornment>
            ),
          },
        }}
      />

      <Controller
        control={control}
        name="language"
        render={({ field }) => (
          <FormControl fullWidth>
            <FormLabel>{t('preferences.language')}</FormLabel>
            <Select {...field}>
              {preferenceSchema.shape.language.options.map((lang) => (
                <MenuItem key={lang} value={lang}>
                  {t(`preferences.languages.${lang}`)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      />

      <Controller
        control={control}
        name="visual_theme"
        render={({ field }) => (
          <FormControl fullWidth>
            <FormLabel>{t('preferences.visual_theme')}</FormLabel>
            <Select {...field}>
              {preferenceSchema.shape.visual_theme.options.map((theme) => (
                <MenuItem key={theme} value={theme}>
                  {t(`preferences.themes.${theme}`)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      />

      <Controller
        control={control}
        name="wcag_version"
        render={({ field }) => (
          <FormControl>
            <FormLabel>{t('preferences.wcag_version')}</FormLabel>
            <RadioGroup row {...field}>
              {preferenceSchema.shape.wcag_version.options.map((version) => (
                <FormControlLabel key={version} value={version} control={<Radio />} label={version} />
              ))}
            </RadioGroup>
          </FormControl>
        )}
      />

      <Controller
        control={control}
        name="wcag_level"
        render={({ field }) => (
          <FormControl>
            <FormLabel>{t('preferences.wcag_level')}</FormLabel>
            <RadioGroup row {...field}>
              {preferenceSchema.shape.wcag_level.options.map((level) => (
                <FormControlLabel key={level} value={level} control={<Radio />} label={level} />
              ))}
            </RadioGroup>
          </FormControl>
        )}
      />

      <Controller
        control={control}
        name="report_format"
        render={({ field }) => (
          <FormControl fullWidth>
            <FormLabel>{t('preferences.report_format')}</FormLabel>
            <Select {...field}>
              {preferenceSchema.shape.report_format.options.map((format) => (
                <MenuItem key={format} value={format}>
                  {format}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      />

      <Controller
        control={control}
        name="ai_response_level"
        render={({ field }) => (
          <FormControl fullWidth>
            <FormLabel>{t('preferences.ai_response_level')}</FormLabel>
            <Select {...field}>
              {preferenceSchema.shape.ai_response_level.options.map((level) => (
                <MenuItem key={level} value={level}>
                  {t(`preferences.ai_levels.${level}`)}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      />

      <Controller
        control={control}
        name="notifications_enabled"
        render={({ field }) => (
          <FormControlLabel
            control={<Switch checked={field.value} onChange={field.onChange} />}
            label={t('preferences.notifications_enabled')}
          />
        )}
      />

      <Controller
        control={control}
        name="font_size"
        render={({ field }) => (
          <Box>
            <FormLabel>{t('preferences.font_size')}</FormLabel>
            <Slider {...field} valueLabelDisplay="auto" step={1} marks min={10} max={30} sx={{ mt: 1 }} />
          </Box>
        )}
      />

      <Box display="flex" gap={2} justifyContent="flex-end">
        <Button type="button" variant="outlined" color="secondary" onClick={handleRestore}>
          {t('preferences.restore')}
        </Button>
        <Button type="submit" variant="contained" color="primary" disabled={isSubmitting}>
          {isSubmitting ? t('preferences.saving') : t('preferences.save')}
        </Button>
      </Box>
    </Box>
  );
};