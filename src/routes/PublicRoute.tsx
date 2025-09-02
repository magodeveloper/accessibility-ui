// src/routes/PublicRoute.tsx
import { Navigate, Outlet } from 'react-router-dom';

import { useUsers } from '@/hooks/useUsers';

export const PublicRoute = () => {
  const { isAuthenticated } = useUsers();

  // Si ya está autenticado, redirigir al Dashboard
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};
