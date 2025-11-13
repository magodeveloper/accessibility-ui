/**
 * @fileoverview Vista principal del historial de análisis de accesibilidad
 * @module views/History
 *
 * @description
 * Componente contenedor (Smart Component) que gestiona el estado y la lógica de datos
 * para la visualización del historial completo de análisis de accesibilidad del usuario.
 * Actúa como intermediario entre el hook de datos (useAnalysesByUser) y el componente
 * de presentación (HistoryForm).
 *
 * @pattern Container/Presenter Pattern
 * - **Container (History)**: Maneja lógica de datos y estado
 * - **Presenter (HistoryForm)**: Maneja solo presentación y UI
 *
 * @responsibilities
 * - 📊 Obtener datos del usuario mediante useAnalysesByUser hook
 * - 🔄 Gestionar estados de carga (loading, error, success)
 * - 🔗 Pasar datos y callbacks al componente de presentación
 * - 📱 Proporcionar layout y estructura de página
 * - 🌐 Configurar título internacionalizado
 *
 * @architecture
 * ```
 * History (Container)
 *   ├─ useAnalysesByUser() → React Query hook
 *   │   ├─ Fetching: isLoading = true
 *   │   ├─ Success: data.analyses
 *   │   └─ Error: error object
 *   │
 *   ├─ MainLayout → Layout wrapper
 *   │   └─ Container → MUI Container
 *   │       ├─ Typography → Título de página
 *   │       └─ HistoryForm → Presentación
 *   │           ├─ analyses: CompleteAnalysis[]
 *   │           ├─ isLoading: boolean
 *   │           ├─ error: Error | null
 *   │           └─ onRetry: () => refetch()
 * ```
 *
 * @dataFlow
 * 1. **Mount**: Componente se monta en /history
 * 2. **Hook Init**: useAnalysesByUser() inicia fetch automático
 * 3. **Loading**: isLoading = true → HistoryForm muestra skeleton
 * 4. **Success**: data.analyses → HistoryForm renderiza tabla
 * 5. **Error**: error object → HistoryForm muestra mensaje + botón retry
 * 6. **Retry**: onRetry() → refetch() → vuelve al paso 3
 *
 * @stateManagement
 * - **Local State**: Ninguno (stateless container)
 * - **Remote State**: React Query (useAnalysesByUser)
 * - **Query Key**: analysisKeys.byUser()
 * - **Cache Time**: Configurado en hook
 * - **Stale Time**: Configurado en hook
 * - **Retry Logic**: Configurado en React Query
 *
 * @hookDependencies
 * - useAnalysesByUser: Hook personalizado de React Query
 *   - Retorna: { data, isLoading, error, refetch }
 *   - Endpoint: GET /api/analyses/user
 *   - Auth: Requiere token JWT
 *   - Response: { analyses: CompleteAnalysis[] }
 *
 * @componentDependencies
 * - MainLayout: Layout principal con navbar y footer
 * - HistoryForm: Componente de presentación con tabla
 * - Container (MUI): Wrapper responsivo con maxWidth
 * - Typography (MUI): Componente de texto estilizado
 *
 * @i18nKeys
 * - history.title: "Historial de análisis" / "Analysis History"
 *
 * @routing
 * - Path: /history
 * - Public: No (requiere autenticación)
 * - Guard: AuthGuard en AppRouter
 *
 * @example Basic Usage
 * ```tsx
 * import { History } from '@/views/History';
 *
 * // En AppRouter.tsx
 * <Route path="/history" element={<History />} />
 * ```
 *
 * @example Con React Query DevTools
 * ```tsx
 * import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
 *
 * // Ver estado de query en desarrollo
 * <History />
 * <ReactQueryDevtools initialIsOpen={false} />
 * // Query Key visible: ['analyses', 'user']
 * ```
 *
 * @performance
 * - ✅ React Query cache: Evita fetches innecesarios
 * - ✅ useMemo en HistoryForm: Optimiza filtrado
 * - ✅ Skeleton loading: Mejora UX percibida
 * - ✅ Container maxWidth: Evita tablas excesivamente anchas
 *
 * @errorHandling
 * - Network Error: Manejado por React Query + HistoryForm UI
 * - Auth Error (401): Redirige a /login via Axios interceptor
 * - Server Error (500): Muestra mensaje + botón retry
 * - No Data (200 + []): HistoryForm muestra estado vacío
 *
 * @accessibility
 * - ✅ Título semántico (h4)
 * - ✅ Estructura jerárquica correcta
 * - ✅ MainLayout incluye skip links
 * - ✅ HistoryForm maneja estados ARIA
 *
 * @testing
 * ```tsx
 * import { render, screen, waitFor } from '@testing-library/react';
 * import { History } from './History';
 *
 * test('muestra skeleton durante carga', () => {
 *   render(<History />);
 *   expect(screen.getByTestId('skeleton')).toBeInTheDocument();
 * });
 *
 * test('muestra datos al cargar exitosamente', async () => {
 *   render(<History />);
 *   await waitFor(() => {
 *     expect(screen.getByText('Historial de análisis')).toBeInTheDocument();
 *   });
 * });
 * ```
 *
 * @relatedComponents
 * - HistoryForm: Componente de presentación hijo
 * - AnalysisResults: Vista de detalles al hacer click en "Ver"
 * - MainLayout: Layout wrapper padre
 *
 * @relatedHooks
 * - useAnalysesByUser: Hook principal de datos
 * - useAnalysisById: Hook para detalles (usado en AnalysisResults)
 * - useTranslation: Hook de i18next
 *
 * @relatedTypes
 * - CompleteAnalysis: Tipo principal de análisis
 * - CompleteAnalysisResponse: Respuesta del API
 *
 * @apiEndpoint
 * - Method: GET
 * - URL: /api/analyses/user
 * - Auth: Bearer token required
 * - Response: { analyses: CompleteAnalysis[], total: number }
 *
 * @futureEnhancements
 * - [ ] Paginación para grandes cantidades de datos
 * - [ ] Filtros avanzados (por fecha, herramienta, estado)
 * - [ ] Ordenamiento por columnas
 * - [ ] Exportación masiva (PDF, Excel, CSV)
 * - [ ] Comparación de análisis múltiples
 * - [ ] Gráficas de tendencias históricas
 *
 * @changelog
 * - v2.0.0 (2025-11-11): JSDoc extensivo agregado
 * - v1.5.0: Agregadas columnas de duración y resumen
 * - v1.0.0: Versión inicial con tabla básica
 *
 * @see {@link HistoryForm} - Componente de presentación
 * @see {@link useAnalysesByUser} - Hook de datos
 * @see {@link https://tanstack.com/query/latest React Query Documentation}
 *
 * @author AccessibilityApp Team
 * @version 2.0.0
 * @since 1.0.0
 * @lastModified 2025-11-11
 */

