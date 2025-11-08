# 🧪 Prueba de Login - Frontend → Gateway → ms-users

## ✅ Pre-requisitos

- ✅ Gateway corriendo en `http://localhost:8100`
- ✅ ms-users corriendo y accesible desde gateway
- ✅ Frontend corriendo en `http://localhost:3000`

## 🔐 Credenciales de Prueba

```
Email: user@outlook.com
Password: TestingG7&
```

## 📋 Pasos para Probar

### Opción 1: Desde la UI (Recomendado)

1. Abrir navegador en: `http://localhost:3000/login`
2. Ingresar credenciales:
   - Email: `user@outlook.com`
   - Password: `TestingG7&`
3. Click en "Iniciar Sesión"
4. Observar la consola del navegador (F12) para ver:
   ```
   🔐 LoginForm: Intentando login con user@outlook.com
   🔍 AuthStore: Iniciando login con { email: 'user@outlook.com' }
   🚀 Gateway Request: { service: 'users', method: 'POST', path: '/api/Auth/login', hasAuth: false }
   ✅ Gateway Response: { service: 'users', path: '/api/Auth/login', statusCode: 200 }
   📡 AuthStore: Respuesta del servicio: { token: '...', expiresAt: '...', user: {...} }
   ✅ AuthStore: Login exitoso, sesión guardada
   ✅ LoginForm: Login exitoso, redirigiendo a dashboard...
   ```
5. Verificar redirección a `/dashboard`
6. Verificar que en localStorage se guardó el token:
   - Abrir DevTools → Application → Local Storage → `http://localhost:3000`
   - Buscar key `auth-storage`

### Opción 2: Test desde Consola del Navegador

Abrir DevTools (F12) y ejecutar en la consola:

```javascript
// Test directo del authService
const testLogin = async () => {
  try {
    console.log('🧪 Iniciando test de login...');

    // Importar el módulo (si usas ES modules)
    const { authService } = await import('./src/api/services/authService.ts');

    const response = await authService.login({
      email: 'user@outlook.com',
      password: 'TestingG7&',
    });

    console.log('✅ Login exitoso:', response);
    console.log('📝 Token:', response.token.substring(0, 50) + '...');
    console.log('👤 Usuario:', response.user.name, response.user.lastname);
    console.log('🎨 Preferencias:', response.user.preference);

    return response;
  } catch (error) {
    console.error('❌ Error en login:', error);
    throw error;
  }
};

// Ejecutar test
await testLogin();
```

### Opción 3: Test con cURL (directo al Gateway)

```bash
curl -X POST http://localhost:8100/api/users/Auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@outlook.com",
    "password": "TestingG7&"
  }'
```

## ✅ Resultado Esperado

### Response exitoso (HTTP 200):

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresAt": "2025-11-08T12:00:00.000Z",
  "user": {
    "id": 1,
    "nickname": "user",
    "name": "Usuario",
    "lastname": "Prueba",
    "email": "user@outlook.com",
    "role": "user",
    "status": "active",
    "emailConfirmed": true,
    "lastLogin": "2025-11-07T10:30:00.000Z",
    "registrationDate": "2025-11-01T08:00:00.000Z",
    "createdAt": "2025-11-01T08:00:00.000Z",
    "updatedAt": "2025-11-07T10:30:00.000Z",
    "preference": {
      "id": 1,
      "userId": 1,
      "wcagVersion": "2.2",
      "wcagLevel": "AA",
      "language": "es",
      "visualTheme": "light",
      "reportFormat": "pdf",
      "notificationsEnabled": true,
      "aiResponseLevel": "intermediate",
      "fontSize": 14,
      "createdAt": "2025-11-01T08:00:00.000Z",
      "updatedAt": "2025-11-01T08:00:00.000Z"
    }
  }
}
```

## 🐛 Troubleshooting

### Error: "Network Error" o "Failed to fetch"

- ✅ Verificar que el Gateway esté corriendo: `http://localhost:8100/health`
- ✅ Verificar CORS en el Gateway
- ✅ Verificar que el proxy de Vite esté configurado correctamente

### Error: "Unauthorized" o "Invalid credentials"

- ✅ Verificar que las credenciales sean correctas
- ✅ Verificar que ms-users tenga el usuario registrado
- ✅ Revisar logs del Gateway y ms-users

### Error: "Service unavailable"

- ✅ Verificar que ms-users esté corriendo
- ✅ Verificar la configuración del Gateway para rutear a ms-users
- ✅ Revisar logs del Gateway

## 📊 Verificación Post-Login

Después del login exitoso, verificar:

1. **Token en localStorage:**

   ```javascript
   const authData = JSON.parse(localStorage.getItem('auth-storage'));
   console.log('Token:', authData.state.session.token);
   console.log('Expira:', authData.state.session.expiresAt);
   ```

2. **Header Authorization en requests:**
   - Abrir DevTools → Network
   - Hacer cualquier request autenticado
   - Verificar header: `Authorization: Bearer <token>`

3. **Preferencias aplicadas:**
   - Verificar que el idioma sea el correcto (es/en)
   - Verificar que el tema visual esté aplicado (light/dark)
   - Verificar que el tamaño de fuente esté correcto

## 🎯 Siguiente Paso

Una vez validado el login, probar:

1. ✅ Navegación a dashboard
2. ✅ Carga de preferencias del usuario
3. ✅ Logout
4. ✅ Refresh token (si está implementado)
