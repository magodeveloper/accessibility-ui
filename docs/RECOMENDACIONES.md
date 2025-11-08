# 🎯 RECOMENDACIONES Y MEJORES PRÁCTICAS

## Resumen Ejecutivo

Este documento contiene recomendaciones específicas basadas en el análisis del código actual del proyecto `accessibility-ui`.

---

## 🚨 PROBLEMAS CRÍTICOS A RESOLVER INMEDIATAMENTE

### 1. Datos Mockeados en Producción

**Ubicación:** `src/hooks/useAnalysis.ts` - Líneas 5-10

**Problema:**

```typescript
// ❌ ELIMINAR ESTO
const analysisService = {
  getAll: () => Promise.resolve({ success: true, data: [] }),
  getById: (_id: number) => Promise.resolve({ success: true, data: null }),
  // ...más mocks
};
```

**Solución:**

```typescript
// ✅ REEMPLAZAR CON
import { analysisService } from '@/api/analysisService';
// Y eliminar todos los mocks
```

**Prioridad:** 🔴 CRÍTICA - Debe resolverse en Fase 1.2.3

---

### 2. Gateway Service No Se Usa

**Ubicación:** `src/api/gatewayService.ts` implementado pero no utilizado

**Problema:**

```typescript
// Actual en analysisService.ts
export const analysisService = {
  async getAll() {
    const response = await apiClient.get('/api/Analysis');
    //                      ↑ Llama directo, no usa gateway!
  },
};
```

**Solución:**

```typescript
// Migrar a:
export const analysisService = {
  async getAll() {
    return gateway.get('ms-analysis', '/api/Analysis');
    //     ↑ Usar gateway centralizado
  },
};
```

**Prioridad:** 🔴 CRÍTICA - Fase 1.1

---

### 3. Triple Fuente de Verdad en Preferencias

**Ubicación:** `src/AppWithProviders.tsx` - Línea ~175

**Problema:**

```typescript
// ❌ 3 fuentes de verdad
const language =
  userPreferences.language || // Store local
  preferences?.language || // Backend
  DEFAULT_USER_PREFERENCES.language; // Defaults
```

**Solución:**
Implementar `PreferenceManager` centralizado (Fase 2.2)

**Prioridad:** 🟡 ALTA - Fase 2.2

---

## 🔧 REFACTORIZACIONES RECOMENDADAS

### Header.tsx - Demasiado Complejo

**Problema:** 451 líneas, 7+ responsabilidades mezcladas

**Solución Propuesta:**

```
Header.tsx (451 líneas)
    ↓
Dividir en:
├── HeaderContainer.tsx       (80 líneas)
├── HeaderNavigation.tsx      (60 líneas)
├── HeaderAuthSection.tsx     (50 líneas)
├── HeaderPreferences.tsx     (80 líneas)
└── HeaderMobileMenu.tsx      (70 líneas)
= Total: 340 líneas (reducción 24%)
```

**Beneficios:**

- ✅ Más fácil de testear
- ✅ Más fácil de mantener
- ✅ Mejor separación de responsabilidades
- ✅ Re-renders más eficientes

**Prioridad:** 🟡 ALTA - Fase 2.1

---

### PreferenceManager Centralizado

**Problema Actual:**

```typescript
// Cambio de idioma requiere 3 actualizaciones:
updateMultiplePreferences({ language: newLang }); // 1. Store
i18n.changeLanguage(newLang); // 2. i18n
updateUserPreferences({ language: newLang }); // 3. Backend (??)
```

**Solución:**

```typescript
// ✅ Una sola llamada
preferenceManager.updatePreference('language', newLang);

// Internamente maneja:
// 1. Update store local (optimistic)
// 2. Emit event → listeners react
// 3. Sync to backend if authenticated
```

**Prioridad:** 🟡 ALTA - Fase 2.2

---

## 📦 OPTIMIZACIONES DE BUNDLE

### Code Splitting Actual vs Propuesto

**Actual (vite.config.ts):**

```typescript
manualChunks: {
  'react-vendor': ['react', 'react-dom'],
  'mui-vendor': ['@mui/material', '@mui/icons-material'],
  'utils-vendor': ['axios', 'date-fns', 'zod', 'i18next'],
}
```

**Propuesto:**

```typescript
manualChunks: {
  // Vendors
  'react-core': ['react', 'react-dom', 'react-router-dom'],
  'mui-core': ['@mui/material', '@mui/icons-material'],
  'data-viz': ['chart.js', 'react-chartjs-2'],

  // Features
  'feature-auth': [
    './src/features/auth',
    './src/hooks/useAuth',
    './src/store/authStore',
  ],
  'feature-analysis': [
    './src/features/analysis',
    './src/hooks/useAnalysis',
  ],
  // ...más features
}
```

**Beneficio esperado:** 30-40% reducción en initial bundle size

---

## 🧪 ESTRATEGIA DE TESTING

### Prioridad de Tests por ROI

**1. Tests de Stores (ROI Alto - Esfuerzo Bajo)**

