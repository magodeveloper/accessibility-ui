import {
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
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import { z } from 'zod';
import { toast } from 'sonner';
import { Link } from '@mui/icons-material';
import { useUsers } from '@/hooks/useUsers';
import { useTranslation } from 'react-i18next';
import CodeIcon from '@mui/icons-material/Code';
import { useAnalysis } from '@/hooks/useAnalysis';
import { zodResolver } from '@hookform/resolvers/zod';
import { usePreferences } from '@/hooks/usePreferences';
import { CodeViewer } from '@/components/shared/CodeViewer';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { useForm, Controller, useWatch } from 'react-hook-form';

const schema = z
  .object({
    content_type: z.enum(['URL', 'HTML']),
    source_url: z.string().url().optional(),
    content_input: z.string().optional(),
    tool_used: z.enum(['axe-core', 'equal-access', 'both']),
    wcag_version: z.enum(['2.0', '2.1', '2.2']),
    wcag_level: z.enum(['A', 'AA', 'AAA']),
  })
  .superRefine((data, ctx) => {
    if (data.content_type === 'URL') {
      if (!data.source_url) {
        ctx.addIssue({ path: ['source_url'], code: 'custom', message: 'analysis.errors.required_url' });
      }
    }
    if (data.content_type === 'HTML') {
      if (!data.content_input || !data.content_input.includes('<') || !data.content_input.includes('>')) {
        ctx.addIssue({ path: ['content_input'], code: 'custom', message: 'analysis.errors.invalid_html' });
      }
    }
  });

export type AnalysisFormData = z.infer<typeof schema>;

export const AnalysisForm = () => {
  const { t } = useTranslation();
  const { currentUser } = useUsers();
  const { preferences } = usePreferences();
  const { createAnalysis } = useAnalysis();

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AnalysisFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      content_type: 'URL',
      tool_used: 'axe-core',
      wcag_version: currentUser ? preferences.wcag_version : '2.1',
      wcag_level: currentUser ? preferences.wcag_level : 'AA',
    },
  });

  const contentType = useWatch({ control, name: 'content_type' });
  const contentInput = useWatch({ control, name: 'content_input' });

  const onSubmit = async (data: AnalysisFormData) => {
    try {
      if (currentUser) {
        await createAnalysis({
          user_id: currentUser.id,
          content_type: data.content_type,
          content_input: data.content_input ?? '',
          source_url: data.source_url ?? null,
          tool_used: data.tool_used,
          wcag_version: data.wcag_version,
          wcag_level: data.wcag_level,
        });
      } else {
        toast.info(t('analysis.temporary_result'));
        // Ejecutar análisis temporal aquí si es necesario
      }
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} display="flex" flexDirection="column" gap={3}>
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
              helperText={errors.source_url && t(errors.source_url.message || '')}
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <Link fontSize="small" />
                    </InputAdornment>
                  ),
                }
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
                helperText={errors.content_input && t(errors.content_input.message || '')}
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
              <Box display="flex" alignItems="center" justifyContent="space-between" width="100%">
                <Box display="flex" alignItems="center" gap={1}>
                  <CodeIcon fontSize="small" />
                  <Typography variant="subtitle2">{t('analysis.form.preview')}</Typography>
                </Box>
              </Box>
            </AccordionSummary>

            <AccordionDetails sx={{ bgcolor: 'background.paper' }}>
                <CodeViewer
                  code={contentInput.trim()}
                  language="html"
                  title="analysis.form.preview"
                  showLineNumbers
                />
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
              <MenuItem value="axe-core">axe-core</MenuItem>
              <MenuItem value="equal-access">equal-access</MenuItem>
              <MenuItem value="both">{t('analysis.form.both')}</MenuItem>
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