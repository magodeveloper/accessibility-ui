// src/hooks/useAuth.ts
import { useAuthStore } from '../store/auth';
import { useNavigate } from 'react-router-dom';

export const useAuth = () => {
  const {
    isAuthenticated,
    user,
    token,
    login,
    logout,
  } = useAuthStore();

  const navigate = useNavigate();

  const isAdmin = user?.role === 'ADMIN';
  const isUser = user?.role === 'USER';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return {
    isAuthenticated,
    user,
    token,
    isAdmin,
    isUser,
    login,
    logout: handleLogout,
  };
};