# 📊 DIAGNÓSTICO COMPLETO Y HOJA DE RUTA - ACCESSIBILITY-UI

**Fecha:** 7 de noviembre de 2025  
**Versión:** 1.0.0  
**Autor:** Análisis técnico del ecosistema Accessibility

---

## 📋 ÍNDICE

1. [Resumen Ejecutivo](#1-resumen-ejecutivo)
2. [Diagnóstico Actual](#2-diagnóstico-actual)
3. [Análisis de Componentes Críticos](#3-análisis-de-componentes-críticos)
4. [Hoja de Ruta por Fases](#4-hoja-de-ruta-por-fases)
5. [Plan de Implementación Detallado](#5-plan-de-implementación-detallado)
6. [Estimaciones y Recursos](#6-estimaciones-y-recursos)

---

## 1. RESUMEN EJECUTIVO

### 🎯 Estado General: **70% COMPLETO - NECESITA INTEGRACIÓN Y OPTIMIZACIÓN**

### Fortalezas Identificadas ✅

- ✅ Infraestructura de testing robusta (Vitest, Playwright, E2E)
- ✅ CI/CD pipelines configurados con GitHub Actions
- ✅ Dockerización completa con multi-stage builds
- ✅ Arquitectura de componentes bien estructurada (features, hooks, stores)
- ✅ Material-UI v7 con sistema de temas implementado
- ✅ Internacionalización (i18n) funcional
- ✅ React Query para gestión de estado del servidor
- ✅ Zustand para estado global
- ✅ TypeScript estricto configurado

### Problemas Críticos Identificados 🚨

#### 🔴 **CRÍTICO - Integración con Backend**

1. **NO HAY CONEXIÓN REAL AL GATEWAY** - Los servicios API existen pero no están integrados
2. **DATOS COMPLETAMENTE MOCKEADOS** - Las pantallas usan datos estáticos/mock
3. **SERVICIOS API NO IMPLEMENTADOS COMPLETAMENTE** - Muchos servicios son stubs

#### 🟡 **IMPORTANTE - Arquitectura Frontend**

1. **Header/Footer/Layout sobrecomplejo** - Demasiada lógica innecesaria
2. **Gestión de preferencias duplicada** - Store local vs backend desincronizado
3. **Rutas no optimizadas** - Falta code splitting efectivo
4. **Configuración de entorno incompleta** - Variables de entorno sin definir

#### 🟠 **MODERADO - Testing y Documentación**

1. **Solo 12 archivos de test** - Cobertura muy baja para el tamaño del proyecto
2. **Documentación API mínima** - Solo un archivo en `/docs`
3. **E2E tests básicos** - Falta cobertura de flujos completos

---

## 2. DIAGNÓSTICO ACTUAL

### 2.1 Análisis de Estructura del Proyecto

```
accessibility-ui/
├── ✅ BIEN: Estructura de carpetas clara (features, hooks, stores, api)
├── ✅ BIEN: Configuración de build (Vite, TypeScript, ESLint)
├── ✅ BIEN: Docker y docker-compose configurados
├── ⚠️  MEJORAR: Tests insuficientes (12 archivos de test)
├── 🚨 CRÍTICO: Servicios API no integrados con gateway real
└── ⚠️  MEJORAR: Documentación limitada
```

### 2.2 Análisis de Dependencias

**Package.json - Análisis de dependencias:**

```json
{
  "dependencies": {
    "react": "^19.1.1", // ✅ Última versión
    "@mui/material": "^7.3.1", // ✅ Última versión
    "@tanstack/react-query": "^5.85.6", // ✅ Última versión
    "axios": "^1.11.0", // ✅ Actualizado
    "zustand": "^5.0.8", // ✅ Última versión
    "i18next": "^25.4.2", // ✅ Actualizado
    "react-router-dom": "^7.8.2", // ✅ Última versión
    "zod": "^4.6.1" // ✅ Para validaciones
  },
  "devDependencies": {
    "@vitest/ui": "^3.2.5", // ✅ Testing UI
    "playwright": "^1.55.0", // ✅ E2E testing
    "@types/*": "latest" // ✅ Tipos actualizados
  }
}
```

**Evaluación:** ✅ Dependencias bien actualizadas y organizadas

### 2.3 Análisis de Configuración de Entorno

**Archivos de entorno existentes:**

```bash
.env                    # ⚠️  Solo 2 variables (GitHub/LinkedIn)
.env.development        # ✅ Configurado pero básico
.env.production         # ✅ Configurado pero con URLs placeholder
```

**Variables de entorno faltantes:**

```bash
❌ VITE_API_TIMEOUT
❌ VITE_ENABLE_ANALYTICS
❌ VITE_SENTRY_DSN
❌ VITE_LOG_LEVEL
❌ VITE_ENABLE_PERFORMANCE_MONITORING
❌ VITE_MAX_FILE_SIZE
```

### 2.4 Análisis del API Layer

**Estado de servicios API:**

| Servicio                | Estado          | Integración Gateway | Notas                               |
| ----------------------- | --------------- | ------------------- | ----------------------------------- |
| `analysisService.ts`    | 🟡 Parcial      | ❌ No conectado     | Métodos definidos pero sin uso real |
| `gatewayService.ts`     | 🟡 Implementado | ❌ No probado       | Estructura lista pero no usada      |
| `preferencesService.ts` | ✅ Completo     | ❌ No conectado     | Endpoints definidos correctamente   |
| `usersService.ts`       | ✅ Completo     | ❌ No conectado     | CRUD completo pero sin integración  |
| `sessionsService.ts`    | ✅ Completo     | ❌ No conectado     | Manejo de sesión listo              |
| `authService.ts`        | 🚨 Stub         | ❌ No existe        | **FALTA IMPLEMENTAR**               |
| `reportsService.ts`     | 🟡 Parcial      | ❌ No conectado     | Métodos básicos                     |
| `client.ts`             | ✅ Implementado | ⚠️ Parcial          | Axios configurado con interceptors  |

**Problemas críticos en API Layer:**

```typescript
// ❌ PROBLEMA 1: analysisService.ts usa mocks
// Línea ~5-10 en useAnalysis.ts
const analysisService = {
  getAll: () => Promise.resolve({ success: true, data: [] }), // ❌ MOCK!
  getById: (_id: number) => Promise.resolve({ success: true, data: null }),
  // ... más métodos mockeados
};
```

```typescript
// ⚠️  PROBLEMA 2: gatewayService.ts existe pero NO se usa
// src/api/gatewayService.ts - Línea 65
export const gatewayService = {
  async processRequest<T>(request: GatewayRequest) {
    // Implementación completa pero NUNCA LLAMADA
  },
};
```

```typescript
// ❌ PROBLEMA 3: Configuración de API incompleta
// src/api/config.ts
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8100',
  // ❌ Hardcoded localhost - no usa gateway real
  GATEWAY_URL: import.meta.env.VITE_GATEWAY_URL ?? 'http://localhost:8100',
};
```

### 2.5 Análisis de Header/Footer/Layout

**Header.tsx - Problemas de complejidad:**

```typescript
// 🚨 PROBLEMA: 451 líneas - DEMASIADO COMPLEJO
// Responsabilidades mezcladas:
// - Navegación ✓
// - Autenticación ✓
// - Preferencias de usuario ✓
// - Tema y idioma ✓
// - Tamaño de fuente ✓
// - Menú móvil ✓
// - Drawer lateral ✓
```

**Análisis de responsabilidades:**

| Componente       | Líneas | Responsabilidades | Evaluación           |
| ---------------- | ------ | ----------------- | -------------------- |
| `Header.tsx`     | 451    | 7+ diferentes     | 🚨 Muy complejo      |
| `Footer.tsx`     | 263    | 3-4 diferentes    | ⚠️ Complejo          |
| `MainLayout.tsx` | 117    | 2-3               | ✅ Aceptable         |
| `AppRouter.tsx`  | 273    | 1 (routing)       | ✅ Bien estructurado |

**Problemas específicos en Header:**

1. **Lógica de preferencias dispersa:**

```typescript
// Línea ~140
const handleLanguageChange = useCallback(event => {
  // Actualiza i18n
  // Actualiza store local
  // Actualiza backend (si autenticado)
  // 3 lugares diferentes de actualización 🚨
});
```

2. **Gestión de tema duplicada:**

```typescript
// Línea ~180
const handleThemeToggle = useCallback(() => {
  // Store local
  updateMultiplePreferences({ visualTheme: newTheme });
  // Callback externo
  onThemeChange?.(newTheme);
  // Hook de preferencias
  setVisualTheme(newTheme);
  // 🚨 3 actualizaciones para un solo cambio!
});
```

3. **Menú items hardcodeados:**

```typescript
// Línea ~60
const MENU_ICON_MAP = {
  home: HomeIcon,
  analytics: BarChartIcon,
  // ... 8+ items hardcoded 🚨
};
```

### 2.6 Análisis de Gestión de Preferencias

**Problema: Triple fuente de verdad**

```typescript
// 🚨 FUENTE 1: Store local (Zustand)
// src/store/preferencesStore.ts
const { userPreferences } = usePreferencesStore();

// 🚨 FUENTE 2: Backend (via API)
// src/hooks/usePreferences.ts
const { preferences } = usePreferences(); // Query al backend

// 🚨 FUENTE 3: Defaults hardcoded
// src/constants/defaultSettings.ts
export const DEFAULT_USER_PREFERENCES = { ... };

// ❌ PROBLEMA: ¿Cuál tiene prioridad?
// AppWithProviders.tsx - Línea ~175
const language = userPreferences.language ||
                 preferences?.language ||
                 DEFAULT_USER_PREFERENCES.language;
```

**Flujo actual de preferencias (CAÓTICO):**

```mermaid
graph TD
    A[Usuario cambia idioma] --> B{¿Autenticado?}
    B -->|Sí| C[Update Store Local]
    B -->|No| D[Update Store Local]
    C --> E[Update Backend]
    C --> F[Update i18n]
    D --> F
    E --> G[Backend responde]
    G --> H[Update Store de nuevo?]
    F --> I[Re-render]

    style A fill:#f9f,stroke:#333
    style C fill:#ff9,stroke:#333
    style E fill:#9ff,stroke:#333
    style H fill:#f99,stroke:#333
```

### 2.7 Análisis de Testing

**Estado actual de tests:**

```bash
Total archivos de test: 12
Distribución:
- Unit tests: ~4 archivos
- Integration tests: ~3 archivos
- E2E tests: ~5 archivos
- Setup/Mocks: ~2 archivos

❌ Cobertura estimada: <30%
❌ Tests de API: 0
❌ Tests de Header/Footer: 0
❌ Tests de stores: Mínimos
```

**Archivos de test identificados:**

```
src/__tests__/
├── setup.ts                          # ✅ Configuración de Vitest
├── mocks/api.ts                      # ⚠️  Mocks básicos
├── utils/renderWithProviders.tsx     # ✅ Utilidad de testing
├── integration/                      # ⚠️  Pocos tests
└── e2e/                             # ⚠️  Un solo test (auth.spec.ts)
```

### 2.8 Análisis de CI/CD

**Pipelines existentes:**

```yaml
# .github/workflows/
├── ci.yml                    # ✅ Pipeline completo (test, build, docker)
├── ci-cd-performance.yml     # ✅ Performance gates
├── docker.yml                # ✅ Docker build automático
├── dependencies.yml          # ✅ Dependabot configurado
├── load-testing-schedule.yml # ✅ K6 load testing
└── performance-budget.yml    # ✅ Budget de performance
```

**Evaluación:** ✅ CI/CD muy bien configurado, solo falta integrarlo con backend real

---

## 3. ANÁLISIS DE COMPONENTES CRÍTICOS

### 3.1 Sistema de Autenticación

**Estado actual:**

```typescript
// src/store/authStore.ts - IMPLEMENTADO
// ✅ Store de autenticación completo con Zustand
// ✅ Manejo de JWT token
// ✅ Persistencia en localStorage

// src/hooks/useAuth.ts - IMPLEMENTADO
// ✅ Hook personalizado con login/logout
// ✅ Navegación automática
// ✅ Validación de sesión

// ❌ FALTA: Conexión real al backend
// ❌ FALTA: Refresh token automático
// ❌ FALTA: Manejo de expiración de sesión
```

**Problemas identificados:**

1. **Token no se envía al backend:**

```typescript
// client.ts tiene interceptor PERO no se usa en producción
config.headers.Authorization = `Bearer ${token}`;
// ❌ Token nunca se obtiene del backend real
```

2. **Login mockeado:**

```typescript
// Actualmente en useAuth:
const success = await loginAction(email, password);
// ❌ loginAction NO llama al gateway
```

### 3.2 Sistema de Preferencias (CRÍTICO)

**Arquitectura actual (PROBLEMÁTICA):**

```
┌─────────────────────────────────────────────────┐
│         ESTADO ACTUAL (CAÓTICO)                 │
├─────────────────────────────────────────────────┤
│                                                 │
│  Usuario cambia idioma                          │
│         ↓                                       │
│  [Header.tsx] - handleLanguageChange            │
│         ↓                                       │
│  1. updateMultiplePreferences() → Store local   │
│  2. i18n.changeLanguage() → i18next             │
│  3. updateUserPreferences() → Backend (??)      │
│         ↓                                       │
│  [AppWithProviders] detecta cambio              │
│         ↓                                       │
│  Re-render de toda la app                       │
│                                                 │
│  ❌ 3 actualizaciones para 1 cambio             │
│  ❌ No sincronizado                             │
│  ❌ Usuario no autenticado pierde preferencias  │
└─────────────────────────────────────────────────┘
```

**Solución propuesta:**

```
┌─────────────────────────────────────────────────┐
│      ARQUITECTURA OPTIMIZADA (PROPUESTA)        │
├─────────────────────────────────────────────────┤
│                                                 │
│  Usuario cambia idioma                          │
│         ↓                                       │
│  [PreferenceManager Service]                    │
│         ↓                                       │
│  ¿Usuario autenticado?                          │
│    ├─ SÍ → Actualizar backend + store local     │
│    └─ NO → Solo store local (persistir)         │
│         ↓                                       │
│  Emitir evento "preferences_updated"            │
│         ↓                                       │
│  Listeners (Header, Theme, i18n) reaccionan     │
│         ↓                                       │
│  1 actualización, múltiples efectos             │
│                                                 │
│  ✅ Fuente única de verdad                      │
│  ✅ Sincronizado automáticamente                │
│  ✅ Usuarios no autenticados mantienen prefs    │
└─────────────────────────────────────────────────┘
```

### 3.3 Routing y Navegación

**Estado actual:**

```typescript
// AppRouter.tsx - 273 líneas
// ✅ Rutas bien organizadas
// ✅ Lazy loading implementado
// ✅ Rutas protegidas con ProtectedRoute
// ⚠️  Code splitting básico
// ❌ No hay preloading de rutas críticas
```

**Oportunidades de mejora:**

1. Implementar route preloading con `useRoutePreload` (ya existe el hook!)
2. Optimizar code splitting por feature
3. Agregar breadcrumbs dinámicos

### 3.4 Conexión al Gateway

**Análisis del Gateway Service:**

```typescript
// src/api/gatewayService.ts - LÍNEA 65
export const gatewayService = {
  async processRequest<T>(request: GatewayRequest): Promise<GatewayResponse<T>> {
    // ✅ IMPLEMENTACIÓN COMPLETA
    // ✅ Manejo de errores
    // ✅ Logging
    // ✅ Timeouts configurables
    // ❌ PERO NUNCA SE USA!
  },
};
```

**El problema real:**

```typescript
// ❌ Servicios individuales NO usan gatewayService
// src/api/analysisService.ts
export const analysisService = {
  async getAll() {
    const response = await apiClient.get('/api/Analysis');
    //                      ↑
    //                      Llama directo, no al gateway!
  },
};

// ✅ DEBERÍA SER:
export const analysisService = {
  async getAll() {
    return gatewayService.processRequest({
      service: 'ms-analysis',
      method: 'GET',
      path: '/api/Analysis',
    });
  },
};
```

---

## 4. HOJA DE RUTA POR FASES

### 📅 FASE 0: PREPARACIÓN Y ESTABILIZACIÓN (1-2 semanas)

**Objetivo:** Establecer base sólida y documentación

#### Tareas:

- [ ] **0.1** Crear configuración centralizada de variables de entorno
- [ ] **0.2** Documentar arquitectura actual con diagramas
- [ ] **0.3** Establecer nomenclatura y convenciones de código
- [ ] **0.4** Configurar ambientes de desarrollo (dev, staging, prod)
- [ ] **0.5** Crear documento de API endpoints del ecosistema

#### Entregables:

```
docs/
├── ARCHITECTURE.md           # Diagrama de arquitectura completo
├── API-ENDPOINTS.md          # Lista de todos los endpoints disponibles
├── ENVIRONMENT-SETUP.md      # Guía de configuración de entornos
├── CODE-CONVENTIONS.md       # Estándares de código
└── DEVELOPMENT-GUIDE.md      # Guía para desarrolladores
```

---

### 📅 FASE 1: INTEGRACIÓN CON GATEWAY (2-3 semanas)

**Objetivo:** Conectar frontend con el gateway para todos los servicios

#### 1.1 Configurar Gateway Client (Semana 1)

**Tareas:**

- [ ] **1.1.1** Crear `src/api/gateway/gatewayClient.ts` centralizado
- [ ] **1.1.2** Implementar interceptors para autenticación automática
- [ ] **1.1.3** Configurar retry logic y circuit breaker
- [ ] **1.1.4** Agregar logging estructurado para debugging
- [ ] **1.1.5** Implementar rate limiting del lado del cliente

**Código propuesto:**

```typescript
// src/api/gateway/gatewayClient.ts
import { gatewayService, type GatewayRequest } from '../gatewayService';
import { useAuthStore } from '@/store/authStore';

class GatewayClient {
  private baseConfig = {
    timeout: 30000,
    retries: 3,
  };

  async request<T>(config: Omit<GatewayRequest, 'headers'>): Promise<T> {
    const token = useAuthStore.getState().getToken();

    const request: GatewayRequest = {
      ...config,
      headers: {
        ...config.headers,
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    };

    const response = await gatewayService.processRequest<T>(request);

    if (!response.success) {
      throw new Error(response.error || 'Gateway request failed');
    }

    return response.data as T;
  }

  // Métodos de conveniencia
  get<T>(service: string, path: string, query?: Record<string, string>) {
    return this.request<T>({ service, method: 'GET', path, query });
  }

  post<T>(service: string, path: string, body: unknown) {
    return this.request<T>({ service, method: 'POST', path, body });
  }

  put<T>(service: string, path: string, body: unknown) {
    return this.request<T>({ service, method: 'PUT', path, body });
  }

  delete<T>(service: string, path: string) {
    return this.request<T>({ service, method: 'DELETE', path });
  }
}

export const gateway = new GatewayClient();
```

#### 1.2 Migrar Servicios a Gateway (Semana 2)

**Orden de migración (prioridad):**

1. **authService** (NUEVO - CRÍTICO)

```typescript
// src/api/services/authService.ts
import { gateway } from '../gateway/gatewayClient';

export const authService = {
  async login(email: string, password: string) {
    return gateway.post('ms-users', '/api/auth/login', { email, password });
  },

  async logout() {
    return gateway.post('ms-users', '/api/auth/logout', {});
  },

  async refreshToken() {
    return gateway.post('ms-users', '/api/auth/refresh', {});
  },

  async getCurrentUser() {
    return gateway.get('ms-users', '/api/auth/me');
  },
};
```

2. **preferencesService** (ALTA PRIORIDAD)

```typescript
// Refactor src/api/preferencesService.ts
export const preferencesService = {
  async getByUserId(userId: number) {
    return gateway.get('ms-users', `/api/Preferences/user/${userId}`);
  },

  async update(id: number, data: UpdatePreferenceRequest) {
    return gateway.put('ms-users', `/api/Preferences/${id}`, data);
  },

  // ... otros métodos
};
```

3. **analysisService** (ALTA PRIORIDAD)
4. **usersService** (MEDIA)
5. **reportsService** (MEDIA)
6. **resultsService** (BAJA)
7. **historyService** (BAJA)

#### 1.3 Testing de Integración (Semana 3)

**Tareas:**

- [ ] **1.3.1** Tests unitarios de gatewayClient
- [ ] **1.3.2** Tests de integración con mock server
- [ ] **1.3.3** Tests E2E de flujo completo (login → análisis → logout)
- [ ] **1.3.4** Validación de tokens y refresh
- [ ] **1.3.5** Tests de manejo de errores

**Tests propuestos:**

```typescript
// src/api/gateway/__tests__/gatewayClient.test.ts
describe('GatewayClient', () => {
  it('should add auth token to requests', async () => {
    // Arrange
    const mockToken = 'mock-jwt-token';
    useAuthStore.setState({ token: mockToken });

    // Act
    await gateway.get('ms-users', '/api/users');

    // Assert
    expect(mockGateway).toHaveBeenCalledWith({
      headers: { Authorization: `Bearer ${mockToken}` },
    });
  });

  it('should retry failed requests', async () => {
    // Test retry logic
  });

  it('should handle 401 and refresh token', async () => {
    // Test token refresh
  });
});
```

**Entregables Fase 1:**

- ✅ Gateway client completamente funcional
- ✅ Todos los servicios migrados
- ✅ Tests de integración pasando
- ✅ Documentación de endpoints actualizada

---

### 📅 FASE 2: OPTIMIZACIÓN DE LAYOUT Y PREFERENCIAS (2 semanas)

**Objetivo:** Simplificar Header/Footer y unificar gestión de preferencias

#### 2.1 Refactorizar Header/Footer (Semana 1)

**Estrategia: Separar responsabilidades**

```
Header.tsx (451 líneas) → Dividir en:
├── HeaderContainer.tsx           (80 líneas)  - Orquestador
├── HeaderNavigation.tsx          (60 líneas)  - Menú de navegación
├── HeaderAuthSection.tsx         (50 líneas)  - Login/logout/user
├── HeaderPreferences.tsx         (80 líneas)  - Idioma, tema, fuente
└── HeaderMobileMenu.tsx          (70 líneas)  - Drawer móvil
```

**Código propuesto:**

```typescript
// src/components/Header/HeaderContainer.tsx
import { HeaderNavigation } from './HeaderNavigation';
import { HeaderAuthSection } from './HeaderAuthSection';
import { HeaderPreferences } from './HeaderPreferences';

export const HeaderContainer = memo(() => {
  return (
    <AppBar position="fixed">
      <Toolbar>
        <HeaderNavigation />
        <Box sx={{ flexGrow: 1 }} />
        <HeaderPreferences />
        <HeaderAuthSection />
      </Toolbar>
    </AppBar>
  );
});
```

```typescript
// src/components/Header/HeaderPreferences.tsx
import { PreferenceManager } from '@/services/PreferenceManager';

export const HeaderPreferences = memo(() => {
  const prefManager = usePreferenceManager();

  const handleLanguageChange = (lang: Language) => {
    prefManager.updatePreference('language', lang);
    // ✅ Una sola llamada, manejada centralmente
  };

  return (
    <>
      <LanguageSelector onChange={handleLanguageChange} />
      <ThemeToggle onChange={(theme) => prefManager.updatePreference('visualTheme', theme)} />
      <FontSizeControls />
    </>
  );
});
```

#### 2.2 Sistema Unificado de Preferencias (Semana 2)

**Crear PreferenceManager Service:**

```typescript
// src/services/PreferenceManager.ts
import { usePreferencesStore } from '@/store/preferencesStore';
import { useAuthStore } from '@/store/authStore';
import { preferencesService } from '@/api/preferencesService';
import EventEmitter from 'eventemitter3';

class PreferenceManager extends EventEmitter {
  /**
   * Actualiza una preferencia (local + backend si autenticado)
   */
  async updatePreference<K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K],
  ): Promise<void> {
    const { isAuthenticated, user } = useAuthStore.getState();
    const { userPreferences, updateMultiplePreferences } = usePreferencesStore.getState();

    // 1. Actualizar store local inmediatamente (optimistic update)
    updateMultiplePreferences({ [key]: value });

    // 2. Emitir evento para que listeners reaccionen
    this.emit('preference:updated', { key, value });

    // 3. Si autenticado, sincronizar con backend
    if (isAuthenticated && user) {
      try {
        await preferencesService.updateByUserId(user.id, {
          ...userPreferences,
          [key]: value,
        });
      } catch (error) {
        console.error('Failed to sync preference to backend:', error);
        // Rollback en caso de error
        updateMultiplePreferences({ [key]: userPreferences[key] });
        this.emit('preference:error', { key, error });
      }
    }
  }

  /**
   * Cargar preferencias del backend (solo si autenticado)
   */
  async loadPreferences(userId: number): Promise<void> {
    try {
      const response = await preferencesService.getByUserId(userId);
      if (response.success && response.data) {
        usePreferencesStore.getState().setPreferences(response.data);
        this.emit('preferences:loaded', response.data);
      }
    } catch (error) {
      console.error('Failed to load preferences:', error);
      this.emit('preferences:error', error);
    }
  }

  /**
   * Inicializar preferencias (al login)
   */
  async initialize(userId?: number): Promise<void> {
    if (userId) {
      await this.loadPreferences(userId);
    } else {
      // Usuario no autenticado - usar defaults + localStorage
      const { resetToDefaults } = usePreferencesStore.getState();
      resetToDefaults();
    }
  }
}

export const preferenceManager = new PreferenceManager();

// Hook para usar en componentes
export const usePreferenceManager = () => {
  return {
    updatePreference: preferenceManager.updatePreference.bind(preferenceManager),
    initialize: preferenceManager.initialize.bind(preferenceManager),
    on: preferenceManager.on.bind(preferenceManager),
    off: preferenceManager.off.bind(preferenceManager),
  };
};
```

**Integración en AppWithProviders:**

```typescript
// src/AppWithProviders.tsx
useEffect(() => {
  const handlePreferenceUpdate = ({ key, value }) => {
    if (key === 'language') {
      i18n.changeLanguage(value);
    }
    if (key === 'visualTheme') {
      // Tema se actualiza automáticamente via store
    }
    if (key === 'fontSize') {
      document.documentElement.style.fontSize = `${value}px`;
    }
  };

  preferenceManager.on('preference:updated', handlePreferenceUpdate);

  return () => {
    preferenceManager.off('preference:updated', handlePreferenceUpdate);
  };
}, []);
```

**Entregables Fase 2:**

- ✅ Header reducido de 451 a <300 líneas totales
- ✅ Footer optimizado
- ✅ PreferenceManager funcionando
- ✅ Preferencias sincronizadas correctamente
- ✅ Tests unitarios de PreferenceManager

---

### 📅 FASE 3: RUTAS Y NAVEGACIÓN OPTIMIZADA (1 semana)

**Objetivo:** Mejorar performance de navegación y code splitting

#### 3.1 Code Splitting Avanzado

**Configuración Vite optimizada:**

```typescript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendors principales
          'react-core': ['react', 'react-dom', 'react-router-dom'],
          'mui-core': ['@mui/material', '@mui/icons-material'],
          'data-viz': ['chart.js', 'react-chartjs-2'],

          // Features por grupo
          'feature-auth': ['./src/features/auth', './src/hooks/useAuth', './src/store/authStore'],
          'feature-analysis': ['./src/features/analysis', './src/hooks/useAnalysis'],
          'feature-reports': ['./src/features/reports', './src/hooks/useReports'],
        },
      },
    },
  },
});
```

#### 3.2 Route Preloading

```typescript
// src/hooks/useRoutePreload.ts (ya existe, mejorar)
export const useRoutePreload = () => {
  const routes = useMemo(
    () => ({
      dashboard: () => import('@/features/dashboard/pages/DashboardPage'),
      analysis: () => import('@/features/analysis/pages/AnalysisPage'),
      reports: () => import('@/features/reports/pages/ReportsPage'),
    }),
    [],
  );

  const preload = useCallback(
    (routeName: keyof typeof routes) => {
      routes[routeName]();
    },
    [routes],
  );

  return { preload };
};
```

**Uso en Header:**

```typescript
// HeaderNavigation.tsx
const { preload } = useRoutePreload();

<MenuItem
  onMouseEnter={() => preload('dashboard')}
  onClick={() => navigate('/dashboard')}
>
  Dashboard
</MenuItem>
```

#### 3.3 Breadcrumbs Dinámicos

```typescript
// src/hooks/useBreadcrumbs.ts
export const useBreadcrumbs = () => {
  const location = useLocation();
  const { t } = useTranslation();

  const breadcrumbs = useMemo(() => {
    const paths = location.pathname.split('/').filter(Boolean);
    return paths.map((path, index) => ({
      label: t(`breadcrumbs.${path}`),
      href: `/${paths.slice(0, index + 1).join('/')}`,
    }));
  }, [location.pathname, t]);

  return breadcrumbs;
};
```

**Entregables Fase 3:**

- ✅ Code splitting optimizado
- ✅ Route preloading implementado
- ✅ Breadcrumbs dinámicos
- ✅ Lighthouse score >90
- ✅ Bundle size reducido 30%

---

### 📅 FASE 4: TESTING COMPREHENSIVO (2-3 semanas)

**Objetivo:** Alcanzar 80%+ de cobertura de tests

#### 4.1 Tests Unitarios (Semana 1)

**Prioridades:**

1. **Stores (Zustand)**
   - authStore.test.ts
   - preferencesStore.test.ts
   - analysisStore.test.ts

2. **Hooks personalizados**
   - useAuth.test.ts
   - usePreferences.test.ts
   - useAnalysis.test.ts

3. **Servicios API**
   - gatewayClient.test.ts
   - authService.test.ts
   - preferencesService.test.ts

**Ejemplo de test:**

```typescript
// src/store/__tests__/authStore.test.ts
describe('authStore', () => {
  beforeEach(() => {
    useAuthStore.getState().clearSession();
  });

  it('should login user successfully', async () => {
    // Arrange
    const mockUser = { id: 1, email: 'test@test.com' };
    vi.mocked(authService.login).mockResolvedValue({
      success: true,
      data: { user: mockUser, token: 'mock-token' },
    });

    // Act
    const result = await useAuthStore.getState().login('test@test.com', 'password');

    // Assert
    expect(result).toBe(true);
    expect(useAuthStore.getState().user).toEqual(mockUser);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
  });

  it('should handle failed login', async () => {
    // Test error handling
  });
});
```

#### 4.2 Tests de Integración (Semana 2)

**Flujos a testear:**

1. **Flujo de autenticación completo**

```typescript
// src/__tests__/integration/auth-flow.test.tsx
describe('Auth Flow Integration', () => {
  it('should complete login → load preferences → navigate to dashboard', async () => {
    // Setup
    const { user } = renderWithProviders(<App />);

    // Login
    await user.type(screen.getByLabelText(/email/i), 'test@test.com');
    await user.type(screen.getByLabelText(/password/i), 'password');
    await user.click(screen.getByRole('button', { name: /login/i }));

    // Verify preferences loaded
    await waitFor(() => {
      expect(screen.getByText(/dashboard/i)).toBeInTheDocument();
    });

    // Verify user preferences applied
    expect(preferenceManager.loadPreferences).toHaveBeenCalled();
  });
});
```

2. **Flujo de análisis**
3. **Flujo de cambio de preferencias**
4. **Flujo de generación de reportes**

#### 4.3 Tests E2E (Semana 3)

**Playwright specs:**

```typescript
// e2e/complete-user-journey.spec.ts
test.describe('Complete User Journey', () => {
  test('user can login, analyze, view results, and logout', async ({ page }) => {
    // 1. Login
    await page.goto('/login');
    await page.fill('[name="email"]', 'test@test.com');
    await page.fill('[name="password"]', 'password');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/dashboard');

    // 2. Navigate to analysis
    await page.click('text=New Analysis');
    await page.fill('[name="url"]', 'https://example.com');
    await page.selectOption('[name="tool"]', 'axe-core');
    await page.click('button:has-text("Analyze")');

    // 3. Wait for results
    await expect(page.locator('.results-table')).toBeVisible({ timeout: 30000 });

    // 4. Verify results displayed
    await expect(page.locator('.violations-count')).toContainText(/\d+/);

    // 5. Change language
    await page.click('[data-testid="language-selector"]');
    await page.click('text=English');
    await expect(page.locator('h1')).toContainText(/Analysis Results/);

    // 6. Logout
    await page.click('[data-testid="user-menu"]');
    await page.click('text=Logout');
    await expect(page).toHaveURL('/login');
  });

  test('accessibility checks', async ({ page }) => {
    await page.goto('/');
    const accessibilityScanResults = await new AxeBuilder({ page }).analyze();
    expect(accessibilityScanResults.violations).toEqual([]);
  });
});
```

**Entregables Fase 4:**

- ✅ 80%+ cobertura de código
- ✅ 100% de stores y hooks testeados
- ✅ Flujos críticos cubiertos por E2E
- ✅ CI ejecutando todos los tests
- ✅ Reporte de cobertura en PR

---

### 📅 FASE 5: DOCUMENTACIÓN Y OPTIMIZACIÓN FINAL (1 semana)

**Objetivo:** Documentar todo y optimizar performance

#### 5.1 Documentación Completa

**Documentos a crear:**

```
docs/
├── architecture/
│   ├── FRONTEND-ARCHITECTURE.md     # Arquitectura del frontend
│   ├── STATE-MANAGEMENT.md          # Gestión de estado (Zustand + React Query)
│   ├── ROUTING.md                   # Sistema de rutas
│   └── API-INTEGRATION.md           # Integración con gateway
├── guides/
│   ├── GETTING-STARTED.md           # Guía de inicio rápido
│   ├── DEVELOPMENT.md               # Guía de desarrollo
│   ├── TESTING.md                   # Guía de testing
│   └── DEPLOYMENT.md                # Guía de despliegue
├── api/
│   ├── GATEWAY-USAGE.md             # Uso del gateway
│   ├── AUTHENTICATION.md            # Sistema de autenticación
│   └── PREFERENCES.md               # Sistema de preferencias
└── components/
    ├── HEADER.md                    # Documentación del Header
    ├── LAYOUT.md                    # Sistema de layout
    └── FORMS.md                     # Componentes de formularios
```

#### 5.2 Optimización de Performance

**Checklist:**

- [ ] Implementar React.lazy para todos los componentes pesados
- [ ] Memoizar componentes con React.memo
- [ ] Usar useMemo/useCallback en renders pesados
- [ ] Optimizar imágenes (WebP, lazy loading)
- [ ] Implementar virtual scrolling en listas grandes
- [ ] Configurar service worker para PWA
- [ ] Habilitar compression (gzip/brotli)
- [ ] Optimizar bundle size (tree shaking)

**Métricas objetivo:**

| Métrica                | Actual | Objetivo | Estado |
| ---------------------- | ------ | -------- | ------ |
| First Contentful Paint | ?      | <1.5s    | 🔄     |
| Time to Interactive    | ?      | <3.5s    | 🔄     |
| Total Bundle Size      | ?      | <500KB   | 🔄     |
| Lighthouse Score       | ?      | >90      | 🔄     |
| Test Coverage          | ~30%   | >80%     | 🔄     |

#### 5.3 Auditoría de Seguridad

**Tareas:**

- [ ] Validar todas las entradas del usuario
- [ ] Implementar Content Security Policy (CSP)
- [ ] Configurar CORS correctamente
- [ ] Asegurar tokens en httpOnly cookies
- [ ] Sanitizar datos antes de renderizar
- [ ] Implementar rate limiting
- [ ] Agregar CSRF protection

**Entregables Fase 5:**

- ✅ Documentación completa
- ✅ Performance optimizado
- ✅ Auditoría de seguridad pasada
- ✅ PWA funcional (opcional)

---

### 📅 FASE 6: PRUEBAS DE CARGA Y PRODUCCIÓN (1 semana)

**Objetivo:** Validar sistema en condiciones reales

#### 6.1 Load Testing

**K6 scenarios:**

```javascript
// src/__tests__/load/frontend-load.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 100 }, // Ramp up
    { duration: '5m', target: 100 }, // Stay at 100 users
    { duration: '2m', target: 200 }, // Spike
    { duration: '5m', target: 200 }, // Stay at spike
    { duration: '2m', target: 0 }, // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% requests < 500ms
    http_req_failed: ['rate<0.01'], // < 1% errors
  },
};

export default function () {
  // Simulate user journey
  const responses = http.batch([
    ['GET', 'http://localhost:3000/'],
    ['GET', 'http://localhost:3000/login'],
  ]);

  check(responses[0], {
    'status is 200': r => r.status === 200,
  });

  sleep(1);
}
```

#### 6.2 Staging Environment

**Configuración:**

```yaml
# docker-compose.staging.yml
version: '3.8'

services:
  accessibility-ui-staging:
    image: accessibility-ui:staging
    environment:
      - VITE_API_BASE_URL=https://staging-gateway.company.com/api
      - VITE_GATEWAY_URL=https://staging-gateway.company.com
      - VITE_ENABLE_DEVTOOLS=false
      - VITE_ENABLE_ANALYTICS=true
    ports:
      - '3001:80'
    restart: always
    healthcheck:
      test: ['CMD', 'curl', '-f', 'http://localhost/health']
      interval: 30s
      timeout: 10s
      retries: 3
```

#### 6.3 Monitoreo

**Herramientas:**

1. **Sentry** - Error tracking
2. **Google Analytics** - User behavior
3. **Datadog/New Relic** - APM
4. **Lighthouse CI** - Performance monitoring

**Entregables Fase 6:**

- ✅ Load tests ejecutándose en CI
- ✅ Staging environment funcional
- ✅ Monitoreo configurado
- ✅ Dashboard de métricas

---

## 5. PLAN DE IMPLEMENTACIÓN DETALLADO

### 5.1 Orden de Ejecución Recomendado

```mermaid
gantt
    title Plan de Implementación - Accessibility UI
    dateFormat  YYYY-MM-DD
    section Fase 0
    Preparación y Estabilización    :f0, 2025-11-08, 14d

    section Fase 1
    Config Gateway Client          :f1_1, after f0, 7d
    Migrar Servicios              :f1_2, after f1_1, 7d
    Testing Integración           :f1_3, after f1_2, 7d

    section Fase 2
    Refactor Header/Footer        :f2_1, after f1_3, 7d
    Sistema Preferencias          :f2_2, after f2_1, 7d

    section Fase 3
    Rutas y Navegación           :f3, after f2_2, 7d

    section Fase 4
    Tests Unitarios              :f4_1, after f3, 7d
    Tests Integración            :f4_2, after f4_1, 7d
    Tests E2E                    :f4_3, after f4_2, 7d

    section Fase 5
    Documentación                :f5, after f4_3, 7d

    section Fase 6
    Load Testing y Producción    :f6, after f5, 7d
```

### 5.2 Prioridades y Dependencias

**CRÍTICO (Empezar YA):**

1. ✅ Fase 1.1 - Gateway Client (sin esto, nada funciona)
2. ✅ Fase 1.2 - authService (login es lo primero)
3. ✅ Fase 1.2 - preferencesService (crítico para UX)

**ALTA PRIORIDAD (Semana 2-3):** 4. ✅ Fase 1.2 - analysisService (core del negocio) 5. ✅ Fase 2.1 - Refactor Header/Footer 6. ✅ Fase 2.2 - PreferenceManager

**MEDIA PRIORIDAD (Semana 4-5):** 7. ✅ Fase 3 - Rutas y navegación 8. ✅ Fase 4.1-4.2 - Tests unitarios e integración 9. ✅ Fase 1.2 - Resto de servicios (reports, users, history)

**BAJA PRIORIDAD (Semana 6+):** 10. ✅ Fase 4.3 - Tests E2E 11. ✅ Fase 5 - Documentación y optimización 12. ✅ Fase 6 - Load testing

### 5.3 Checklist Diario

**Día 1-2: Setup Gateway**

- [ ] Crear `gatewayClient.ts`
- [ ] Configurar interceptors
- [ ] Tests unitarios básicos
- [ ] Documentar uso

**Día 3-5: AuthService**

- [ ] Implementar authService con gateway
- [ ] Integrar con authStore
- [ ] Refactor useAuth hook
- [ ] Tests de autenticación

**Día 6-7: PreferencesService**

- [ ] Migrar a gateway
- [ ] Tests de sincronización
- [ ] Verificar flujo usuario autenticado/no autenticado

**Día 8-10: AnalysisService**

- [ ] Migrar a gateway
- [ ] Integrar con analysisStore
- [ ] Tests de flujo completo
- [ ] Verificar resultados en UI

**Día 11-14: Resto de servicios**

- [ ] usersService
- [ ] reportsService
- [ ] resultsService
- [ ] historyService

### 5.4 Criterios de Aceptación por Fase

#### Fase 1: Integración Gateway

- ✅ Todos los servicios usan gatewayClient
- ✅ Login funciona con backend real
- ✅ Preferencias se cargan del backend
- ✅ Análisis se envían al gateway
- ✅ Tests de integración pasan
- ✅ No hay datos mockeados en producción

#### Fase 2: Optimización Layout

- ✅ Header < 300 líneas totales
- ✅ PreferenceManager funciona
- ✅ Un solo lugar de actualización de preferencias
- ✅ Usuarios no autenticados mantienen preferencias
- ✅ Tests de PreferenceManager pasan

#### Fase 3: Navegación

- ✅ Code splitting optimizado
- ✅ Bundle size reducido 30%
- ✅ Lighthouse score > 90
- ✅ Route preloading funciona

#### Fase 4: Testing

- ✅ Cobertura > 80%
- ✅ 100% de stores testeados
- ✅ Flujos críticos E2E pasan
- ✅ CI verde

#### Fase 5: Documentación

- ✅ Todos los docs creados
- ✅ API documentada
- ✅ Guías de desarrollo completas

#### Fase 6: Producción

- ✅ Load tests pasan
- ✅ Staging funcional
- ✅ Monitoreo configurado
- ✅ Listo para deploy

---

## 6. ESTIMACIONES Y RECURSOS

### 6.1 Tiempo Total Estimado

| Fase      | Duración          | Días hábiles   | FTE              |
| --------- | ----------------- | -------------- | ---------------- |
| Fase 0    | 1-2 semanas       | 7-10 días      | 1.0              |
| Fase 1    | 2-3 semanas       | 12-15 días     | 1.5              |
| Fase 2    | 2 semanas         | 10 días        | 1.0              |
| Fase 3    | 1 semana          | 5 días         | 1.0              |
| Fase 4    | 2-3 semanas       | 12-15 días     | 1.5              |
| Fase 5    | 1 semana          | 5 días         | 1.0              |
| Fase 6    | 1 semana          | 5 días         | 1.0              |
| **TOTAL** | **10-13 semanas** | **56-65 días** | **1.2 promedio** |

**Estimación final:** 2.5 - 3 meses con 1 desarrollador full-time

### 6.2 Distribución de Esfuerzo

```
Integración Backend:    35% (23 días)
Testing:               25% (16 días)
Refactorización:       20% (13 días)
Documentación:         10% (7 días)
Optimización:          10% (7 días)
```

### 6.3 Recursos Necesarios

**Humanos:**

- 1 Frontend Developer Senior (full-time)
- 1 Backend Developer (part-time, soporte)
- 1 QA Engineer (part-time, para testing)

**Técnicos:**

- Acceso a ambientes de desarrollo
- Acceso a gateway y microservicios
- Herramientas de monitoreo
- CI/CD configurado

### 6.4 Riesgos y Mitigaciones

| Riesgo                            | Probabilidad | Impacto | Mitigación                             |
| --------------------------------- | ------------ | ------- | -------------------------------------- |
| Gateway no funciona correctamente | Media        | Alto    | Tests exhaustivos, ambiente de staging |
| Autenticación con problemas       | Media        | Alto    | Implementar fallback, tests robustos   |
| Performance degradado             | Baja         | Medio   | Monitoreo continuo, load tests         |
| Tests toman mucho tiempo          | Alta         | Bajo    | Paralelizar, CI optimizado             |
| Preferencias no sincronizan       | Media        | Medio   | Event sourcing, logs detallados        |

---

## 📝 NOTAS FINALES

### Puntos Clave

1. **NO empezar con testing** - Primero integrar backend
2. **Fase 1 es CRÍTICA** - Sin gateway funcionando, todo lo demás es inútil
3. **PreferenceManager es clave para UX** - Usuarios esperan que preferencias persistan
4. **No sobre-optimizar prematuramente** - Performance viene después de funcionalidad

### Próximos Pasos Inmediatos

1. ✅ Revisar y aprobar este documento
2. ✅ Confirmar disponibilidad del gateway
3. ✅ Obtener credenciales y endpoints
4. ✅ Crear branch `feature/gateway-integration`
5. ✅ Empezar con Fase 0 - Documentar endpoints

---

**Documento creado:** 7 de noviembre de 2025  
**Última actualización:** 7 de noviembre de 2025  
**Estado:** DRAFT - Pendiente revisión  
**Versión:** 1.0.0