// Imports MUI
import Box from '@mui/material/Box';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { useTranslation } from 'react-i18next';

import { AppBreadcrumbs } from '@/components/Breadcrumbs';
import { HistoryForm } from '@/components/HistoryForm';
import { MainLayout } from '@/components/MainLayout';
import { useAnalysesByUser } from '@/hooks/useAnalysis';

// ===============================
// COMPONENTE PRINCIPAL
// ===============================

/**
 * Componente contenedor de la vista de historial de análisis
 * @component History
 * @returns {JSX.Element} Vista completa de historial con layout y datos
 *
 * @description
 * Componente funcional que implementa el patrón Container/Presenter.
 * Se encarga exclusivamente de la lógica de obtención y gestión de datos,
 * delegando toda la presentación al componente HistoryForm.
 *
 * @flow
 * 1. Monta el componente
 * 2. useAnalysesByUser() realiza fetch automático
 * 3. Extrae analyses del data object
 * 4. Pasa datos a HistoryForm como props
 * 5. HistoryForm renderiza según estado
 *
 * @hookUsage
 * - useTranslation(): Para i18n del título
 * - useAnalysesByUser(): Para obtener datos del usuario
 *
 * @stateVariables
 * - data: Respuesta completa del API (incluye analyses[])
 * - isLoading: Boolean que indica carga en progreso
 * - error: Error object si falla el fetch, null en caso contrario
 * - refetch: Función para volver a obtener datos
 *
 * @propsToChild
 * - analyses: Array extraído de data?.analyses o []
 * - isLoading: Pasado directamente a HistoryForm
 * - error: Pasado directamente a HistoryForm
 * - onRetry: Arrow function que ejecuta refetch()
 *
 * @layout
 * - MainLayout: Wrapper con navbar, footer y estructura general
 * - Container: MUI Container con maxWidth="lg" y padding vertical
 * - Typography: Título h4 con gutterBottom
 * - HistoryForm: Componente de presentación
 *
 * @example
 * ```tsx
 * // Uso en Router
 * <Route path="/history" element={<History />} />
 *
 * // El componente se renderiza automáticamente
 * // No requiere props externos
 * ```
 *
 * @stateScenarios
 * - **Mounting**: isLoading=true, data=undefined → Skeleton
 * - **Success**: isLoading=false, data.analyses=[] → Empty state
 * - **Success**: isLoading=false, data.analyses=[...] → Table
 * - **Error**: isLoading=false, error=Error → Error message
 * - **Refetch**: User clicks retry → isLoading=true → repeat
 *
 * @dependencies
 * - Material-UI: Container, Typography
 * - react-i18next: useTranslation
 * - Custom hooks: useAnalysesByUser
 * - Custom components: MainLayout, HistoryForm
 */
export const History = () => {
  const { t } = useTranslation();

  /**
   * Hook personalizado que obtiene todos los análisis del usuario autenticado
   * @hook useAnalysesByUser
   * @returns {UseQueryResult} Objeto con data, isLoading, error, refetch
   */
  const { data, isLoading, error, refetch } = useAnalysesByUser();

  /**
   * Array de análisis extraído de la respuesta
   * @constant {CompleteAnalysis[]} analyses
   * @default []
   * @description
   * Usa optional chaining para evitar errores si data es undefined.
   * Retorna array vacío si no hay datos.
   */
  const analyses = data?.analyses || [];

  return (
    <MainLayout>
      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-start', mb: 3 }}>
          <AppBreadcrumbs />
        </Box>
        {/* Título de página internacionalizado */}
        <Typography variant="h4" gutterBottom>
          {t('history.title', 'Historial de análisis')}
        </Typography>

        {/* 
          Componente de presentación con todos los estados:
          - Loading: Muestra skeleton loader
          - Error: Muestra mensaje de error + botón retry
          - Empty: Muestra estado vacío + botón "Realizar análisis"
          - Success: Muestra tabla con datos + búsqueda
        */}
        <HistoryForm
          analyses={analyses}
          isLoading={isLoading}
          error={error}
          onRetry={() => refetch()}
        />
      </Container>
    </MainLayout>
  );
};
