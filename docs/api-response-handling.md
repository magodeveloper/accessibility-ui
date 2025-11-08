# Manejo de Respuestas de Análisis en Frontend

## Estructura de Respuesta Unificada

### Campos Garantizados (Siempre presentes)

```typescript
{
  ok: boolean;
  data: {
    ok: boolean;
    meta: MetaData; // Metadatos del análisis
    results: Array; // Resultados del análisis
    total: number; // Total de issues
    message: string; // Mensaje descriptivo
    isAnonymous: boolean; // Indica si es análisis anónimo
  }
  requestId: string;
}
```

### Campos Condicionales (Según tipo de usuario)

#### Usuario Anónimo (`isAnonymous: true`)

```typescript
{
  analysisSaved: false,
  analysisId: null,
  persistence: null
}
```

#### Usuario Autenticado (`isAnonymous: false`)

```typescript
{
  analysisSaved: true,
  analysisId: number,
  persistence: {
    analysis: { success, error, message },
    results: { success, error, message },
    errors: { success, error, message },
    history: { success, error, message }
  },
  totalErrors: number,
  errorsSummary: {
    resultSaveErrors: number,
    errorSaveErrors: number
  }
}
```

## Estrategia de Manejo en Frontend

### 1. Validación de Respuesta Base

```typescript
function validateBaseResponse(response: any): boolean {
  return (
    response?.ok !== undefined &&
    response?.data?.ok !== undefined &&
    response?.data?.results !== undefined &&
    response?.data?.meta !== undefined &&
    response?.data?.isAnonymous !== undefined
  );
}
```

### 2. Acceso Seguro a Campos Condicionales

```typescript
function handleAnalysisResponse(response: AnalysisResponse) {
  // SIEMPRE disponibles
  const results = response.data.results;
  const meta = response.data.meta;
  const total = response.data.total;
  const isAnonymous = response.data.isAnonymous;

  // Condicionales - Usar optional chaining
  const analysisId = response.data.analysisId; // null si anónimo
  const wasSaved = response.data.analysisSaved; // false si anónimo
  const persistenceInfo = response.data.persistence; // null si anónimo

  // Información adicional solo en autenticado
  const totalErrors = response.data.totalErrors ?? 0;
  const errorsSummary = response.data.errorsSummary ?? {
    resultSaveErrors: 0,
    errorSaveErrors: 0,
  };
}
```

### 3. Renderizado Condicional

#### Ejemplo React

```jsx
function AnalysisResults({ response }) {
  const { data } = response;

  return (
    <div>
      {/* Mostrar siempre */}
      <ResultsDisplay results={data.results} />
      <MetaInfo meta={data.meta} total={data.total} />

      {/* Mostrar solo si hay persistencia */}
      {!data.isAnonymous && data.persistence && (
        <PersistenceStatus
          analysisId={data.analysisId}
          persistence={data.persistence}
          errorsSummary={data.errorsSummary}
        />
      )}

      {/* Mensaje para usuarios anónimos */}
      {data.isAnonymous && (
        <AnonymousNotice message="Este análisis no se guardó. Regístrate para guardar tu historial." />
      )}
    </div>
  );
}
```

#### Ejemplo Vue

```vue
<template>
  <div>
    <!-- Siempre visible -->
    <ResultsDisplay :results="data.results" />
    <MetaInfo :meta="data.meta" :total="data.total" />

    <!-- Solo usuarios autenticados -->
    <PersistenceStatus
      v-if="!data.isAnonymous && data.persistence"
      :analysis-id="data.analysisId"
      :persistence="data.persistence"
      :errors-summary="data.errorsSummary"
    />

    <!-- Solo usuarios anónimos -->
    <AnonymousNotice
      v-if="data.isAnonymous"
      message="Este análisis no se guardó. Regístrate para guardar tu historial."
    />
  </div>
</template>
```

### 4. Manejo de Estados de Persistencia