```typescript
// authStore.test.ts - ALTA PRIORIDAD
describe('authStore', () => {
  it('should login user successfully', async () => {
    // Test critical path
  });

  it('should handle login failure', async () => {
    // Test error handling
  });

  it('should persist token in localStorage', () => {
    // Test persistence
  });
});
```

**Razón:** Los stores son el core de la lógica, testearlos da alta cobertura con poco esfuerzo.

**2. Tests de Servicios API (ROI Alto - Esfuerzo Medio)**

```typescript
// gatewayClient.test.ts
describe('GatewayClient', () => {
  it('should add auth token to requests', async () => {
    // Mock y assert
  });

  it('should retry failed requests', async () => {
    // Test retry logic
  });
});
```

**3. Tests de Integración (ROI Medio - Esfuerzo Alto)**

```typescript
// auth-flow.test.tsx
describe('Auth Flow Integration', () => {
  it('should complete full auth flow', async () => {
    // Render, login, verify dashboard
  });
});
```

**4. Tests E2E (ROI Bajo - Esfuerzo Alto)**

- Solo para flujos críticos de negocio
- Ejecutar en CI pero no bloquear desarrollo

---

## 🔐 SEGURIDAD

### Validaciones de Entrada

**❌ NO hacer:**

```typescript
const handleSubmit = data => {
  api.post('/users', data); // Sin validación!
};
```

**✅ HACER:**

```typescript
import { z } from 'zod';

const userSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(2),
});

const handleSubmit = data => {
  const validated = userSchema.parse(data);
  api.post('/users', validated);
};
```

### Sanitización de HTML

**❌ NO hacer:**

```typescript
<div dangerouslySetInnerHTML={{ __html: userInput }} />
```

**✅ HACER:**

```typescript
import DOMPurify from 'dompurify';

<div dangerouslySetInnerHTML={{
  __html: DOMPurify.sanitize(userInput)
}} />
```

### Tokens Seguros

**Actual:** Token en localStorage (vulnerable a XSS)

**Recomendado:**

```typescript
// Usar httpOnly cookies cuando sea posible
// O implementar refresh token pattern
```

---

## ⚡ PERFORMANCE

### Memoización Inteligente

**❌ Over-memoization:**

```typescript
// No necesario para cálculos simples
const total = useMemo(() => a + b, [a, b]);
```

**✅ Memoización útil:**

```typescript
// Cálculos costosos o objetos complejos
const sortedData = useMemo(() => {
  return data.sort((a, b) => a.value - b.value);
}, [data]);
```

### React.memo en Componentes Pesados

**Candidatos para React.memo:**

- `Header` (muchas props, renderiza frecuentemente)
- `Footer` (estático, no necesita re-render)
- Componentes de lista (ListItem, etc.)

**NO usar React.memo en:**

- Componentes simples (<50 líneas)
- Componentes que siempre cambian props
- Componentes de páginas

### Virtual Scrolling

**Para listas grandes (>100 items):**

```typescript
import { FixedSizeList } from 'react-window';

<FixedSizeList
  height={600}
  itemCount={items.length}
  itemSize={50}
  width="100%"
>
  {Row}
</FixedSizeList>
```

---

## 📱 RESPONSIVE Y ACCESIBILIDAD

### Skip Links

**Ya implementado en MainLayout.tsx:**

```typescript
<Box id="skip-target" tabIndex={-1} />
```

✅ Mantener esta buena práctica

### Focus Management

**Recomendación:**

```typescript
// Al abrir modal
useEffect(() => {
  if (isOpen) {
    focusTrap.current?.focus();
  }
}, [isOpen]);

// Al cerrar modal
const handleClose = () => {
  setIsOpen(false);
  previousFocus.current?.focus(); // Restaurar foco
};
```

### Keyboard Navigation

**Asegurar:**

- Tab order lógico
- Enter y Space en botones custom
- Escape cierra modales/menús
- Arrow keys en menús

---

## 🔄 GESTIÓN DE ESTADO

### Cuándo Usar Cada Herramienta

**Zustand (Estado Global):**

- ✅ Autenticación (authStore)
- ✅ Preferencias (preferencesStore)
- ✅ UI global (theme, sidebar state)

**React Query (Server State):**

- ✅ Datos de API (users, analysis, reports)
- ✅ Caché automático
- ✅ Invalidación y refetch

**useState (Estado Local):**

- ✅ Form inputs
- ✅ UI temporal (modal open/closed)
- ✅ Hover states

**Context (Compartir Estado):**

- ⚠️ Evitar si es posible (performance)
- ✅ Solo para datos que rara vez cambian

---

## 🐛 DEBUGGING

### Habilitar DevTools en Desarrollo

**React Query DevTools:**

```typescript
// Ya implementado en AppWithProviders
<ReactQueryDevtools initialIsOpen={false} />
```

**Zustand DevTools:**

```typescript
// Agregar a stores:
import { devtools } from 'zustand/middleware';

export const useAuthStore = create<AuthState>()(
  devtools(
    persist(
      (set) => ({ ... }),
      { name: 'auth-storage' }
    ),
    { name: 'AuthStore' } // Nombre en DevTools
  )
);
```

### Logging Estructurado

**❌ NO hacer:**

```typescript
console.log('error', error);
```

