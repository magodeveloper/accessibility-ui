import { PublicRoute } from './PublicRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { InfoPage } from '@/features/info/pages/InfoPage';
import { HelpPage } from '@/features/help/pages/HelpPage';
import { Routes, Route, Navigate } from 'react-router-dom';
import { HomePage } from '../features/home/pages/HomePage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { HistoryPage } from '@/features/history/pages/HistoryPage';
import { PreferencePage } from '@/features/auth/pages/PreferencePage';
import { AnalyticsPage } from '@/features/analysis/pages/AnalyticsPage';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { WcagCriteriaPage } from '@/features/wcag/pages/WcagCriteriaPage';
import { ResetPasswordPage } from '@/features/auth/pages/ResetPasswordPage';
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage';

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
      <Route path="/info" element={<InfoPage />} />
      <Route path="/help" element={<HelpPage />} />
      <Route path="/home" element={<HomePage />} />
      <Route path="/" element={<DashboardPage />} />
      <Route path="/wcag" element={<WcagCriteriaPage />} />
      <Route path="/analytics" element={<AnalyticsPage />} />
      <Route path="/dashboard" element={<DashboardPage />} />

      {/* Rutas protegidas para usuarios autenticados */}
      <Route element={<ProtectedRoute />}>
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/settings" element={<PreferencePage />} />
      </Route>

      {/* Redirección por defecto si la ruta no existe */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};