```typescript
function getPersistenceStatus(response: AnalysisResponse): PersistenceStatus {
  if (response.data.isAnonymous) {
    return {
      saved: false,
      status: 'not-saved',
      message: 'Análisis no guardado (usuario anónimo)',
    };
  }

  if (!response.data.analysisSaved) {
    return {
      saved: false,
      status: 'save-failed',
      message: 'Error al guardar el análisis',
      errors: response.data.errorsSummary,
    };
  }

  return {
    saved: true,
    status: 'saved',
    message: 'Análisis guardado exitosamente',
    analysisId: response.data.analysisId,
    details: response.data.persistence,
  };
}
```

## Consideraciones Importantes

### ✅ **Lo que ESTÁ BIEN:**

1. **Consistencia estructural**: Los campos principales son siempre iguales
2. **Tipado claro**: `null` vs objeto completo, no hay ambigüedades
3. **Indicador explícito**: `isAnonymous` permite discriminar fácilmente
4. **Campos opcionales lógicos**: Solo se incluyen cuando tienen sentido

### ⚠️ **Lo que DEBES CONSIDERAR:**

#### 1. **Siempre valida `isAnonymous` primero**

```typescript
if (!response.data.isAnonymous) {
  // Solo aquí accede a analysisId, persistence, etc.
}
```

#### 2. **Usa Optional Chaining y Nullish Coalescing**

```typescript
const analysisId = response.data.analysisId ?? null;
const totalErrors = response.data.totalErrors ?? 0;
const persistence =
  response.data.persistence ??
  {
    /* defaults */
  };
```

#### 3. **No asumas que `analysisSaved: true` garantiza `persistence`**

```typescript
if (response.data.analysisSaved && response.data.persistence) {
  // Verifica ambos antes de acceder a persistence
}
```

#### 4. **Maneja errores de persistencia parciales**

```typescript
function hasPersistenceErrors(persistence: PersistenceInfo): boolean {
  return Object.values(persistence).some(item => item.error > 0);
}
```

## Tipos TypeScript Completos

```typescript
interface MetaData {
  'axe-core'?: ToolStats;
  'equal-access'?: ToolStats;
  inputType: 'url' | 'html';
  value: string;
  tool: 'axe-core' | 'equal-access' | 'both';
  duration: number;
}

interface ToolStats {
  violations: number;
  needsReview: number;
  recommendations: number;
  passes: number;
  incomplete: number;
  inapplicable: number;
}

interface PersistenceItem {
  success: number;
  error: number;
  message: string;
}

interface PersistenceInfo {
  analysis: PersistenceItem;
  results: PersistenceItem;
  errors: PersistenceItem;
  history: PersistenceItem;
}

interface ErrorsSummary {
  resultSaveErrors: number;
  errorSaveErrors: number;
}

interface AnalysisResponse {
  ok: boolean;
  data: {
    ok: boolean;
    meta: MetaData;
    results: AnalysisResult[];
    total: number;
    message: string;
    isAnonymous: boolean;
    analysisSaved: boolean;
    analysisId: number | null;
    persistence: PersistenceInfo | null;
    totalErrors?: number;
    errorsSummary?: ErrorsSummary;
  };
  requestId: string;
}
```

## Pruebas Recomendadas

### Test Cases a Implementar

1. ✅ Análisis anónimo exitoso
2. ✅ Análisis autenticado exitoso
3. ⚠️ Análisis autenticado con errores de persistencia parciales
4. ❌ Análisis autenticado con fallo total de persistencia
5. 🔄 Transición de anónimo a autenticado (si aplica)

## Conclusión

**La estructura actual es EXCELENTE y no requiere cambios**. Las diferencias son:

- ✅ Predecibles
- ✅ Bien tipadas
- ✅ Fáciles de manejar
- ✅ Semánticamente correctas

El frontend debe:

1. **Validar siempre `isAnonymous` primero**
2. **Usar optional chaining para campos condicionales**
3. **Mostrar UI diferenciada según el tipo de usuario**
4. **Manejar errores de persistencia cuando existan**
