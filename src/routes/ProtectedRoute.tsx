import { Navigate, Outlet } from 'react-router-dom';

import { useUsers } from '@/hooks/useUsers';

export const ProtectedRoute = () => {
  const { isAuthenticated } = useUsers();

  return isAuthenticated ? <Outlet /> : <Navigate to="/login" replace />;
};
