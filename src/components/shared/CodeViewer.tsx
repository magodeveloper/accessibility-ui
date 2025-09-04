import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormControl from '@mui/material/FormControl';
import IconButton from '@mui/material/IconButton';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import type { SelectChangeEvent } from '@mui/material/Select';
import { useTheme } from '@mui/material/styles';
import type { SxProps, Theme } from '@mui/material/styles';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import useMediaQuery from '@mui/material/useMediaQuery';
import { memo, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark, oneLight } from 'react-syntax-highlighter/dist/esm/styles/prism';

import { useNotify } from '@/hooks/useNotify';

// Lenguajes soportados con mejores nombres de display
const SUPPORTED_LANGUAGES = [
  { value: 'html', label: 'HTML', extensions: ['.html', '.htm'] },
  { value: 'css', label: 'CSS', extensions: ['.css'] },
  { value: 'javascript', label: 'JavaScript', extensions: ['.js', '.mjs'] },
  { value: 'typescript', label: 'TypeScript', extensions: ['.ts'] },
  { value: 'jsx', label: 'JSX', extensions: ['.jsx'] },
  { value: 'tsx', label: 'TSX', extensions: ['.tsx'] },
  { value: 'json', label: 'JSON', extensions: ['.json'] },
  { value: 'xml', label: 'XML', extensions: ['.xml'] },
  { value: 'markdown', label: 'Markdown', extensions: ['.md'] },
  { value: 'yaml', label: 'YAML', extensions: ['.yml', '.yaml'] },
  { value: 'bash', label: 'Bash', extensions: ['.sh'] },
  { value: 'python', label: 'Python', extensions: ['.py'] },
  { value: 'sql', label: 'SQL', extensions: ['.sql'] },
  { value: 'php', label: 'PHP', extensions: ['.php'] },
  { value: 'java', label: 'Java', extensions: ['.java'] },
  { value: 'csharp', label: 'C#', extensions: ['.cs'] },
  { value: 'text', label: 'Plain Text', extensions: ['.txt'] },
] as const;

// Temas disponibles
const THEMES = {
  dark: oneDark,
  light: oneLight,
} as const;

type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]['value'];
type CodeViewerTheme = keyof typeof THEMES;

interface CodeViewerProps {
  /**
   * Código a mostrar
   */
  code: string;
  /**
   * Lenguaje para resaltado de sintaxis
   * @default 'text'
   */
  language?: SupportedLanguage;
  /**
   * Altura máxima del contenedor
   * @default 400
   */
  maxHeight?: number;
  /**
   * Mostrar números de línea
   * @default true
   */
  showLineNumbers?: boolean;
  /**
   * Tema del resaltador
   * @default 'dark'
   */
  theme?: CodeViewerTheme;
  /**
   * Título del código (opcional)
   */
  title?: string;
  /**
   * Permitir copia al portapapeles
   * @default true
   */
  enableCopy?: boolean;
  /**
   * Permitir vista completa (fullscreen)
   * @default true
   */
  enableFullscreen?: boolean;
  /**
   * Permitir cambio de lenguaje
   * @default false
   */
  enableLanguageSwitch?: boolean;
  /**
   * Colapsar inicialmente
   * @default false
   */
  initiallyCollapsed?: boolean;
  /**
   * Líneas específicas a resaltar (1-indexed)
   */
  highlightLines?: number[];
  /**
   * Callback al copiar código
   */
  onCopy?: (code: string) => void;
  /**
   * Callback al cambiar lenguaje
   */
  onLanguageChange?: (language: SupportedLanguage) => void;
  /**
   * Props de estilo adicionales
   */
  sx?: SxProps<Theme>;
  /**
   * Elemento personalizado para estado vacío
   */
  emptyStateComponent?: ReactNode;
  /**
   * Clase CSS personalizada
   */
  className?: string;
}

/**
 * CodeViewer optimizado con resaltado de sintaxis
 * Soporta múltiples lenguajes, temas, copia al portapapeles y vista completa
 */
