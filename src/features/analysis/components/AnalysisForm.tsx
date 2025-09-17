import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from '@mui/icons-material';
import CodeIcon from '@mui/icons-material/Code';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Button,
  FormControl,
  FormControlLabel,
  FormLabel,
  InputAdornment,
  MenuItem,
  Radio,
  RadioGroup,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { useForm, Controller, useWatch } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';

import { CodeViewer } from '@/components/shared/CodeViewer';
import { usePreferences } from '@/hooks/usePreferences';
import { useUsers } from '@/hooks/useUsers';

const schema = z
  .object({
    content_type: z.enum(['URL', 'HTML']),
    source_url: z.string().url().optional(),
    content_input: z.string().optional(),
    tool_used: z.enum(['axe_core', 'equal_access', 'both']), // Valores correctos del backend
    wcag_version: z.enum(['2.0', '2.1', '2.2']),
    wcag_level: z.enum(['A', 'AA', 'AAA']),
  })
  .superRefine((data, ctx) => {
    if (data.content_type === 'URL' && !data.source_url) {
      ctx.addIssue({
        path: ['source_url'],
        code: 'custom',
        message: 'analysis.errors.required_url',
      });
    }
    if (data.content_type === 'HTML') {
      if (
        !data.content_input ||
        !data.content_input.includes('<') ||
        !data.content_input.includes('>')
      ) {
        ctx.addIssue({
          path: ['content_input'],
          code: 'custom',
          message: 'analysis.errors.invalid_html',
        });
      }
    }
  });

export type AnalysisFormData = z.infer<typeof schema>;

export const AnalysisForm = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { currentUser } = useUsers();
  const { preferences } = usePreferences();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AnalysisFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      content_type: 'URL',
      tool_used: 'both', // Valor por defecto válido
      wcag_version: currentUser ? (preferences?.wcagVersion as '2.0' | '2.1' | '2.2') : '2.1',
      wcag_level: currentUser ? (preferences?.wcagLevel as 'A' | 'AA' | 'AAA') : 'AA',
    },
  });

  const contentType = useWatch({ control, name: 'content_type' });
  const contentInput = useWatch({ control, name: 'content_input' });

  const onSubmit = async (data: AnalysisFormData) => {
    try {
      // Simular llamada a API con datos hardcodeados
      await new Promise(resolve => setTimeout(resolve, 3000));

      console.log('Análisis iniciado:', data);

      // Redirigir a la página de resultados con ID simulado
      const analysisId = Date.now().toString();
      navigate(`/analysis/results/${analysisId}`);
    } catch {
      console.error('Error al iniciar el análisis');
    }
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit(onSubmit)}
      display="flex"
      flexDirection="column"
      gap={3}
    >
      <FormControl>
        <FormLabel>{t('analysis.form.content_type')}</FormLabel>
        <Controller
          name="content_type"
          control={control}
          render={({ field }) => (
            <RadioGroup row {...field}>
              <FormControlLabel value="URL" control={<Radio />} label={t('analysis.form.url')} />
              <FormControlLabel value="HTML" control={<Radio />} label={t('analysis.form.html')} />
            </RadioGroup>
          )}
        />
      </FormControl>

      {contentType === 'URL' && (
        <Controller
          name="source_url"
          control={control}
          render={({ field }) => (
            <TextField
              {...field}
              label={t('analysis.form.source_url')}
              fullWidth
              error={!!errors.source_url}
              helperText={errors.source_url && t(errors.source_url.message ?? '')}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Link fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
          )}
        />
      )}

      {contentType === 'HTML' && (
        <>
          <Controller
            name="content_input"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label={t('analysis.form.content_input')}
                fullWidth
                multiline
                minRows={6}
                error={!!errors.content_input}
                helperText={errors.content_input && t(errors.content_input.message ?? '')}
              />
            )}
          />
          {contentInput?.trim() && (
            <Accordion
              defaultExpanded
              sx={{
                mt: 2,
                bgcolor: 'grey.100',
                borderRadius: 2,
                overflow: 'hidden',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <AccordionSummary
                expandIcon={<ExpandMoreIcon />}
                sx={{
                  bgcolor: 'primary.light',
                  color: 'primary.contrastText',
                  '&:hover': { bgcolor: 'primary.main' },
                }}
              >
                <Box display="flex" alignItems="center" gap={1}>
                  <CodeIcon fontSize="small" />
                  <Typography variant="subtitle2">{t('analysis.form.preview')}</Typography>
                </Box>
              </AccordionSummary>
              <AccordionDetails sx={{ bgcolor: 'background.paper' }}>
                <CodeViewer code={contentInput.trim()} language="html" showLineNumbers />
              </AccordionDetails>
            </Accordion>
          )}
        </>
      )}

      <Controller
        name="tool_used"
        control={control}
        render={({ field }) => (
          <FormControl fullWidth>
            <FormLabel>{t('analysis.form.tool_used')}</FormLabel>
            <Select {...field}>
              <MenuItem value="axe_core">{t('analysis.form.axe_core')}</MenuItem>
              <MenuItem value="equal_access">{t('analysis.form.equal_access')}</MenuItem>
              <MenuItem value="both">{t('analysis.form.both_tools')}</MenuItem>
            </Select>
          </FormControl>
        )}
      />

      {!currentUser && (
        <>
          <Controller
            name="wcag_version"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth>
                <FormLabel>{t('analysis.form.wcag_version')}</FormLabel>
                <Select {...field}>
                  <MenuItem value="2.0">2.0</MenuItem>
                  <MenuItem value="2.1">2.1</MenuItem>
                  <MenuItem value="2.2">2.2</MenuItem>
                </Select>
              </FormControl>
            )}
          />

          <Controller
            name="wcag_level"
            control={control}
            render={({ field }) => (
              <FormControl fullWidth>
                <FormLabel>{t('analysis.form.wcag_level')}</FormLabel>
                <Select {...field}>
                  <MenuItem value="A">A</MenuItem>
                  <MenuItem value="AA">AA</MenuItem>
                  <MenuItem value="AAA">AAA</MenuItem>
                </Select>
              </FormControl>
            )}
          />
        </>
      )}

      <Box display="flex" justifyContent="flex-end">
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          {t('analysis.form.submit')}
        </Button>
      </Box>
    </Box>
  );
};
