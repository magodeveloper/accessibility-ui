# ♿ Accessibility UI

> **Aplicación web moderna y profesional para análisis y mejora de accesibilidad web con sistema de testing comprehensivo, pipeline CI/CD automatizado y monitoreo de performance en tiempo real**

<div align="center">

[![React](https://img.shields.io/badge/React-19.1.1-61dafb.svg?style=for-the-badge&logo=react)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-3178c6.svg?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Material-UI](https://img.shields.io/badge/MUI-7.3.1-007fff.svg?style=for-the-badge&logo=mui)](https://mui.com/)
[![Vite](https://img.shields.io/badge/Vite-7.1.4-646CFF.svg?style=for-the-badge&logo=vite)](https://vitejs.dev/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg?style=for-the-badge&logo=docker)](https://docker.com/)
[![K6](https://img.shields.io/badge/K6-Load_Testing-7D64FF.svg?style=for-the-badge&logo=k6)](https://k6.io/)

[![CI/CD](https://img.shields.io/badge/CI/CD-Performance_Gates-brightgreen.svg?style=flat-square)](https://github.com/magodeveloper/accessibility-ui)
[![Tests](https://img.shields.io/badge/Tests-Comprehensive-brightgreen.svg?style=flat-square)](https://github.com/magodeveloper/accessibility-ui)
[![Coverage](https://img.shields.io/badge/Coverage-85%25-orange.svg?style=flat-square)](https://github.com/magodeveloper/accessibility-ui)
[![Performance](https://img.shields.io/badge/P95-<100ms-green.svg?style=flat-square)](https://github.com/magodeveloper/accessibility-ui)
[![Bundle Size](https://img.shields.io/badge/Bundle-<500KB-success.svg?style=flat-square)](https://github.com/magodeveloper/accessibility-ui)
[![License](https://img.shields.io/badge/License-Private-red.svg?style=flat-square)]()

</div>

---

## 🎯 **Características Principales**

### ♿ **Análisis de Accesibilidad Avanzado**

- 🔧 **WCAG 2.0/2.1/2.2**: Cumplimiento completo con estándares internacionales
- 🎯 **Análisis Multi-nivel**: Verificación A, AA, AAA con criterios específicos
- ⚡ **Análisis en Tiempo Real**: Feedback instantáneo durante desarrollo
- 🌐 **Detección Automática**: Identificación de barreras de accesibilidad

### 🏗️ **Arquitectura Moderna y Escalable**

- ⚛️ **React 19.1.1**: Latest features con Server Components
- 📝 **TypeScript 5.9.2**: Type safety y developer experience mejorada
- 🎨 **Material-UI 7.3.1**: Design system profesional y accesible
- ⚡ **Vite 7.1.4**: Build system ultra-rápido con HMR optimizado

### 🚀 **Sistema CI/CD con Performance Gates**

- 🛡️ **Quality Gates**: Tests unitarios, integración, type-check, lint
- ⚡ **Performance Gates**: Load testing K6, Core Web Vitals, bundle size
- 🔒 **Security Gates**: Dependency audit, CodeQL analysis, vulnerability scanning
- ♿ **Accessibility Gates**: WCAG compliance testing automatizado

### 🧪 **Testing Ecosystem Comprehensivo**

- 📊 **Testing Pyramid**: Estrategia testing balanceada con múltiples niveles
- 🔥 **Load Testing**: K6 con thresholds optimizados para performance
- 🎭 **E2E Testing**: Playwright multi-browser con móviles
- ♿ **A11y Testing**: axe-core integration con automated auditing

### 📊 **Performance & Monitoring**

- ⚡ **Ultra Performance**: Response times optimizados y monitoreados
- 📦 **Bundle Optimization**: < 500KB total, tree-shaking automático
- 💡 **Lighthouse CI**: Core Web Vitals monitoring continuo
- 📈 **Real-time Metrics**: Performance budgets con alerting automático

---

## 📊 **Índice de Navegación**

<div align="center">

| 🏗️ [Arquitectura](#-arquitectura-del-sistema) |      🚀 [Inicio Rápido](#-inicio-rápido)       |   ⚙️ [Configuración](#-configuración-avanzada)   | 🧪 [Testing](#-sistema-de-testing-comprehensivo)  |
| :-------------------------------------------: | :--------------------------------------------: | :----------------------------------------------: | :-----------------------------------------------: |
|   🐳 [Docker](#-docker-y-containerización)    |  📊 [Performance](#-performance-y-monitoring)  |     🔒 [Seguridad](#-seguridad-y-compliance)     | 🚀 [CI/CD](#-pipeline-cicd-con-performance-gates) |
|   🛠️ [Gestión](#-scripts-de-automatización)   | 🤝 [Contribución](#-contribución-y-desarrollo) | 📚 [Referencias](#-referencias-y-enlaces-útiles) |        📞 [Soporte](#-soporte-y-contacto)         |

</div>

---

## 📁 **Estructura del Proyecto**

```
🏗️ accessibility-ui/                           # Frontend React con TypeScript
├── 📂 public/                                  # Assets estáticos públicos
│   ├── 🖼️  logo.svg                          # Logo principal
│   └── 📄 manifest.json                       # PWA manifest
├── 📂 src/                                     # Código fuente TypeScript/React
│   ├── 📂 components/                          # Componentes React reutilizables
│   │   ├── 🎨 common/                         # Componentes base (Button, Input, etc.)
│   │   ├── 📊 charts/                         # Componentes de gráficos
│   │   ├── 🎛️  forms/                         # Formularios especializados
│   │   └── 🔍 analysis/                       # Componentes análisis accesibilidad
│   ├── 📂 pages/                               # Páginas principales de la app
│   │   ├── 🏠 HomePage.tsx                    # Dashboard principal
│   │   ├── 🔍 AnalysisPage.tsx                # Análisis de accesibilidad
│   │   ├── 📊 ReportsPage.tsx                 # Reportes y métricas
│   │   └── ⚙️  SettingsPage.tsx               # Configuración usuario
│   ├── 📂 hooks/                               # Custom React hooks
│   │   ├── 🔄 useAccessibilityAnalysis.ts     # Hook análisis accesibilidad
│   │   ├── 📊 usePerformanceMetrics.ts        # Hook métricas performance
│   │   └── 🌐 useLocalization.ts              # Hook internacionalización
│   ├── 📂 store/                               # Estado global (Zustand)
│   │   ├── 🏪 useAppStore.ts                  # Store principal aplicación
│   │   ├── 👤 useUserStore.ts                 # Store gestión usuarios
│   │   └── ⚙️  usePreferencesStore.ts         # Store preferencias usuario
│   ├── 📂 features/                            # Módulos de funcionalidades
│   │   ├── 🔍 accessibility/                  # Feature análisis accesibilidad
│   │   ├── 📊 reporting/                      # Feature generación reportes
│   │   ├── 👤 user-management/                # Feature gestión usuarios
│   │   └── ⚙️  settings/                      # Feature configuraciones
│   ├── 📂 api/                                 # Servicios API y utilidades
│   │   ├── 🌐 client.ts                       # Cliente API principal
│   │   ├── 🔍 analysis.api.ts                 # API análisis accesibilidad
│   │   └── 📊 reporting.api.ts                # API generación reportes
│   ├── 📂 utils/                               # Utilidades y helpers
│   │   ├── 🎯 accessibility.utils.ts          # Utilidades accesibilidad
│   │   ├── 📊 performance.utils.ts            # Utilidades performance
│   │   └── 🔧 validation.utils.ts             # Utilidades validación
│   ├── 📂 types/                               # Definiciones TypeScript
│   │   ├── 📋 api.types.ts                    # Types para API responses
│   │   ├── ♿ accessibility.types.ts           # Types análisis accesibilidad
│   │   └── 👤 user.types.ts                   # Types gestión usuarios
│   ├── 📂 contexts/                            # React contexts
│   │   ├── 🎨 ThemeContext.tsx                # Context tema y UI
│   │   ├── 🌐 LanguageContext.tsx             # Context internacionalización
│   │   └── 👤 AuthContext.tsx                 # Context autenticación
│   ├── 📂 providers/                           # React providers
│   │   ├── 🎨 ThemeProvider.tsx               # Provider tema
│   │   ├── 🌐 I18nProvider.tsx                # Provider i18n
│   │   └── 📊 QueryProvider.tsx               # Provider React Query
│   ├── 📂 routes/                              # Configuración routing
│   │   ├── 🛣️  AppRouter.tsx                  # Router principal
│   │   ├── 🔒 ProtectedRoute.tsx              # Rutas protegidas
│   │   └── 📱 RouteConfig.ts                  # Configuración rutas
│   ├── 📂 i18n/                                # Internacionalización (i18n)
│   │   ├── 🌐 locales/                        # Archivos de traducción
│   │   │   ├── 🇪🇸 es.json                   # Localización español
│   │   │   └── 🇺🇸 en.json                   # Localización inglés
│   │   └── ⚙️  config.ts                      # Configuración i18n
│   ├── 📂 styles/                              # Estilos globales
│   │   ├── 🎨 global.css                     # Estilos globales
│   │   ├── 🎨 theme.ts                       # Configuración tema MUI
│   │   └── 🎨 variables.css                  # Variables CSS
│   ├── 📂 assets/                              # Assets estáticos
│   │   ├── 🖼️  images/                        # Imágenes
│   │   ├── 🎨 icons/                          # Iconos SVG
│   │   └── 📄 fonts/                          # Fuentes tipográficas
│   ├── 📂 data/                                # Datos mock y constantes
│   │   ├── 📊 mock-data.ts                    # Datos de prueba
│   │   └── 📋 constants.ts                    # Constantes aplicación
│   └── 📂 __tests__/                           # Suite completa de testing
│       ├── 📂 unit/                            # Tests unitarios
│       ├── 📂 integration/                     # Tests integración
│       ├── 📂 e2e/                             # Tests End-to-End
│       ├── 📂 load/                            # Load testing con K6
│       ├── 📂 mocks/                           # Mocks y test data
│       └── 📂 utils/                           # Utilidades testing
├── 📂 .github/                                 # GitHub Actions workflows
│   ├── 📂 workflows/                           # CI/CD automatizado
│   │   ├── 🚀 ci-cd-performance.yml           # Pipeline principal con gates
│   │   ├── 📊 load-testing-schedule.yml       # Load testing programado
│   │   ├── 🎯 performance-budget.yml          # Performance budget monitor
│   │   ├── 🏗️  ci.yml                         # Pipeline CI básico
│   │   ├── 🐳 docker.yml                      # Pipeline Docker
│   │   ├── 📦 dependencies.yml                # Dependencias check
│   │   └── 🚀 release.yml                     # Release automation
│   ├── 📋 pull_request_template.md            # Template PRs
│   └── 👥 CODEOWNERS                          # Code owners
├── 📂 e2e/                                     # Tests E2E externos
├── 📂 dist/                                    # Build output
├── ⚙️  vitest.config.ts                       # Configuración Vitest
├── ⚙️  vitest.unit.config.ts                  # Config tests unitarios
├── ⚙️  vitest.integration.config.ts           # Config tests integración
├── 🎭 playwright.config.ts                    # Configuración Playwright E2E
├── 📦 bundlesize.config.json                  # Config monitoreo bundle
├── 💡 lighthouserc.json                       # Config Lighthouse CI
├── 💡 lighthouse.config.js                    # Config Lighthouse
├── 🔧 eslint.config.js                        # Configuración ESLint
├── 🎨 prettier.config.js                      # Configuración Prettier
├── 📝 tsconfig.json                           # Configuración TypeScript principal
├── 📝 tsconfig.app.json                       # Config TS para app
├── 📝 tsconfig.node.json                      # Config TS para Node
├── 📝 tsconfig.test.json                      # Config TS para tests
├── ⚡ vite.config.ts                          # Configuración Vite
├── 🐳 Dockerfile                              # Imagen Docker optimizada
├── 🔧 docker-compose.yml                      # Compose producción
├── 🔧 docker-compose.dev.yml                  # Compose desarrollo
├── 🚫 .dockerignore                           # Docker ignore
├── 🚫 .gitignore                              # Git ignore
├── 🔍 .hintrc                                 # Webhint config
├── 📦 package.json                            # Dependencias y scripts
├── 📦 package-lock.json                       # Lock dependencies
├── 📄 index.html                              # Entry point HTML
├── 📂 scripts/                                 # Scripts automatización
│   ├── ⚙️  manage-ui.ps1                     # Gestión Docker UI
│   ├── 🌐 manage-network.ps1                 # Gestión red Docker
│   └── 🏗️  accessibility-master.ps1          # Orquestación ecosistema
├── 🌐 network-config.env                      # Config red Docker
├── 📊 .codecov.yml                            # Config Codecov
├── 🌐 .env                                    # Variables entorno
├── 🌐 .env.development                        # Variables desarrollo
├── 🌐 .env.production                         # Variables producción
└── 📋 README.md                               # Documentación principal
```

---

## 🚀 **Inicio Rápido**

### 📋 **Prerrequisitos**

```bash
# Verificar versiones requeridas
node --version    # ≥ 22.0.0
npm --version     # ≥ 10.0.0
docker --version  # ≥ 20.0.0 (opcional)
k6 version        # ≥ 0.57.0 (para load testing)
```

### ⚡ **Instalación Rápida**

```bash
# 1. Clonar repositorio
git clone https://github.com/magodeveloper/accessibility-ui.git
cd accessibility-ui

# 2. Instalar dependencias
npm ci

# 3. Configurar variables de entorno
cp .env .env.local
# Editar .env.local con tu configuración

# 4. Iniciar en modo desarrollo
npm run dev
# 🚀 Aplicación disponible en http://localhost:5173
```

### 🧪 **Verificación de Instalación**

```bash
# Ejecutar suite completa de tests
npm run ci:all

# Verificar quality gates
npm run ci:quality      # Type-check + Lint + Unit + Integration

# Verificar performance gates
npm run ci:performance  # Performance + A11y + Bundle size

# Ejecutar load testing (requiere K6)
npm run ci:load        # Frontend load testing
```

---

## 🐳 **Docker y Containerización**

### 🏗️ **Imagen Multi-stage Optimizada**

```dockerfile
# Build optimizado con cache layers
FROM node:22-alpine AS builder
# Producción ultra-ligera con nginx
FROM nginx:alpine AS production
```

### 🚀 **Comandos Docker Principales**

```bash
# Desarrollo con hot-reload
npm run docker:dev

# Producción optimizada
npm run docker:prod

# Gestión completa del ecosistema
npm run ecosystem:setup    # Setup red + servicios
npm run ecosystem:start    # Iniciar todo el stack
npm run ecosystem:stop     # Detener servicios

# Comandos específicos
npm run docker:build       # Build imagen
npm run docker:logs        # Ver logs
npm run docker:health      # Health check
npm run docker:clean       # Limpieza completa
```

### 🌐 **Red Docker Automática**

```yaml
# Configuración automática de red compartida
networks:
  accessibility-network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.0.0/16
```

---

## 🧪 **Sistema de Testing Comprehensivo**

### 📊 **Testing Pyramid Implementada**

```
         🎭 E2E Tests (5-10%)
      ┌─────────────────────────┐
      │   Playwright Tests      │  ← Flujos críticos usuario
      │   ✅ Authentication     │
      │   ✅ Analysis flow      │
      │   ✅ Accessibility      │
      └─────────────────────────┘
              ↑
    🔗 Integration Tests (20-30%)
  ┌───────────────────────────────┐
  │  Vitest + Testing Library     │  ← Componentes + API
  │  ✅ Component integration     │
  │  ✅ API integration           │
  │  ✅ User flows                │
  └───────────────────────────────┘
              ↑
      🧪 Unit Tests (60-70%)
┌─────────────────────────────────────┐
│    Vitest + Testing Library        │  ← Componentes individuales
│    ✅ Component tests              │
│    ✅ Hook tests                   │
│    ✅ Utility functions            │
└─────────────────────────────────────┘
```

### 🔥 **Load Testing con K6**

**Scripts de Load Testing**:

```bash
# Frontend load testing
npm run test:load:frontend

# API load testing
npm run test:load:api

# Load testing completo
npm run test:load
```

**Performance Thresholds**:

```javascript
export let thresholds = {
  http_req_duration: ['p(95)<100'], // P95 < 100ms
  http_req_failed: ['rate<0.02'], // Error rate < 2%
  checks: ['rate>0.98'], // 98% checks pass
};
```

### ♿ **Accessibility Testing Automatizado**

```typescript
// Integración axe-core con Playwright
await expect(page).toBeAccessible({
  standard: 'WCAG21AA',
  rules: {
    'color-contrast': 'error',
    'keyboard-navigation': 'error',
  },
});
```

### 📊 **Coverage y Quality Gates**

```bash
# Configuración de cobertura (vitest.config.ts)
coverage: {
  thresholds: {
    statements: 85,
    branches: 85,
    functions: 85,
    lines: 85
  }
}
```

---

## 🚀 **Pipeline CI/CD con Performance Gates**

### 🛡️ **Workflows Implementados**

#### 1. **🚀 CI/CD Principal** (`ci-cd-performance.yml`)

```mermaid
graph LR
    A[Quality Gates] --> B[Performance Gates]
    B --> C[Load Testing]
    C --> D[Security Analysis]
    D --> E[Deploy]
    E --> F[Post-Deploy Monitoring]
```

#### 2. **📊 Load Testing Schedule** (`load-testing-schedule.yml`)

- **Trigger**: Cada hora en horario laboral (9 AM - 6 PM UTC, Lun-Vie)
- **Manual**: Workflow dispatch con parámetros configurables

#### 3. **🎯 Performance Budget** (`performance-budget.yml`)

- **Lighthouse CI**: Análisis automático en PRs
- **Bundle Size**: Monitoreo continuo
- **Core Web Vitals**: Validación automática

#### 4. **🏗️ CI Básico** (`ci.yml`)

- Tests básicos y build verification

#### 5. **🐳 Docker Pipeline** (`docker.yml`)

- Build y test de imágenes Docker

#### 6. **📦 Dependencies** (`dependencies.yml`)

- Análisis de dependencias y security audit

#### 7. **🚀 Release** (`release.yml`)

- Automatización de releases

### 📊 **Performance Budget Monitor**

**Presupuestos Implementados**:

```json
{
  "First Contentful Paint": "1.5s",
  "Largest Contentful Paint": "2.5s",
  "Cumulative Layout Shift": "0.1",
  "Total Blocking Time": "200ms",
  "Bundle Size": "500KB",
  "JS Bundle Size": "200KB"
}
```

---

## 📊 **Performance y Monitoring**

### ⚡ **Métricas de Performance**

```bash
🏆 Performance Targets:
   ✅ P95 Response Time: <100ms
   ✅ Bundle Size: <500KB
   ✅ Core Web Vitals: Excellent ratings
   ✅ Lighthouse Score: 95+ (Performance)
   ✅ Error Rate: <2%
   ✅ Load Testing: K6 validation
```

### 💡 **Lighthouse CI Integration**

```bash
# Análisis automático en cada PR/push
npm run test:lighthouse

# Configuración lighthouserc.json
{
  "collect": {
    "numberOfRuns": 3,
    "settings": {
      "preset": "desktop"
    }
  },
  "assert": {
    "assertions": {
      "categories:performance": [">=95"],
      "categories:accessibility": [">=95"],
      "categories:best-practices": [">=90"],
      "categories:seo": [">=90"]
    }
  }
}
```

### 📦 **Bundle Analysis Automático**

```bash
# Monitoreo continuo de bundle size
npm run test:bundle

# Configuración bundlesize.config.json automatizada
```

---

## 🔒 **Seguridad y Compliance**

### 🛡️ **Security Gates Implementados**

1. **Dependency Auditing**:

   ```bash
   npm audit --audit-level high
   # Workflow: dependencies.yml
   ```

2. **Code Security Analysis**:
   - ESLint security rules
   - TypeScript strict mode
   - Security headers

3. **Container Security**:
   - Minimal Docker images
   - Non-root user
   - Security scanning

### ♿ **WCAG Compliance Automático**

```typescript
// Tests automáticos WCAG 2.1 AA
import { injectAxe, checkA11y } from 'axe-playwright';

test('accessibility compliance', async ({ page }) => {
  await injectAxe(page);
  await checkA11y(page, null, {
    detailedReport: true,
    detailedReportOptions: { html: true },
  });
});
```

---

## ⚙️ **Configuración Avanzada**

### 🛠️ **Scripts NPM Disponibles**

```json
{
  "scripts": {
    // Desarrollo
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "format": "prettier --write .",

    // Testing
    "test": "vitest",
    "test:unit": "vitest run --config vitest.unit.config.ts",
    "test:integration": "vitest run --config vitest.integration.config.ts",
    "test:coverage": "vitest run --coverage",
    "test:ui": "vitest --ui",
    "test:e2e": "playwright test",
    "test:e2e:headed": "playwright test --headed",
    "test:e2e:debug": "playwright test --debug",
    "test:a11y": "playwright test --grep accessibility",
    "test:performance": "playwright test --grep performance",

    // Load Testing (K6)
    "test:load": "k6 run src/__tests__/load/load-test.js",
    "test:load:frontend": "k6 run src/__tests__/load/frontend-load.js",
    "test:load:api": "k6 run src/__tests__/load/api-load.js",

    // CI/CD Pipelines
    "ci:quality": "npm run type-check && npm run lint && npm run test:unit && npm run test:integration",
    "ci:performance": "npm run test:performance && npm run test:a11y && npm run test:bundle",
    "ci:load": "npm run test:load:frontend",
    "ci:all": "npm run ci:quality && npm run build && npm run ci:performance && npm run test:e2e",
    "ci:check": "npm run type-check && npm run lint && npm run test:run",
    "ci:coverage": "npm run test:coverage && npm run build",
    "ci:docker": "npm run docker:build && npm run docker:health",

    // Calidad de Código
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "type-check": "tsc --noEmit",
    "test:bundle": "bundlesize",

    // Docker
    "docker:build": "pwsh manage-ui.ps1 build",
    "docker:dev": "pwsh manage-ui.ps1 dev",
    "docker:dev:detached": "pwsh manage-ui.ps1 dev -Detached",
    "docker:prod": "pwsh manage-ui.ps1 prod",
    "docker:prod:detached": "pwsh manage-ui.ps1 prod -Detached",
    "docker:stop": "pwsh manage-ui.ps1 stop",
    "docker:clean": "pwsh manage-ui.ps1 clean -Force",
    "docker:logs": "pwsh manage-ui.ps1 logs",
    "docker:health": "pwsh manage-ui.ps1 health",

    // Red Docker
    "network:setup": "pwsh manage-network.ps1 create",
    "network:remove": "pwsh manage-network.ps1 remove",
    "network:inspect": "pwsh manage-network.ps1 inspect",
    "network:test": "pwsh manage-network.ps1 test",

    // Ecosistema
    "ecosystem:setup": "pwsh accessibility-master.ps1 setup",
    "ecosystem:start": "pwsh accessibility-master.ps1 start -Environment dev -Service all -Detached",
    "ecosystem:stop": "pwsh accessibility-master.ps1 stop -Service all",
    "ecosystem:status": "pwsh accessibility-master.ps1 status",
    "ecosystem:restart": "pwsh accessibility-master.ps1 restart -Environment dev -Service all"
  }
}
```

### 🌐 **Variables de Entorno**

```bash
# .env (base)
VITE_API_BASE_URL=http://localhost:3000
VITE_ENABLE_ANALYTICS=false
VITE_LOG_LEVEL=info

# .env.development
VITE_API_BASE_URL=http://localhost:3000
VITE_ENABLE_ANALYTICS=true
VITE_LOG_LEVEL=debug

# .env.production
VITE_API_BASE_URL=https://api.accessibility.com
VITE_ENABLE_ANALYTICS=true
VITE_LOG_LEVEL=error
```

### ⚙️ **Configuraciones de Testing**

```typescript
// vitest.config.ts - Configuración principal
export default defineConfig({
  test: {
    environment: 'happy-dom',
    setupFiles: ['./src/__tests__/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      thresholds: {
        statements: 85,
        branches: 85,
        functions: 85,
        lines: 85,
      },
    },
  },
});

// vitest.unit.config.ts - Tests unitarios
export default defineConfig({
  test: {
    include: ['src/**/*.{test,spec}.{js,ts,tsx}'],
    exclude: ['src/__tests__/integration/**', 'src/__tests__/e2e/**'],
  },
});

// vitest.integration.config.ts - Tests integración
export default defineConfig({
  test: {
    include: ['src/__tests__/integration/**/*.{test,spec}.{js,ts,tsx}'],
  },
});
```

---

## 🛠️ **Scripts de Automatización**

### ⚙️ **manage-ui.ps1** - Gestión Docker UI

```powershell
# Comandos principales
.\manage-ui.ps1 build                    # Build imagen Docker
.\manage-ui.ps1 dev                      # Ambiente desarrollo
.\manage-ui.ps1 dev -Detached            # Ambiente desarrollo (background)
.\manage-ui.ps1 prod                     # Ambiente producción
.\manage-ui.ps1 prod -Detached           # Ambiente producción (background)
.\manage-ui.ps1 stop                     # Detener servicios
.\manage-ui.ps1 clean -Force             # Limpieza completa
.\manage-ui.ps1 logs                     # Ver logs
.\manage-ui.ps1 health                   # Health check
```

### 🌐 **manage-network.ps1** - Gestión Red Docker

```powershell
# Gestión de red compartida
.\manage-network.ps1 create              # Crear red accessibility-network
.\manage-network.ps1 remove              # Eliminar red
.\manage-network.ps1 inspect             # Inspeccionar configuración
.\manage-network.ps1 test                # Test conectividad
```

### 🏗️ **accessibility-master.ps1** - Orquestación Ecosistema

```powershell
# Gestión completa del ecosistema
.\accessibility-master.ps1 setup         # Setup inicial completo
.\accessibility-master.ps1 start -Environment dev -Service all -Detached
.\accessibility-master.ps1 stop -Service all
.\accessibility-master.ps1 status        # Estado servicios
.\accessibility-master.ps1 restart -Environment dev -Service all
.\accessibility-master.ps1 logs -Service ui -Follow
```

---

## 🏗️ **Arquitectura del Sistema**

### 🎨 **Stack Tecnológico**

#### **Frontend Core**

- ⚛️ **React 19.1.1**: Framework principal con latest features
- 📝 **TypeScript 5.9.2**: Type safety y DX mejorado
- ⚡ **Vite 7.1.4**: Build tool ultra-rápido
- 🎨 **Material-UI 7.3.1**: Design system profesional

#### **Estado y Datos**

- 🏪 **Zustand 5.0.8**: Estado global simple y eficiente
- 📊 **TanStack Query 5.85.6**: Data fetching y caching
- 🔄 **React Hook Form 7.62.0**: Form management
- 🔍 **Zod 4.1.5**: Schema validation

#### **UI y Visualización**

- 📊 **Chart.js 4.5.0**: Gráficos interactivos
- 📈 **Recharts 3.1.2**: Gráficos React nativos
- 🎭 **Framer Motion 12.23.12**: Animaciones
- 📋 **React Syntax Highlighter 15.6.6**: Code highlighting

#### **Internacionalización**

- 🌐 **i18next 25.4.2**: Sistema i18n robusto
- 🔄 **react-i18next 15.7.3**: React integration
- 🌍 **Language detector**: Auto-detección idioma

#### **Testing Stack**

- 🧪 **Vitest 3.2.4**: Test runner ultra-rápido
- 🎭 **Playwright 1.55.0**: E2E testing multi-browser
- 📚 **Testing Library**: Component testing
- 🔥 **K6**: Load testing performance
- ♿ **axe-core 4.10.3**: Accessibility testing

#### **DevOps y Tooling**

- 🐳 **Docker**: Containerización optimizada
- 🚀 **GitHub Actions**: CI/CD automatizado
- 📦 **ESLint + Prettier**: Code quality
- 💡 **Lighthouse CI**: Performance monitoring
- 📊 **Codecov**: Coverage reporting

### 🔄 **Flujo de Datos**

```mermaid
graph TD
    A[User Interaction] --> B[React Component]
    B --> C[Custom Hook]
    C --> D[Zustand Store]
    C --> E[TanStack Query]
    E --> F[API Service]
    F --> G[Backend API]
    D --> H[UI Update]
    E --> H
```

### 🧩 **Arquitectura de Componentes**

```
📱 App Layer
├── 🎨 Theme Provider
├── 🌐 I18n Provider
├── 📊 Query Provider
└── 🛣️ Router

🏠 Page Layer
├── 📄 Layout Components
├── 📱 Page Components
└── 🔒 Route Guards

🧩 Component Layer
├── 🎛️ Feature Components
├── 🎨 UI Components
└── 📊 Chart Components

🔧 Logic Layer
├── 🪝 Custom Hooks
├── 🏪 State Management
└── 🌐 API Services

🛠️ Utils Layer
├── 🔧 Helper Functions
├── 📋 Type Definitions
└── ⚙️ Configuration
```

---

## 🤝 **Contribución y Desarrollo**

### 📋 **Flujo de Desarrollo**

```bash
# 1. Fork y clone
git clone https://github.com/tu-usuario/accessibility-ui.git
cd accessibility-ui

# 2. Crear rama feature
git checkout -b feature/nueva-funcionalidad

# 3. Desarrollo con tests
npm run dev                              # Servidor desarrollo
npm run test:unit:watch                  # Tests unitarios en watch
npm run test:e2e:headed                  # E2E tests con UI

# 4. Verificar calidad antes de commit
npm run ci:quality                       # Quality gates
npm run ci:performance                   # Performance gates

# 5. Commit y push
git add .
git commit -m "feat: nueva funcionalidad"
git push origin feature/nueva-funcionalidad

# 6. Pull Request
# Los GitHub Actions ejecutarán automáticamente:
# - Quality gates (unit, integration, lint, type-check)
# - Performance gates (e2e, a11y, bundle, load testing)
# - Security gates (audit, dependencies)
```

### 🧪 **Ejecutar Tests Específicos**

```bash
# Tests por categoría
npm run test:unit                    # Tests unitarios
npm run test:integration             # Tests integración
npm run test:e2e                     # E2E tests
npm run test:a11y                    # Solo tests accesibilidad

# Tests con coverage
npm run test:coverage                # Coverage completo
npm run ci:coverage                  # Coverage + build

# Tests en modo watch
npm run test:unit:watch              # Unit tests en watch
npm run test:integration:watch       # Integration tests en watch

# Performance y load testing
npm run test:performance             # Performance tests
npm run test:load:frontend           # Load testing frontend
npm run ci:load                      # Load testing pipeline
```

### 📊 **Métricas de Calidad**

```bash
# Verificar métricas antes de PR
Quality Gates:
✅ TypeScript: 0 errors
✅ ESLint: 0 errors, 0 warnings
✅ Unit Tests: Passing
✅ Integration Tests: Passing
✅ Coverage: 85%+ (statements, branches, functions, lines)

Performance Gates:
✅ Bundle Size: <500KB
✅ Core Web Vitals: Excellent
✅ Lighthouse: 95+ scores
✅ Load Testing: P95 <100ms, <2% errors

Security Gates:
✅ NPM Audit: No high/critical vulnerabilities
✅ Dependencies: Up to date
✅ Accessibility: WCAG 2.1 AA compliance
```

### 🏷️ **Convención de Commits**

```bash
# Tipos de commit
feat: nueva funcionalidad
fix: corrección de bug
docs: cambios en documentación
style: cambios de formato (no afectan código)
refactor: refactoring de código
test: agregar o corregir tests
chore: cambios en build, deps, etc.

# Ejemplos
feat(accessibility): add WCAG 2.2 support
fix(ui): resolve contrast issue in dark mode
docs(readme): update installation instructions
test(load): add K6 performance tests
```

---

## 📚 **Referencias y Enlaces Útiles**

### 🛠️ **Tecnologías Principales**

- [React 19 Documentation](https://react.dev/) - Framework principal
- [TypeScript 5.9](https://www.typescriptlang.org/) - Type safety
- [Material-UI 7.3](https://mui.com/) - Design system
- [Vite 7.1](https://vitejs.dev/) - Build tool
- [Vitest](https://vitest.dev/) - Testing framework

### 🧪 **Testing Tools**

- [Playwright](https://playwright.dev/) - E2E testing
- [Testing Library](https://testing-library.com/) - Component testing
- [K6](https://k6.io/) - Load testing
- [axe-core](https://github.com/dequelabs/axe-core) - Accessibility testing

### 🚀 **DevOps y CI/CD**

- [GitHub Actions](https://docs.github.com/en/actions) - CI/CD platform
- [Docker](https://docs.docker.com/) - Containerization
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci) - Performance monitoring

### ♿ **Accessibility Standards**

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/) - Accessibility standards
- [ARIA Authoring Practices](https://www.w3.org/WAI/ARIA/apg/) - ARIA patterns
- [MDN Accessibility](https://developer.mozilla.org/en-US/docs/Web/Accessibility) - Web accessibility guide

### 📦 **Gestión de Estado**

- [Zustand](https://zustand-demo.pmnd.rs/) - State management
- [TanStack Query](https://tanstack.com/query) - Data fetching
- [React Hook Form](https://react-hook-form.com/) - Form management

### 🎨 **UI y Design**

- [Material-UI Components](https://mui.com/components/) - Component library
- [Chart.js](https://www.chartjs.org/) - Charting library
- [Framer Motion](https://www.framer.com/motion/) - Animation library

---

## 📞 **Soporte y Contacto**

### 🐛 **Reportar Issues**

- [GitHub Issues](https://github.com/magodeveloper/accessibility-ui/issues) - Bug reports y feature requests
- [Discussions](https://github.com/magodeveloper/accessibility-ui/discussions) - Preguntas y discusiones

### 👨‍💻 **Equipo de Desarrollo**

- **Autor**: Fredy Geovanny Camacho León
- **Email**: [magodeveloper@example.com](mailto:magodeveloper@example.com)
- **GitHub**: [@magodeveloper](https://github.com/magodeveloper)

### 📋 **Roadmap y Estado del Proyecto**

```bash
✅ Completado:
   - Arquitectura React 19 + TypeScript
   - Sistema testing comprehensivo
   - Pipeline CI/CD con performance gates
   - Load testing con K6
   - Docker containerization
   - Accessibility compliance automation
   - Performance monitoring y budgets

🔄 En Progreso:
   - PWA implementation
   - Advanced analytics dashboard
   - Multi-language expansion
   - Real-time collaboration features

📋 Próximo:
   - AI-powered accessibility suggestions
   - Advanced reporting capabilities
   - Mobile app companion
   - Enterprise features
```

### 🏆 **Contribuidores**

<div align="center">

Agradecemos a todos los contribuidores que han hecho posible este proyecto.

[![Contributors](https://contrib.rocks/image?repo=magodeveloper/accessibility-ui)](https://github.com/magodeveloper/accessibility-ui/graphs/contributors)

</div>

---

<div align="center">

**🏆 Proyecto desarrollado con excelencia en performance, calidad y accesibilidad**

_Pipeline CI/CD automatizado | Tests comprehensivos | Performance optimizada | WCAG compliance_

[![GitHub](https://img.shields.io/badge/GitHub-magodeveloper-181717.svg?style=flat-square&logo=github)](https://github.com/magodeveloper)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Contact-0077B5.svg?style=flat-square&logo=linkedin)](https://linkedin.com/in/magodeveloper)

---

**📄 Licencia**: Private • **🏷️ Versión**: 1.0.0 • **📅 Última actualización**: Septiembre 2025

</div>
