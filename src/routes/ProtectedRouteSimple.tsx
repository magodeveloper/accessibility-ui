import { Navigate, Outlet } from 'react-router-dom';

import { useAuthStore } from '@/store/authStore';

/**
 * RUTA PROTEGIDA SIMPLE
 * Si no está autenticado → redirige a /login
 * Si está autenticado → muestra el contenido
 */
export const ProtectedRouteSimple = () => {
  const { isAuthenticated } = useAuthStore();

  if (!isAuthenticated) {
    console.log('🔒 Usuario no autenticado, redirigiendo a /login');
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};
