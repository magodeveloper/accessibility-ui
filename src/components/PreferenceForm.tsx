// Tree-shaking optimized imports
import { zodResolver } from '@hookform/resolvers/zod';
// Icon tree-shaking optimized imports
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import PersonIcon from '@mui/icons-material/Person';
import RestoreIcon from '@mui/icons-material/Restore';
import SaveIcon from '@mui/icons-material/Save';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Select from '@mui/material/Select';
import Slider from '@mui/material/Slider';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';

import { useNotify } from '@/hooks/useNotify';
import { usePreferences } from '@/hooks/usePreferences';
import { useUsers } from '@/hooks/useUsers';
import { usePreferencesStore } from '@/store/preferencesStore';

const preferenceSchema = z
  .object({
    name: z.string().min(1),
    lastname: z.string().min(1),
    email: z.string().email(),
    password: z.string().optional(),
    confirm_password: z.string().optional(),

    language: z.enum(['es', 'en']),
    visualTheme: z.enum(['light', 'dark']),
    wcagVersion: z.enum(['2.0', '2.1', '2.2']),
    wcagLevel: z.enum(['A', 'AA', 'AAA']),
    reportFormat: z.enum(['pdf', 'html', 'json', 'excel']),
    aiResponseLevel: z.enum(['basic', 'intermediate', 'detailed']),
    notificationsEnabled: z.boolean(),
    fontSize: z.number().min(10).max(30),
  })
  .refine(data => data.password === data.confirm_password, {
    message: 'preferences.errors.confirm_password_mismatch',
    path: ['confirm_password'],
  });

type PreferenceFormData = z.infer<typeof preferenceSchema>;

