import { Route, Routes } from 'react-router-dom';

// Importaciones directas (sin lazy loading)
import { AnalysisPage } from '@/features/analysis/pages/AnalysisPage';
import { LoginPage } from '@/features/auth/pages/LoginPage';
import { RegisterPage } from '@/features/auth/pages/RegisterPage';
import { DashboardPage } from '@/features/dashboard/pages/DashboardPage';
import { HistoryPage } from '@/features/history/pages/HistoryPage';
import { WcagCriteriaPage } from '@/features/wcag/pages/WcagCriteriaPage';
import NotFoundPage from '@/pages/NotFoundPage';

import { ProtectedRouteSimple } from './ProtectedRouteSimple';
import { PublicRouteSimple } from './PublicRouteSimple';

/**
 * ROUTER SIMPLE Y DIRECTO
 * Sin lazy loading, sin wrappers complejos, sin abstracciones
 */
export const AppRouterSimple = () => {
  return (
    <Routes>
      {/* Ruta principal - SIEMPRE PÚBLICA */}
      <Route path="/" element={<DashboardPage />} />

      {/* Rutas PÚBLICAS (acceso sin autenticación) */}
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/analysis" element={<AnalysisPage />} />
      <Route path="/wcag" element={<WcagCriteriaPage />} />

      {/* Rutas de AUTENTICACIÓN (solo para NO autenticados) */}
      <Route element={<PublicRouteSimple />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Rutas PROTEGIDAS (solo para autenticados) */}
      <Route element={<ProtectedRouteSimple />}>
        <Route path="/history" element={<HistoryPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
};
