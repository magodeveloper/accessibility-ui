/**
 * @fileoverview Configuración principal de rutas de la aplicación
 * @description Define la estructura de rutas con imports directos, rutas protegidas
 * y públicas, incluyendo manejo de autenticación y navegación.
 *
 * @author AccessibilityApp Team
 * @version 1.0.0
 */

import { memo } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { Analysis } from '@/views/Analysis';
import AnalysisResults from '@/views/AnalysisResults';
import { Dashboard } from '@/views/Dashboard';
import { ForgotPassword } from '@/views/ForgotPassword';
import { Help } from '@/views/Help';
import { History } from '@/views/History';
import { Info } from '@/views/Info';
import { Login } from '@/views/Login';
import NotFound from '@/views/NotFound';
import { Preferences } from '@/views/Preferences';
import { Register } from '@/views/Register';
import { ResetPassword } from '@/views/ResetPassword';
import { WcagCriteria } from '@/views/WcagCriteria';

import { ProtectedRoute, PublicRoute } from './index';

// ===============================
// COMPONENTE PRINCIPAL
// ===============================

/**
 * Router principal de la aplicación
 * Maneja la configuración de rutas con imports directos y protección de rutas
 *
 * @returns Configuración completa de rutas de la aplicación
 */
export const AppRouter = memo(() => {
  return (
    <Routes>
      {/* Ruta raíz - Redirige a dashboard */}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Rutas de autenticación - Redirigen a dashboard si ya está autenticado */}
      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />
      <Route
        path="/register"
        element={
          <PublicRoute>
            <Register />
          </PublicRoute>
        }
      />
      <Route
        path="/forgotpassword"
        element={
          <PublicRoute>
            <ForgotPassword />
          </PublicRoute>
        }
      />
      <Route
        path="/resetpassword/:token"
        element={
          <PublicRoute>
            <ResetPassword />
          </PublicRoute>
        }
      />

      {/* Rutas públicas - SIN GUARDS */}
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/analysis" element={<Analysis />} />
      <Route path="/analysis/results/:id" element={<AnalysisResults />} />
      <Route path="/wcag" element={<WcagCriteria />} />
      <Route path="/info" element={<Info />} />
      <Route path="/help" element={<Help />} />

      {/* Rutas protegidas */}
      <Route element={<ProtectedRoute />}>
        <Route path="/history" element={<History />} />
        <Route path="/preferences" element={<Preferences />} />
      </Route>

      {/* Página 404 para rutas no encontradas */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
});

AppRouter.displayName = 'AppRouter';
