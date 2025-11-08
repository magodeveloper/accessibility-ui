# 📡 API ENDPOINTS - Ecosistema Accessibility

## Información General

**Base URL Gateway:** `http://localhost:8100`  
**Formato de respuesta:** JSON  
**Autenticación:** Bearer Token (JWT)

---

## 🔐 Autenticación (ms-users)

### POST /api/auth/login

**Descripción:** Iniciar sesión de usuario

**Request:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "user@example.com",
      "roleId": 2,
      "isActive": true,
      "createdAt": "2025-01-01T00:00:00Z"
    },
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "expiresAt": "2025-11-08T12:00:00Z"
  }
}
```

**Errores:**

- `401` - Credenciales inválidas
- `400` - Datos de entrada inválidos

---

### POST /api/auth/logout

**Descripción:** Cerrar sesión de usuario

**Headers:**

```
Authorization: Bearer {token}
```

**Response (200):**

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### POST /api/auth/register

**Descripción:** Registrar nuevo usuario

**Request:**

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123!",
  "roleId": 2
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "user": { ... },
    "token": "...",
    "expiresAt": "..."
  }
}
```

---

### GET /api/auth/me

**Descripción:** Obtener usuario actual

**Headers:**

```
Authorization: Bearer {token}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "user@example.com",
    "roleId": 2,
    "isActive": true
  }
}
```

---

## 👤 Usuarios (ms-users)

### GET /api/Users

**Descripción:** Obtener todos los usuarios (Admin)

**Headers:**

```
Authorization: Bearer {token}
```

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "roleId": 2,
      "isActive": true,
      "createdAt": "2025-01-01T00:00:00Z"
    }
  ]
}
```

---

### GET /api/Users/{id}

**Descripción:** Obtener usuario por ID

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "roleId": 2,
    "isActive": true
  }
}
```

---

### POST /api/Users

**Descripción:** Crear nuevo usuario

**Request:**

```json
{
  "name": "Jane Smith",
  "email": "jane@example.com",
  "password": "SecurePass123!",
  "roleId": 2
}
```

---

### PUT /api/Users/{id}

**Descripción:** Actualizar usuario

**Request:**

```json
{
  "name": "Jane Smith Updated",
  "email": "jane.updated@example.com",
  "roleId": 2,
  "isActive": true
}
```

---

### DELETE /api/Users/{id}

**Descripción:** Eliminar usuario

**Response (204):** No Content

---

## ⚙️ Preferencias (ms-users)

### GET /api/Preferences/user/{userId}

**Descripción:** Obtener preferencias de un usuario

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "userId": 1,
    "wcagVersion": "WCAG22",
    "wcagLevel": "AA",
    "language": "es",
    "visualTheme": "light",
    "reportFormat": "pdf",
    "notificationsEnabled": true,
    "aiResponseLevel": "detailed",
    "fontSize": 14,
    "createdAt": "2025-01-01T00:00:00Z",
    "updatedAt": "2025-01-01T00:00:00Z"
  }
}
```

---

### POST /api/Preferences

**Descripción:** Crear preferencias para usuario

**Request:**

```json
{
  "userId": 1,
  "wcagVersion": "WCAG22",
  "wcagLevel": "AA",
  "language": "es",
  "visualTheme": "light",
  "reportFormat": "pdf",
  "notificationsEnabled": true,
  "aiResponseLevel": "detailed",
  "fontSize": 14
}
```

---

### PUT /api/Preferences/{id}

**Descripción:** Actualizar preferencias

**Request:**

```json
{
  "wcagVersion": "WCAG22",
  "wcagLevel": "AAA",
  "language": "en",
  "visualTheme": "dark",
  "fontSize": 16
}
```

---

### PUT /api/Preferences/user/{userId}

**Descripción:** Actualizar preferencias por userId

**Request:** (mismo que PUT /api/Preferences/{id})

---

## 📊 Análisis (ms-analysis)

### GET /api/Analysis

**Descripción:** Obtener todos los análisis del usuario

**Headers:**

```
Authorization: Bearer {token}
```

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "userId": 1,
      "url": "https://example.com",
      "tool": "axe-core",
      "wcagVersion": "2.2",
      "wcagLevel": "AA",
      "status": "completed",
      "violations": 5,
      "passes": 20,
      "createdAt": "2025-01-01T00:00:00Z"
    }
  ]
}
```

---

### GET /api/Analysis/{id}

**Descripción:** Obtener análisis específico