const CodeViewer = memo<CodeViewerProps>(
  ({
    code,
    language = 'text',
    maxHeight = 400,
    showLineNumbers = true,
    theme = 'dark',
    title,
    enableCopy = true,
    enableFullscreen = true,
    enableLanguageSwitch = false,
    initiallyCollapsed = false,
    highlightLines = [],
    onCopy,
    onLanguageChange,
    sx = {},
    emptyStateComponent,
    className,
  }) => {
    const { t } = useTranslation();
    const muiTheme = useTheme();
    const notify = useNotify();
    const isMobile = useMediaQuery(muiTheme.breakpoints.down('sm'));

    // Estados del componente
    const [isCollapsed, setIsCollapsed] = useState(initiallyCollapsed);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [selectedLanguage, setSelectedLanguage] = useState<SupportedLanguage>(language);

    // Sincronizar language prop con estado interno
    useEffect(() => {
      setSelectedLanguage(language);
    }, [language]);

    // Código procesado memoizado
    const processedCode = useMemo(() => {
      if (!code || typeof code !== 'string') return '';
      return code.trim();
    }, [code]);

    // Detección automática de lenguaje basada en contenido
    const detectedLanguage = useMemo(() => {
      if (!processedCode) return 'text';

      // Detección simple basada en patrones comunes
      if (processedCode.includes('<!DOCTYPE') || processedCode.includes('<html')) return 'html';
      if (processedCode.includes('function') && processedCode.includes('{')) {
        if (processedCode.includes('const') || processedCode.includes('let')) return 'javascript';
        if (processedCode.includes(':') && processedCode.includes('interface')) return 'typescript';
      }
      if (processedCode.startsWith('{') && processedCode.endsWith('}')) return 'json';
      if (processedCode.includes('SELECT') || processedCode.includes('FROM')) return 'sql';
      if (processedCode.includes('#') && processedCode.includes('echo')) return 'bash';

      return selectedLanguage;
    }, [processedCode, selectedLanguage]);

    // Tema del syntax highlighter basado en tema MUI
    const syntaxTheme = useMemo(() => {
      return theme === 'dark' ? THEMES.dark : THEMES.light;
    }, [theme]);

    // Callback para copiar al portapapeles
    const handleCopy = useCallback(async () => {
      if (!processedCode) return;

      try {
        await navigator.clipboard.writeText(processedCode);
        notify.showSuccess(t('codeViewer.copy.success'), t('codeViewer.copy.successMessage'));
        onCopy?.(processedCode);
      } catch (error) {
        console.error('Copy failed:', error);
        notify.showError(t('codeViewer.copy.error'), t('codeViewer.copy.errorMessage'));
      }
    }, [processedCode, notify, t, onCopy]);

    // Callback para toggle collapse
    const handleToggleCollapse = useCallback(() => {
      setIsCollapsed(prev => !prev);
    }, []);

    // Callback para toggle fullscreen
    const handleToggleFullscreen = useCallback(() => {
      setIsFullscreen(prev => !prev);
    }, []);

    // Callback para cambio de lenguaje
    const handleLanguageChange = useCallback(
      (event: SelectChangeEvent<SupportedLanguage>) => {
        const newLanguage = event.target.value;
        setSelectedLanguage(newLanguage);
        onLanguageChange?.(newLanguage);
      },
      [onLanguageChange],
    );

    // Estilos del contenedor memoizados
    const containerSx = useMemo(
      () => ({
        border: `1px solid ${muiTheme.palette.divider}`,
        borderRadius: 1,
        overflow: 'hidden',
        backgroundColor: theme === 'dark' ? '#1e1e1e' : '#fafafa',
        ...sx,
      }),
      [muiTheme.palette.divider, theme, sx],
    );

    // Cálculo del maxHeight
    const calculatedMaxHeight = useMemo(() => {
      if (isFullscreen) return 'calc(100vh - 200px)';
      return maxHeight - (title ? 48 : 0) - 2;
    }, [isFullscreen, maxHeight, title]);

    // Barra de herramientas memoizada
    const renderToolbar = useMemo(() => {
      if (!title && !enableCopy && !enableFullscreen && !enableLanguageSwitch) return null;

      return (
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            px: 2,
            py: 1,
            backgroundColor: theme === 'dark' ? '#2d2d30' : '#f5f5f5',
            borderBottom: `1px solid ${muiTheme.palette.divider}`,
            minHeight: 48,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
            {title && (
              <Typography variant="subtitle2" noWrap>
                {title}
              </Typography>
            )}

            {enableLanguageSwitch && (
              <FormControl size="small" sx={{ minWidth: 120 }}>
                <InputLabel id="language-select-label">{t('codeViewer.language')}</InputLabel>
                <Select
                  labelId="language-select-label"
                  value={selectedLanguage}
                  onChange={handleLanguageChange}
                  label={t('codeViewer.language')}
                >
                  {SUPPORTED_LANGUAGES.map(lang => (
                    <MenuItem key={lang.value} value={lang.value}>
                      {lang.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            )}
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {title && (
              <Tooltip title={isCollapsed ? t('codeViewer.expand') : t('codeViewer.collapse')}>
                <IconButton onClick={handleToggleCollapse} size="small">
                  {isCollapsed ? <ExpandMoreIcon /> : <ExpandLessIcon />}
                </IconButton>
              </Tooltip>
            )}

            {enableCopy && processedCode && (
              <Tooltip title={t('codeViewer.copy.title')}>
                <IconButton
                  onClick={handleCopy}
                  size="small"
                  aria-label={t('codeViewer.copy.title')}
                >
                  <ContentCopyIcon />
                </IconButton>
              </Tooltip>
            )}

            {enableFullscreen && !isMobile && (
              <Tooltip title={t('codeViewer.fullscreen')}>
                <IconButton onClick={handleToggleFullscreen} size="small">
                  <FullscreenIcon />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>
      );
    }, [
      title,
      enableCopy,
      enableFullscreen,
      enableLanguageSwitch,
      theme,
      muiTheme.palette.divider,
      selectedLanguage,
      handleLanguageChange,
      t,
      isCollapsed,
      handleToggleCollapse,
      processedCode,
      handleCopy,
      isMobile,
      handleToggleFullscreen,
    ]);

    // Componente de syntax highlighter memoizado
    const renderSyntaxHighlighter = useCallback(
      (_fullscreen = false) => (
        <SyntaxHighlighter
          language={detectedLanguage}
          style={syntaxTheme}
          showLineNumbers={showLineNumbers}
          customStyle={{
            margin: 0,
            maxHeight: calculatedMaxHeight,
            fontSize: '14px',
            lineHeight: '1.4',
          }}
          codeTagProps={{
            style: {
              fontFamily: '"JetBrains Mono", "Fira Code", "Consolas", monospace',
            },
          }}
          wrapLines={true}
          wrapLongLines={true}
          lineProps={lineNumber => {
            const style: Record<string, string | number> = {};
            if (highlightLines.includes(lineNumber)) {
              style.backgroundColor = theme === 'dark' ? '#404040' : '#f0f8ff';
              style.display = 'block';
              style.margin = '0 -16px';
              style.padding = '0 16px';
            }
            return { style };
          }}
        >
          {processedCode}
        </SyntaxHighlighter>
      ),
      [
        detectedLanguage,
        syntaxTheme,
        showLineNumbers,
        calculatedMaxHeight,
        processedCode,
        highlightLines,
        theme,
      ],
    );

    // Estado vacío
    if (!processedCode) {
      if (emptyStateComponent) {
        return <>{emptyStateComponent}</>;
      }

      return (
        <Box sx={containerSx} className={className}>
          {renderToolbar}
          <Box
            sx={{
              p: 3,
              textAlign: 'center',
              color: 'text.secondary',
              backgroundColor: theme === 'dark' ? '#2d2d30' : '#fafafa',
            }}
          >
            <Typography variant="body2">{t('codeViewer.empty')}</Typography>
          </Box>
        </Box>
      );
    }

    return (
      <>
        <Box sx={containerSx} className={className}>
          {renderToolbar}

          <Collapse in={!isCollapsed} timeout="auto">
            <Box sx={{ overflow: 'hidden' }}>{renderSyntaxHighlighter()}</Box>
          </Collapse>
        </Box>

        {/* Dialog de pantalla completa */}
        <Dialog
          open={isFullscreen}
          onClose={handleToggleFullscreen}
          maxWidth="lg"
          fullWidth
          sx={{
            '& .MuiDialog-paper': {
              height: '90vh',
              maxHeight: '90vh',
            },
          }}
        >
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Typography variant="h6" sx={{ flex: 1 }}>
              {title || t('codeViewer.fullscreenTitle')}
            </Typography>

            <Box sx={{ display: 'flex', gap: 1 }}>
              {enableCopy && (
                <Tooltip title={t('codeViewer.copy.title')}>
                  <IconButton onClick={handleCopy} size="small">
                    <ContentCopyIcon />
                  </IconButton>
                </Tooltip>
              )}

              <Tooltip title={t('codeViewer.exitFullscreen')}>
                <IconButton onClick={handleToggleFullscreen} size="small">
                  <FullscreenExitIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </DialogTitle>

          <DialogContent sx={{ p: 0, overflow: 'hidden' }}>
            {renderSyntaxHighlighter(true)}
          </DialogContent>
        </Dialog>
      </>
    );
  },
);

CodeViewer.displayName = 'CodeViewer';

export { CodeViewer };
