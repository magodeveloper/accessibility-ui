/**
 * @fileoverview Configuración principal de rutas de la aplicación
 * @description Define la estructura de rutas con lazy loading, rutas protegidas
 * y públicas, incluyendo manejo de autenticación y navegación.
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import { memo, lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { LoginPage } from '@/features/auth/pages/LoginPage';
import { Dashboard } from '@/views/Dashboard';

import { Loading } from '../components/ui/Loading';
import LazyWrapper from '../components/wrappers/LazyWrapper';
import NotFoundPage from '../pages/NotFoundPage';

import { ProtectedRoute, PublicRoute } from './index';

// ===============================
// LAZY LOADING DE PÁGINAS
// ===============================

/**
 * Páginas de información pública
 */
const InfoPage = lazy(() =>
  import('@/features/info/pages/InfoPage').then(module => ({
    default: module.InfoPage,
  })),
);

const HelpPage = lazy(() =>
  import('@/features/help/pages/HelpPage').then(module => ({
    default: module.HelpPage,
  })),
);

const HomePage = lazy(() =>
  import('@/features/home/pages/HomePage').then(module => ({
    default: module.HomePage,
  })),
);

/**
 * Páginas de autenticación
 */
const RegisterPage = lazy(() =>
  import('@/features/auth/pages/RegisterPage').then(module => ({
    default: module.RegisterPage,
  })),
);

const ForgotPasswordPage = lazy(() =>
  import('@/features/auth/pages/ForgotPasswordPage').then(module => ({
    default: module.ForgotPasswordPage,
  })),
);

const ResetPasswordPage = lazy(() =>
  import('@/features/auth/pages/ResetPasswordPage').then(module => ({
    default: module.ResetPasswordPage,
  })),
);

const PreferencePage = lazy(() =>
  import('@/features/auth/pages/PreferencePage').then(module => ({
    default: module.PreferencePage,
  })),
);

/**
 * Páginas principales de la aplicación
 */
const AnalysisPage = lazy(() =>
  import('@/features/analysis/pages/AnalysisPage').then(module => ({
    default: module.AnalysisPage,
  })),
);

/**
 * Página de resultados de análisis
 * Nota: Usa export default en lugar de named export
 */
const AnalysisResultsPage = lazy(() =>
  import('@/features/analysis/pages/AnalysisResultsPage').then(module => ({
    default: module.default,
  })),
);

const HistoryPage = lazy(() =>
  import('@/features/history/pages/HistoryPage').then(module => ({
    default: module.HistoryPage,
  })),
);

const WcagCriteriaPage = lazy(() =>
  import('@/features/wcag/pages/WcagCriteriaPage').then(module => ({
    default: module.WcagCriteriaPage,
  })),
);

// ===============================
// COMPONENTE PRINCIPAL
// ===============================

/**
 * Router principal de la aplicación
 * Maneja la configuración de rutas con lazy loading y protección de rutas
 *
 * @returns Configuración completa de rutas de la aplicación
 */
export const AppRouter = memo(() => {
  return (
    <Suspense fallback={<Loading />}>
      <Routes>
        {/* Ruta raíz - Redirige a dashboard */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />

        {/* Rutas de autenticación - Redirigen a dashboard si ya está autenticado */}
        <Route
          path="/login"
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          }
        />
        <Route
          path="/register"
          element={
            <PublicRoute>
              <LazyWrapper minimal>
                <RegisterPage />
              </LazyWrapper>
            </PublicRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <PublicRoute>
              <LazyWrapper minimal>
                <ForgotPasswordPage />
              </LazyWrapper>
            </PublicRoute>
          }
        />
        <Route
          path="/reset-password/:token"
          element={
            <PublicRoute>
              <LazyWrapper minimal>
                <ResetPasswordPage />
              </LazyWrapper>
            </PublicRoute>
          }
        />

        {/* Rutas públicas - SIN GUARDS */}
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
          path="/analysis"
          element={
            <LazyWrapper>
              <AnalysisPage />
            </LazyWrapper>
          }
        />
        <Route
          path="/analysis/results/:id"
          element={
            <LazyWrapper>
              <AnalysisResultsPage />
            </LazyWrapper>
          }
        />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route
          path="/preferences"
          element={
            <LazyWrapper>
              <PreferencePage />
            </LazyWrapper>
          }
        />

        {/* Rutas protegidas (opcional) */}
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
    </Suspense>
  );
});

AppRouter.displayName = 'AppRouter';