**Response (200):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "userId": 1,
    "url": "https://example.com",
    "tool": "axe-core",
    "wcagVersion": "2.2",
    "wcagLevel": "AA",
    "status": "completed",
    "violations": 5,
    "passes": 20,
    "results": {
      "violations": [...],
      "passes": [...],
      "incomplete": [...]
    },
    "createdAt": "2025-01-01T00:00:00Z"
  }
}
```

---

### POST /api/Analysis

**Descripción:** Crear nuevo análisis

**Request:**

```json
{
  "userId": 1,
  "url": "https://example.com",
  "tool": "axe-core",
  "wcagVersion": "2.2",
  "wcagLevel": "AA"
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "userId": 1,
    "url": "https://example.com",
    "status": "pending",
    "createdAt": "2025-01-01T00:00:00Z"
  }
}
```

---

### POST /api/analyze (Middleware)

**Descripción:** Ejecutar análisis inmediato (vía middleware)

**Request:**

```json
{
  "inputType": "url",
  "value": "https://example.com",
  "tool": "axe-core",
  "wcagVersion": "2.2",
  "wcagLevel": "AA",
  "userId": 1
}
```

**Response (200):**

```json
{
  "success": true,
  "data": {
    "results": {
      "violations": [...],
      "passes": [...],
      "incomplete": [...]
    },
    "summary": {
      "totalTests": 25,
      "passedTests": 20,
      "failedTests": 5
    },
    "metadata": {
      "analysisDate": "2025-01-01T00:00:00Z",
      "tool": "axe-core",
      "duration": 1234
    }
  }
}
```

---

## 📄 Reportes (ms-reports)

### GET /api/Reports

**Descripción:** Obtener todos los reportes

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "analysisId": 1,
      "userId": 1,
      "format": "pdf",
      "generatedAt": "2025-01-01T00:00:00Z",
      "downloadUrl": "/api/Reports/1/download"
    }
  ]
}
```

---

### POST /api/Reports/generate

**Descripción:** Generar nuevo reporte

**Request:**

```json
{
  "analysisId": 1,
  "userId": 1,
  "format": "pdf",
  "includeDetails": true,
  "language": "es"
}
```

**Response (201):**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "analysisId": 1,
    "format": "pdf",
    "status": "generating",
    "generatedAt": "2025-01-01T00:00:00Z"
  }
}
```

---

### GET /api/Reports/{id}/download

**Descripción:** Descargar reporte generado

**Response (200):**

- Content-Type: `application/pdf` o `application/vnd.ms-excel`
- Archivo binario

---

## 🔍 Resultados (ms-analysis)

### GET /api/Results/analysis/{analysisId}

**Descripción:** Obtener resultados de un análisis

**Response (200):**

```json
{
  "success": true,
  "data": {
    "analysisId": 1,
    "violations": [...],
    "passes": [...],
    "incomplete": [...],
    "inapplicable": [...],
    "summary": {
      "totalTests": 25,
      "passedTests": 20,
      "failedTests": 5
    }
  }
}
```

---

## 📜 Historial (ms-analysis)

### GET /api/History/user/{userId}

**Descripción:** Obtener historial de análisis de un usuario

**Query params:**

- `page` (opcional): Número de página (default: 1)
- `pageSize` (opcional): Tamaño de página (default: 10)
- `sortBy` (opcional): Campo para ordenar (default: createdAt)
- `sortOrder` (opcional): asc o desc (default: desc)

**Response (200):**

```json
{
  "success": true,
  "data": {
    "items": [...],
    "totalItems": 50,
    "currentPage": 1,
    "totalPages": 5,
    "pageSize": 10
  }
}
```

---

## 🎯 Criterios WCAG (ms-analysis)

### GET /api/WcagCriteria

**Descripción:** Obtener todos los criterios WCAG

**Response (200):**

```json
{
  "success": true,
  "data": [
    {
      "id": "1.1.1",
      "name": "Non-text Content",
      "level": "A",
      "version": "2.0",
      "description": "...",
      "guidelines": [...]
    }
  ]
}
```

---

## 🔄 Via Gateway

Todos los endpoints anteriores se pueden acceder a través del gateway usando:

```typescript
gateway.request({
  service: 'ms-users' | 'ms-analysis' | 'ms-reports',
  method: 'GET' | 'POST' | 'PUT' | 'DELETE',
  path: '/api/...',
  body?: {...},
  query?: {...}
})
```

**Ejemplo:**

```typescript
// En lugar de:
apiClient.get('/api/Users/1');

// Usar:
gateway.get('ms-users', '/api/Users/1');
```

---

## 📝 Notas

### Autenticación

- Todos los endpoints (excepto login/register) requieren token JWT
- Token debe incluirse en header: `Authorization: Bearer {token}`
- Token expira en X horas (configurado en backend)

### Rate Limiting

- API Gateway implementa rate limiting por IP
- Límite: X requests por minuto

### CORS

- Orígenes permitidos configurados en gateway
- localhost:3000 habilitado en desarrollo

### Códigos de Estado HTTP

| Código | Significado                            |
| ------ | -------------------------------------- |
| 200    | OK - Solicitud exitosa                 |
| 201    | Created - Recurso creado               |
| 204    | No Content - Eliminación exitosa       |
| 400    | Bad Request - Datos inválidos          |
| 401    | Unauthorized - Token inválido/expirado |
| 403    | Forbidden - Sin permisos               |
| 404    | Not Found - Recurso no encontrado      |
| 500    | Server Error - Error interno           |

---

**Última actualización:** 7 de noviembre de 2025  
**Versión:** 1.0.0
