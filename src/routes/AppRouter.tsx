// src/routes/AppRouter.tsx
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicRoute } from './PublicRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginPage } from '../features/auth/pages/LoginPage';
import { RegisterPage } from '../features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '../features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '../features/auth/pages/ResetPasswordPage';
import { HomePage } from '../features/home/pages/HomePage';
import { DashboardPage } from '../features/dashboard/pages/DashboardPage';
import { AnalyticsPage } from '../features/analysis/pages/AnalyticsPage';
import { HistoryPage } from '../features/history/pages/HistoryPage';
import { SettingsPage } from '../features/settings/pages/SettingsPage';
import { InfoPage } from '../features/info/pages/InfoPage';
import { HelpPage } from '../features/help/pages/HelpPage';

export const AppRouter = () => {
  return (
    <Routes>
      {/* Rutas públicas (solo accesibles si NO está autenticado) */}
      <Route element={<PublicRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
      </Route>

      {/* Rutas públicas accesibles para todos */}
      <Route path="/home" element={<HomePage />} />

      {/* Rutas protegidas para usuarios autenticados */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/info" element={<InfoPage />} />
        <Route path="/help" element={<HelpPage />} />
        {/* Puedes agregar más rutas privadas aquí */}
      </Route>

      {/* Redirección por defecto si la ruta no existe */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};