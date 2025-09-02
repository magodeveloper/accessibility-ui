import { lazy } from 'react';
import { Routes, Route } from 'react-router-dom';

import LazyWrapper from '../components/wrappers/LazyWrapper';
import NotFoundPage from '../pages/NotFoundPage';

import { ProtectedRoute } from './ProtectedRoute';
import { PublicRoute } from './PublicRoute';

// Lazy loading de componentes de páginas
const InfoPage = lazy(() =>
  import('@/features/info/pages/InfoPage').then(module => ({ default: module.InfoPage })),
);
const HelpPage = lazy(() =>
  import('@/features/help/pages/HelpPage').then(module => ({ default: module.HelpPage })),
);
const HomePage = lazy(() =>
  import('../features/home/pages/HomePage').then(module => ({ default: module.HomePage })),
);
const LoginPage = lazy(() =>
  import('@/features/auth/pages/LoginPage').then(module => ({ default: module.LoginPage })),
);
const RegisterPage = lazy(() =>
  import('@/features/auth/pages/RegisterPage').then(module => ({ default: module.RegisterPage })),
);
const HistoryPage = lazy(() =>
  import('@/features/history/pages/HistoryPage').then(module => ({ default: module.HistoryPage })),
);
const PreferencePage = lazy(() =>
  import('@/features/auth/pages/PreferencePage').then(module => ({
    default: module.PreferencePage,
  })),
);
const AnalysisPage = lazy(() =>
  import('@/features/analysis/pages/AnalyticsPage').then(module => ({
    default: module.AnalysisPage,
  })),
);
const DashboardPage = lazy(() =>
  import('@/features/dashboard/pages/DashboardPage').then(module => ({
    default: module.DashboardPage,
  })),
);
const WcagCriteriaPage = lazy(() =>
  import('@/features/wcag/pages/WcagCriteriaPage').then(module => ({
    default: module.WcagCriteriaPage,
  })),
);
const ResetPasswordPage = lazy(() =>
  import('@/features/auth/pages/ResetPasswordPage').then(module => ({
    default: module.ResetPasswordPage,
  })),
);
const ForgotPasswordPage = lazy(() =>
  import('@/features/auth/pages/ForgotPasswordPage').then(module => ({
    default: module.ForgotPasswordPage,
  })),
);

export const AppRouter = () => {
  return (
    <Routes>
      {/* Rutas públicas (solo accesibles si NO está autenticado) */}
      <Route element={<PublicRoute />}>
        <Route
          path="/login"
          element={
            <LazyWrapper minimal>
              <LoginPage />
            </LazyWrapper>
          }
        />
        <Route
          path="/register"
          element={
            <LazyWrapper minimal>
              <RegisterPage />
            </LazyWrapper>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <LazyWrapper minimal>
              <ForgotPasswordPage />
            </LazyWrapper>
          }
        />
        <Route
          path="/reset-password/:token"
          element={
            <LazyWrapper minimal>
              <ResetPasswordPage />
            </LazyWrapper>
          }
        />
      </Route>

      {/* Rutas públicas accesibles para todos */}
      <Route
        path="/info"
        element={
          <LazyWrapper>
            <InfoPage />
          </LazyWrapper>
        }
      />
      <Route
        path="/help"
        element={
          <LazyWrapper>
            <HelpPage />
          </LazyWrapper>
        }
      />
      <Route
        path="/home"
        element={
          <LazyWrapper>
            <HomePage />
          </LazyWrapper>
        }
      />
      <Route
        path="/"
        element={
          <LazyWrapper>
            <DashboardPage />
          </LazyWrapper>
        }
      />
      <Route
        path="/wcag"
        element={
          <LazyWrapper>
            <WcagCriteriaPage />
          </LazyWrapper>
        }
      />
      <Route
        path="/analytics"
        element={
          <LazyWrapper>
            <AnalysisPage />
          </LazyWrapper>
        }
      />
      <Route
        path="/dashboard"
        element={
          <LazyWrapper>
            <DashboardPage />
          </LazyWrapper>
        }
      />

      {/* Rutas protegidas para usuarios autenticados */}
      <Route element={<ProtectedRoute />}>
        <Route
          path="/history"
          element={
            <LazyWrapper>
              <HistoryPage />
            </LazyWrapper>
          }
        />
        <Route
          path="/settings"
          element={
            <LazyWrapper>
              <PreferencePage />
            </LazyWrapper>
          }
        />
      </Route>

      {/* Página 404 para rutas no encontradas */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
