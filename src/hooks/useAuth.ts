import { useAuthStore } from '@/store/authStore';
import { authService } from '@/api/authService';
import type { LoginRequest } from '@/types/user.types';

export const useAuth = () => {
  const { user, token, isAuthenticated, login: loginStore, logout: logoutStore } = useAuthStore();

  const isAdmin = user?.role === 'ADMIN';
  const isUser = user?.role === 'USER';

  const login = async (credentials: LoginRequest) => {
    const response = await authService.login(credentials);
    loginStore(response);
  };

  const logout = async () => {
    await authService.logout();
    logoutStore();
  };

  return {
    isAuthenticated,
    user,
    token,
    isAdmin,
    isUser,
    login,
    logout,
  };
};