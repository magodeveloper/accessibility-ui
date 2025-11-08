import { Navigate, Outlet } from 'react-router-dom';

import { useAuthStore } from '@/store/authStore';

/**
 * RUTA PÚBLICA SIMPLE
 * Si ya está autenticado y trata de ir a /login → redirige a /dashboard
 * Si no está autenticado → permite acceso
 */
export const PublicRouteSimple = () => {
  const { isAuthenticated } = useAuthStore();

  if (isAuthenticated) {
    console.log('✅ Usuario ya autenticado, redirigiendo a /dashboard');
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};
