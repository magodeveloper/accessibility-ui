// src/routes/PublicRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';

import { useAuthStore } from '@/store/authStore';

export const PublicRoute = () => {
  const { isAuthenticated } = useAuthStore();

  // Si ya está autenticado, redirigir al Dashboard
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};
