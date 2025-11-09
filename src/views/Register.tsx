/**
 * @fileoverview Página de registro de nuevos usuarios
 * @author AccessibilityApp Team
 * @version 1.0.0
 * @description
 * Página de registro que permite a nuevos usuarios crear una cuenta en la aplicación.
 * Incluye validación de formulario, manejo de errores y redirección automática al login
 * después de un registro exitoso.
 *
 * @features
 * - Formulario de registro con validación en tiempo real
 * - Campos: nombre, apellido, apodo, email, contraseña y confirmación
 * - Validación de contraseña segura (mayúsculas, minúsculas, números, caracteres especiales)
 * - Verificación de contraseñas coincidentes
 * - Manejo de errores del servidor (email duplicado, errores de red)
 * - Internacionalización completa (ES/EN)
 * - Diseño responsive y accesible
 * - Link para volver al login si ya tiene cuenta
 *
 */

import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { MainLayout } from '@/components/MainLayout';
import { RegisterForm } from '@/components/RegisterForm';

export const Register = () => {
  const { t } = useTranslation();

  return (
    <MainLayout>
      <Container
        maxWidth="sm"
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        <Box
          component="main"
          aria-labelledby="register-title"
          display="flex"
          alignItems="center"
          justifyContent="center"
          minHeight="80vh"
          width="100%"
        >
          <Paper elevation={3} sx={{ p: 4, width: '100%', borderRadius: 4 }}>
            <Typography
              id="register-title"
              variant="h4"
              component="h1"
              gutterBottom
              textAlign="center"
            >
              {t('register.title')}
            </Typography>

            <Typography variant="body1" textAlign="center" color="text.secondary" mb={3}>
              {t('register.subtitle')}
            </Typography>

            <RegisterForm />
          </Paper>
        </Box>
      </Container>
    </MainLayout>
  );
};
