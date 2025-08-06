import type { FC } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography } from '@mui/material';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface CodeViewerProps {
  code: string;
  language?: string; // Soporta cualquier lenguaje válido de Prism
  title?: string; // Clave de traducción o texto
  showLineNumbers?: boolean;
}

export const CodeViewer: FC<CodeViewerProps> = ({
  code,
  language = 'html',
  title = 'codeViewer.default_title',
  showLineNumbers = true,
}) => {
  const { t } = useTranslation();

  const trimmedCode = code.trim();

  return (
    <Box
      component="section"
      aria-label={t(title)}
      sx={{
        my: 3,
        border: '1px solid',
        borderColor: 'divider',
        borderRadius: 2,
        overflow: 'hidden',
        backgroundColor: '#1e1e1e',
      }}
    >
      <Typography
        variant="subtitle2"
        component="div"
        sx={{
          px: 2,
          py: 1,
          bgcolor: 'grey.900',
          color: 'grey.100',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        {t(title)}
      </Typography>

      {trimmedCode ? (
        <SyntaxHighlighter
          language={language}
          style={vscDarkPlus}
          customStyle={{ margin: 0, padding: '1rem', fontSize: '0.85rem' }}
          wrapLongLines
          showLineNumbers={showLineNumbers}
          aria-label={`${language} code viewer`}
        >
          {trimmedCode}
        </SyntaxHighlighter>
      ) : (
        <Box px={2} py={2} color="text.secondary" fontStyle="italic">
          {t('codeViewer.empty')}
        </Box>
      )}
    </Box>
  );
};