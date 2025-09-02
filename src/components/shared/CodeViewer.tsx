import { Box } from '@mui/material';
import type { SxProps, Theme } from '@mui/material';
import { memo, useMemo } from 'react';

interface CodeViewerProps {
  code: string;
  language?: string;
  maxHeight?: number;
  showLineNumbers?: boolean;
  sx?: SxProps<Theme>;
}

export const CodeViewer = memo<CodeViewerProps>(({ code, maxHeight = 400, sx = {} }) => {
  // Procesar código de manera memoizada
  const trimmedCode = useMemo(() => {
    if (!code || typeof code !== 'string') return '';
    return code.trim();
  }, [code]);

  // Estilos del contenedor memoizados
  const containerSx = useMemo(
    () => ({
      border: '1px solid rgba(0, 0, 0, 0.23)',
      borderRadius: 1,
      overflow: 'hidden',
      backgroundColor: '#1e1e1e',
      maxHeight,
      fontFamily: 'monospace',
      '& pre': {
        margin: '0 !important',
        padding: '16px !important',
        maxHeight: maxHeight - 2,
        overflow: 'auto',
        color: '#d4d4d4',
        fontSize: '14px',
        lineHeight: 1.4,
      },
      ...sx,
    }),
    [maxHeight, sx],
  );

  if (!trimmedCode) {
    return (
      <Box sx={containerSx}>
        <Box p={2} color="text.secondary">
          No code to display
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={containerSx}>
      <pre>{trimmedCode}</pre>
    </Box>
  );
});

CodeViewer.displayName = 'CodeViewer';