export const PreferenceForm = () => {
  const { t } = useTranslation();
  const { currentUser, updateUserWithPreferences } = useUsers();
  const { preferences, resetPreferences } = usePreferences();
  const { updateMultiplePreferences } = usePreferencesStore(); // Agregamos el store local
  const notify = useNotify();
  const [isLoading, setIsLoading] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);

  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PreferenceFormData>({
    resolver: zodResolver(preferenceSchema),
    defaultValues: {
      name: currentUser?.name ?? '',
      lastname: currentUser?.lastname ?? '',
      email: currentUser?.email ?? '',
      password: '',
      confirm_password: '',
      language: (preferences?.language as 'es' | 'en') ?? 'es',
      visualTheme: (preferences?.visualTheme as 'light' | 'dark') ?? 'light',
      wcagVersion: (preferences?.wcagVersion as '2.0' | '2.1' | '2.2') ?? '2.2',
      wcagLevel: (preferences?.wcagLevel as 'A' | 'AA' | 'AAA') ?? 'AA',
      reportFormat: (preferences?.reportFormat as 'pdf' | 'html' | 'json' | 'excel') ?? 'pdf',
      aiResponseLevel:
        (preferences?.aiResponseLevel as 'basic' | 'intermediate' | 'detailed') ?? 'detailed',
      notificationsEnabled: preferences?.notificationsEnabled ?? true,
      fontSize: preferences?.fontSize ?? 12,
    },
  });

  useEffect(() => {
    reset({
      name: currentUser?.name ?? '',
      lastname: currentUser?.lastname ?? '',
      email: currentUser?.email ?? '',
      password: '',
      confirm_password: '',
      language: (preferences?.language as 'es' | 'en') ?? 'es',
      visualTheme: (preferences?.visualTheme as 'light' | 'dark') ?? 'light',
      wcagVersion: (preferences?.wcagVersion as '2.0' | '2.1' | '2.2') ?? '2.2',
      wcagLevel: (preferences?.wcagLevel as 'A' | 'AA' | 'AAA') ?? 'AA',
      reportFormat: (preferences?.reportFormat as 'pdf' | 'html' | 'json' | 'excel') ?? 'pdf',
      aiResponseLevel:
        (preferences?.aiResponseLevel as 'basic' | 'intermediate' | 'detailed') ?? 'detailed',
      notificationsEnabled: preferences?.notificationsEnabled ?? true,
      fontSize: preferences?.fontSize ?? 12,
    });
  }, [preferences, currentUser, reset]);

  const onSubmit = async (data: PreferenceFormData) => {
    setIsLoading(true);

    try {
      // 1. Actualizar inmediatamente el store local para cambios visuales instantáneos
      updateMultiplePreferences({
        language: data.language,
        visualTheme: data.visualTheme,
        wcagVersion: data.wcagVersion,
        wcagLevel: data.wcagLevel,
        reportFormat: data.reportFormat,
        aiResponseLevel: data.aiResponseLevel,
        notificationsEnabled: data.notificationsEnabled,
        fontSize: data.fontSize,
      });

      // 2. Actualizar el backend para persistir los cambios
      await updateUserWithPreferences({
        email: currentUser?.email || '',
        data: {
          // User fields
          name: data.name,
          lastname: data.lastname,
          email: data.email,
          ...(data.password ? { password: data.password } : {}),
          // Preference fields
          language: data.language,
          visualTheme: data.visualTheme,
          wcagVersion: data.wcagVersion,
          wcagLevel: data.wcagLevel,
          reportFormat: data.reportFormat,
          aiResponseLevel: data.aiResponseLevel,
          notificationsEnabled: data.notificationsEnabled,
          fontSize: data.fontSize,
        },
      });

      notify.showSuccess(t('preferences.success'), t('preferences.successMessage'));
    } catch (error) {
      console.error('Preferences update error:', error);
      notify.showError(
        t('preferences.error'),
        error instanceof Error ? error.message : t('preferences.serverError'),
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestore = async () => {
    setIsRestoring(true);

    try {
      await resetPreferences();
      notify.showInfo(t('preferences.restored'), t('preferences.restoredMessage'));
    } catch (error) {
      console.error('Preferences restore error:', error);
      notify.showError(
        t('preferences.restoreError'),
        error instanceof Error ? error.message : t('preferences.serverError'),
      );
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      aria-label={t('preferences.title')}
      aria-live="polite"
      display="flex"
      flexDirection="column"
      gap={3}
      noValidate
    >
      <TextField
        label={t('preferences.name')}
        fullWidth
        disabled={isLoading}
        {...register('name')}
        error={!!errors.name}
        helperText={errors.name && t('preferences.errors.name')}
        slotProps={{
          input: {
            'aria-label': t('preferences.name'),
            'aria-invalid': !!errors.name,
            startAdornment: (
              <InputAdornment position="start">
                <PersonIcon />
              </InputAdornment>
            ),
          },
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: theme => `0 4px 12px ${theme.palette.primary.main}15`,
            },
            '&.Mui-focused': {
              boxShadow: theme => `0 4px 20px ${theme.palette.primary.main}25`,
            },
          },
        }}
      />

      <TextField
        label={t('preferences.lastname')}
        fullWidth
        disabled={isLoading}
        {...register('lastname')}
        error={!!errors.lastname}
        helperText={errors.lastname && t('preferences.errors.lastname')}
        slotProps={{
          input: {
            'aria-label': t('preferences.lastname'),
            'aria-invalid': !!errors.lastname,
            startAdornment: (
              <InputAdornment position="start">
                <PersonIcon />
              </InputAdornment>
            ),
          },
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: theme => `0 4px 12px ${theme.palette.primary.main}15`,
            },
            '&.Mui-focused': {
              boxShadow: theme => `0 4px 20px ${theme.palette.primary.main}25`,
            },
          },
        }}
      />

      <TextField
        label={t('preferences.email')}
        fullWidth
        type="email"
        disabled={isLoading}
        {...register('email')}
        error={!!errors.email}
        helperText={errors.email && t('preferences.errors.email')}
        slotProps={{
          input: {
            'aria-label': t('preferences.email'),
            'aria-invalid': !!errors.email,
            startAdornment: (
              <InputAdornment position="start">
                <EmailIcon />
              </InputAdornment>
            ),
          },
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: theme => `0 4px 12px ${theme.palette.primary.main}15`,
            },
            '&.Mui-focused': {
              boxShadow: theme => `0 4px 20px ${theme.palette.primary.main}25`,
            },
          },
        }}
      />

      <TextField
        label={t('preferences.password')}
        fullWidth
        type="password"
        disabled={isLoading}
        {...register('password')}
        error={!!errors.password}
        helperText={errors.password && t('preferences.errors.password')}
        slotProps={{
          input: {
            'aria-label': t('preferences.password'),
            'aria-invalid': !!errors.password,
            startAdornment: (
              <InputAdornment position="start">
                <LockIcon />
              </InputAdornment>
            ),
          },
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: theme => `0 4px 12px ${theme.palette.primary.main}15`,
            },
            '&.Mui-focused': {
              boxShadow: theme => `0 4px 20px ${theme.palette.primary.main}25`,
            },
          },
        }}
      />

      <TextField
        label={t('preferences.confirm_password')}
        fullWidth
        type="password"
        disabled={isLoading}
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
                <LockIcon />
              </InputAdornment>
            ),
          },
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            transition: 'all 0.3s ease',
            '&:hover': {
              boxShadow: theme => `0 4px 12px ${theme.palette.primary.main}15`,
            },
            '&.Mui-focused': {
              boxShadow: theme => `0 4px 20px ${theme.palette.primary.main}25`,
            },
          },
        }}
      />

      <Controller
        control={control}
        name="language"
        render={({ field }) => (
          <FormControl fullWidth disabled={isLoading}>
            <FormLabel>{t('preferences.language')}</FormLabel>
            <Select {...field}>
              {preferenceSchema.shape.language.options.map(lang => (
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
        name="visualTheme"
        render={({ field }) => (
          <FormControl fullWidth disabled={isLoading}>
            <FormLabel>{t('preferences.visual_theme')}</FormLabel>
            <Select {...field}>
              {preferenceSchema.shape.visualTheme.options.map(theme => (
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
        name="wcagVersion"
        render={({ field }) => (
          <FormControl disabled={isLoading}>
            <FormLabel>{t('preferences.wcag_version')}</FormLabel>
            <RadioGroup row {...field}>
              {preferenceSchema.shape.wcagVersion.options.map(version => (
                <FormControlLabel
                  key={version}
                  value={version}
                  control={<Radio />}
                  label={version}
                />
              ))}
            </RadioGroup>
          </FormControl>
        )}
      />

      <Controller
        control={control}
        name="wcagLevel"
        render={({ field }) => (
          <FormControl disabled={isLoading}>
            <FormLabel>{t('preferences.wcag_level')}</FormLabel>
            <RadioGroup row {...field}>
              {preferenceSchema.shape.wcagLevel.options.map(level => (
                <FormControlLabel key={level} value={level} control={<Radio />} label={level} />
              ))}
            </RadioGroup>
          </FormControl>
        )}
      />

      <Controller
        control={control}
        name="reportFormat"
        render={({ field }) => (
          <FormControl fullWidth disabled={isLoading}>
            <FormLabel>{t('preferences.report_format')}</FormLabel>
            <Select {...field}>
              {preferenceSchema.shape.reportFormat.options.map(format => (
                <MenuItem key={format} value={format}>
                  {format.toUpperCase()}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        )}
      />

      <Controller
        control={control}
        name="aiResponseLevel"
        render={({ field }) => (
          <FormControl fullWidth disabled={isLoading}>
            <FormLabel>{t('preferences.ai_response_level')}</FormLabel>
            <Select {...field}>
              {preferenceSchema.shape.aiResponseLevel.options.map(level => (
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
        name="notificationsEnabled"
        render={({ field }) => (
          <FormControlLabel
            control={
              <Switch checked={field.value} onChange={field.onChange} disabled={isLoading} />
            }
            label={t('preferences.notifications_enabled')}
          />
        )}
      />

      <Controller
        control={control}
        name="fontSize"
        render={({ field }) => (
          <Box>
            <FormLabel>{t('preferences.font_size')}</FormLabel>
            <Slider
              {...field}
              disabled={isLoading}
              valueLabelDisplay="auto"
              step={1}
              marks
              min={10}
              max={30}
              sx={{ mt: 1 }}
            />
          </Box>
        )}
      />

      <Box display="flex" gap={2} justifyContent="flex-end" sx={{ mt: 2 }}>
        <Button
          type="button"
          variant="outlined"
          disabled={isLoading || isRestoring}
          onClick={handleRestore}
          className="min-w-[120px]"
          startIcon={isRestoring ? <CircularProgress size={20} /> : <RestoreIcon />}
          sx={{
            fontWeight: 600,
            borderWidth: 2,
            transition: 'all 0.3s ease',
            '&:hover': {
              borderWidth: 2,
              transform: 'translateY(-2px)',
              boxShadow: theme => `0 4px 12px ${theme.palette.action.hover}`,
            },
            '&:active': {
              transform: 'translateY(0)',
            },
          }}
        >
          {isRestoring ? t('preferences.restoring') : t('preferences.restore')}
        </Button>

        <Button
          type="submit"
          variant="contained"
          disabled={isLoading || isRestoring}
          className="min-w-[120px]"
          startIcon={isLoading ? <CircularProgress size={20} /> : <SaveIcon />}
          sx={{
            fontWeight: 600,
            background: theme =>
              `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'translateY(-2px)',
              boxShadow: theme => `0 6px 20px ${theme.palette.primary.main}40`,
            },
            '&:active': {
              transform: 'translateY(0)',
              boxShadow: theme => `0 3px 10px ${theme.palette.primary.main}30`,
            },
            '&.Mui-disabled': {
              background: theme => theme.palette.action.disabledBackground,
            },
          }}
        >
          {isLoading ? t('preferences.saving') : t('preferences.save')}
        </Button>
      </Box>
    </Box>
  );
};
