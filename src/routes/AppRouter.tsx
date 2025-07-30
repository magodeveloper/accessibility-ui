// src/routes/AppRouter.tsx
import { Routes, Route, Navigate } from 'react-router-dom';
import { PublicRoute } from './PublicRoute';
import { ProtectedRoute } from './ProtectedRoute';
import { LoginPage } from '../features/auth/pages/LoginPage';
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
       {/* Ruta pública, solo accesible si NO está autenticado */}
       <Route element={<PublicRoute />}>
         <Route path="/login" element={<LoginPage />} />
       </Route>
       {/* Ruta pública */}
       <Route path="/login" element={<LoginPage />} />
       <Route path="/home" element={<HomePage />} />
       <Route path="/" element={<DashboardPage />} />
       <Route path="/dashboard" element={<DashboardPage />} />
       <Route path="/analytics" element={<AnalyticsPage />} />
       <Route path="/history" element={<HistoryPage />} />
       <Route path="/settings" element={<SettingsPage />} />
       <Route path="/info" element={<InfoPage />} />
       <Route path="/help" element={<HelpPage />} />

       {/* Rutas protegidas */}
       <Route element={<ProtectedRoute />}>
         {/* Aquí puedes añadir más rutas privadas */}
       </Route>
       {/* Redirección por defecto */}
       <Route path="*" element={<Navigate to="/" replace />} />
     </Routes>
   );
 };