**✅ HACER:**

```typescript
console.error('API Error:', {
  endpoint: '/api/users',
  method: 'POST',
  error: error.message,
  timestamp: new Date().toISOString(),
});
```

---

## 📊 MONITOREO Y MÉTRICAS

### Web Vitals

**Implementar:**

```typescript
// src/utils/reportWebVitals.ts
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

export function reportWebVitals(onPerfEntry?: (metric: any) => void) {
  if (onPerfEntry && onPerfEntry instanceof Function) {
    getCLS(onPerfEntry);
    getFID(onPerfEntry);
    getFCP(onPerfEntry);
    getLCP(onPerfEntry);
    getTTFB(onPerfEntry);
  }
}

// En main.tsx
reportWebVitals(console.log); // Dev
// reportWebVitals(sendToAnalytics); // Prod
```

### Error Boundaries

**Ya implementado:** `src/components/ui/ErrorBoundary.tsx`

✅ Mantener y agregar logging:

```typescript
componentDidCatch(error, errorInfo) {
  // Log to error tracking service
  Sentry.captureException(error, { extra: errorInfo });
}
```

---

## 🔄 CI/CD

### Pre-commit Hooks

**Agregar husky:**

```json
// package.json
{
  "husky": {
    "hooks": {
      "pre-commit": "lint-staged"
    }
  },
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md}": ["prettier --write"]
  }
}
```

### Pipeline Optimization

**Actual:** CI ejecuta todos los tests siempre

**Optimización:**

```yaml
# .github/workflows/ci.yml
jobs:
  test:
    steps:
      - name: Get changed files
        id: changed-files
        uses: tj-actions/changed-files@v40

      - name: Run unit tests
        if: contains(steps.changed-files.outputs.all_changed_files, 'src/')
        run: npm run test:unit

      - name: Run E2E tests
        if: github.event_name == 'push' && github.ref == 'refs/heads/main'
        run: npm run test:e2e
```

---

## 📚 DOCUMENTACIÓN

### Docstrings Consistentes

**Usar JSDoc para funciones públicas:**

```typescript
/**
 * Actualiza las preferencias del usuario
 *
 * @param userId - ID del usuario
 * @param preferences - Preferencias a actualizar
 * @returns Promise con las preferencias actualizadas
 * @throws {ApiError} Si falla la actualización
 *
 * @example
 * await updatePreferences(1, { language: 'es' });
 */
export async function updatePreferences(
  userId: number,
  preferences: Partial<UserPreferences>,
): Promise<UserPreferences> {
  // ...
}
```

### README por Feature

**Crear READMEs en features principales:**

```
src/features/auth/README.md
src/features/analysis/README.md
src/features/reports/README.md
```

**Contenido:**

- Descripción de la feature
- Componentes principales
- Hooks disponibles
- Ejemplos de uso

---

## 🎓 MEJORES PRÁCTICAS ESPECÍFICAS

### 1. Nombres de Archivos

**✅ Consistentes:**

```
components/Header/HeaderContainer.tsx
components/Header/HeaderNavigation.tsx
hooks/useAuth.ts
stores/authStore.ts
services/authService.ts
```

**❌ Inconsistentes:**

```
components/header.component.tsx
hooks/Auth.hook.ts
stores/auth.store.ts
```

### 2. Imports Organizados

**✅ Orden:**

```typescript
// 1. Librerías externas
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';

// 2. Alias imports (@/)
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';

// 3. Relative imports
import { formatDate } from './utils';
import styles from './styles.module.css';
```

### 3. TypeScript Strict

**Ya configurado correctamente** ✅

Mantener:

```json
{
  "strict": true,
  "noUnusedLocals": true,
  "noUnusedParameters": true,
  "noImplicitReturns": true,
  "noFallthroughCasesInSwitch": true
}
```

---

## 🚀 PRÓXIMOS PASOS ACCIONABLES

### Semana 1: Foundation

1. Crear `gatewayClient.ts`
2. Crear `authService.ts`
3. Actualizar `authStore.ts`
4. Probar login end-to-end

### Semana 2: Core Services

1. Migrar `preferencesService`
2. Migrar `analysisService`
3. Tests básicos de integración
4. Eliminar todos los mocks

### Semana 3: Refactoring

1. Dividir Header en componentes
2. Implementar PreferenceManager
3. Optimizar bundle splitting

### Semana 4: Testing

1. Tests unitarios de stores
2. Tests de servicios API
3. Tests de integración básicos

---

## 📞 CONTACTO Y SOPORTE

**Documentos relacionados:**

- [Diagnóstico Completo](./DIAGNOSTICO-Y-ROADMAP.md)
- [Quick Start Gateway](./QUICK-START-GATEWAY.md)
- [API Endpoints](./API-ENDPOINTS.md)
- [Checklist de Implementación](./CHECKLIST-IMPLEMENTACION.md)

**Para dudas o problemas:**

- Revisar documentación en `/docs`
- Verificar logs del gateway
- Revisar console del navegador
- Ejecutar tests: `npm test`

---

**Última actualización:** 7 de noviembre de 2025  
**Versión:** 1.0.0
