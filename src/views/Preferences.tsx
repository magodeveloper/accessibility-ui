/**
 * @fileoverview Página de configuración de preferencias de usuario
 * @author AccessibilityApp Team
 * @version 1.0.0
 * @description
 * Página principal para la gestión de preferencias de usuario y configuración de perfil.
 * Permite al usuario actualizar sus datos personales y preferencias de accesibilidad
 * según los estándares WCAG.
 *
 * @features
 * - Formulario completo de preferencias de usuario
 * - Actualización de datos personales (nombre, apellido, email, contraseña)
 * - Configuración de preferencias WCAG (versión, nivel de conformidad)
 * - Selección de idioma de la aplicación (ES/EN)
 * - Personalización de tema visual (claro/oscuro)
 * - Configuración de formato de reportes (PDF/HTML/JSON)
 * - Configuración de nivel de respuesta de IA (básico/intermedio/detallado)
 * - Gestión de notificaciones (activar/desactivar)
 * - Ajuste de tamaño de fuente
 * - Restauración de valores por defecto
 * - Diseño responsive y accesible
 * - Ícono decorativo con gradiente
 * - Internacionalización completa (ES/EN)
 *
 * @components
 * - MainLayout: Layout principal con header y navegación
 * - PreferenceForm: Formulario con todos los campos de preferencias
 *
 * @i18n
 * - preferences.title: Título de la página
 * - preferences.subtitle: Subtítulo descriptivo
 * - preferences.footer: Mensaje informativo en el pie
 * - (Más traducciones en PreferenceForm.tsx)
 *
 * @accessibility
 * - ARIA labels para identificación de secciones principales
 * - Estructura semántica HTML5 (main, h1)
 * - Navegación por teclado completa
 * - Contraste de colores según WCAG AA
 * - Iconos decorativos con contexto visual
 *
 * @styling
 * - Container centrado con max-width: md
 * - Gradiente de fondo sutil con alpha
 * - Paper elevado con blur y transparencia
 * - Ícono circular con gradiente primary
 * - Título con gradiente de texto (primary → secondary)
 * - Responsive padding (xs: 3, sm: 5)
 *
 * @routes
 * - /preferences - Ruta de la página
 *
 * @related
 * - PreferenceForm.tsx: Componente con lógica del formulario
 * - useUsers.tsx: Hook con mutation updateUserWithPreferences
 * - usersService.ts: Servicio con updateWithPreferences
 * - authStore.ts: Store con preferencias del usuario actual
 *
 * @example
 * ```tsx
 * import { Preferences } from '@/views/Preferences';
 *
 * // En el router
 * <Route path="/preferences" element={<Preferences />} />
 * ```
 *
 * @see {@link PreferenceForm} Formulario de preferencias
 * @see {@link MainLayout} Layout principal
 * @see {@link useUsers} Hook para actualización
 */

import SettingsIcon from '@mui/icons-material/Settings';
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import { alpha, useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { AppBreadcrumbs } from '@/components/Breadcrumbs';
import { MainLayout } from '@/components/MainLayout';
import { PreferenceForm } from '@/components/PreferenceForm';

export const Preferences = () => {
  const { t } = useTranslation();
  const theme = useTheme();

  return (
    <MainLayout>
      <Container
        maxWidth="md"
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}
      >
        <Box
          component="main"
          aria-labelledby="preference-title"
          display="flex"
          flexDirection="column"
          justifyContent="center"
          alignItems="center"
          minHeight="80vh"
          width="100%"
          sx={{
            py: 4,
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.03)} 0%, ${alpha(theme.palette.secondary.main, 0.03)} 100%)`,
          }}
        >
          <Box sx={{ width: '100%', display: 'flex', justifyContent: 'flex-start', mb: 2 }}>
            <AppBreadcrumbs />
          </Box>
          {/* Ícono de configuración */}
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.primary.dark} 100%)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 3,
              boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.25)}`,
            }}
          >
            <SettingsIcon sx={{ fontSize: 40, color: 'white' }} />
          </Box>

          <Paper
            elevation={8}
            sx={{
              p: { xs: 3, sm: 5 },
              borderRadius: 3,
              width: '100%',
              backdropFilter: 'blur(10px)',
              backgroundColor: alpha(theme.palette.background.paper, 0.9),
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            }}
          >
            <Typography
              id="preference-title"
              variant="h4"
              component="h1"
              gutterBottom
              textAlign="center"
              sx={{
                fontWeight: 700,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              {t('preferences.title')}
            </Typography>

            <Typography
              variant="body1"
              textAlign="center"
              sx={{
                color: theme.palette.text.secondary,
                mb: 4,
                opacity: 0.8,
              }}
            >
              {t('preferences.subtitle')}
            </Typography>

            <PreferenceForm />
          </Paper>

          {/* Footer */}
          <Typography
            variant="caption"
            sx={{
              mt: 3,
              textAlign: 'center',
              color: theme.palette.success.main,
              fontWeight: 500,
            }}
          >
            {t('preferences.footer')}
          </Typography>
        </Box>
      </Container>
    </MainLayout>
  );
};
