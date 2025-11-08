# 🚀 QUICK START - Integración Gateway

## Contexto

Este documento es una guía rápida para empezar con la integración del gateway en el frontend.

## Pre-requisitos

### Verificar que el Gateway esté corriendo

```bash
# En el proyecto accessibility-gw
cd c:\Git\accessibility-gw
docker-compose up -d

# Verificar que responda
curl http://localhost:8100/health
```

### Verificar variables de entorno

```bash
# .env.development debe tener:
VITE_API_BASE_URL=http://localhost:8100/api
VITE_GATEWAY_URL=http://localhost:8100
```

## Paso 1: Crear GatewayClient

Crear el archivo `src/api/gateway/gatewayClient.ts`:

```typescript
import { gatewayService, type GatewayRequest } from '../gatewayService';
import { useAuthStore } from '@/store/authStore';

class GatewayClient {
  private readonly baseConfig = {
    timeout: 30000,
    retries: 3,
  };

  async request<T>(config: Omit<GatewayRequest, 'headers'>): Promise<T> {
    const token = useAuthStore.getState().getToken();

    const request: GatewayRequest = {
      ...config,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    };

    console.log('🚀 Gateway Request:', {
      service: config.service,
      method: config.method,
      path: config.path,
    });

    const response = await gatewayService.processRequest<T>(request);

    if (!response.success) {
      console.error('❌ Gateway Error:', response.error);
      throw new Error(response.error || 'Gateway request failed');
    }

    console.log('✅ Gateway Response:', response);
    return response.data as T;
  }

  // Métodos de conveniencia
  async get<T>(service: string, path: string, query?: Record<string, string>): Promise<T> {
    return this.request<T>({ service, method: 'GET', path, query });
  }

  async post<T>(service: string, path: string, body: unknown): Promise<T> {
    return this.request<T>({ service, method: 'POST', path, body });
  }

  async put<T>(service: string, path: string, body: unknown): Promise<T> {
    return this.request<T>({ service, method: 'PUT', path, body });
  }

  async delete<T>(service: string, path: string): Promise<T> {
    return this.request<T>({ service, method: 'DELETE', path });
  }

  async patch<T>(service: string, path: string, body: unknown): Promise<T> {
    return this.request<T>({ service, method: 'PATCH', path, body });
  }
}

export const gateway = new GatewayClient();
```

## Paso 2: Crear AuthService (NUEVO)

Crear el archivo `src/api/services/authService.ts`:

```typescript
import { gateway } from '../gateway/gatewayClient';
import type { User } from '@/types/user.types';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: User;
  token: string;
  expiresAt: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  roleId: number;
}

export const authService = {
  /**
   * Login - POST /api/auth/login
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    return gateway.post<LoginResponse>('ms-users', '/api/auth/login', credentials);
  },

  /**
   * Logout - POST /api/auth/logout
   */
  async logout(): Promise<void> {
    return gateway.post<void>('ms-users', '/api/auth/logout', {});
  },

  /**
   * Register - POST /api/auth/register
   */
  async register(userData: RegisterRequest): Promise<LoginResponse> {
    return gateway.post<LoginResponse>('ms-users', '/api/auth/register', userData);
  },

  /**
   * Get Current User - GET /api/auth/me
   */
  async getCurrentUser(): Promise<User> {
    return gateway.get<User>('ms-users', '/api/auth/me');
  },

  /**
   * Refresh Token - POST /api/auth/refresh
   */
  async refreshToken(): Promise<{ token: string; expiresAt: string }> {
    return gateway.post('ms-users', '/api/auth/refresh', {});
  },

  /**
   * Validate Token - GET /api/auth/validate
   */
  async validateToken(): Promise<{ valid: boolean }> {
    return gateway.get('ms-users', '/api/auth/validate');
  },
};
```

## Paso 3: Actualizar authStore

Modificar `src/store/authStore.ts` para usar el nuevo authService:

```typescript
// Agregar import
import { authService } from '@/api/services/authService';

// Modificar el método login:
login: async (email: string, password: string) => {
  try {
    set({ isLoading: true, error: null });

    // ✅ USAR SERVICIO REAL
    const response = await authService.login({ email, password });

    const { user, token, expiresAt } = response;

    // Calcular expiresIn
    const expiresInMs = new Date(expiresAt).getTime() - Date.now();
    const expiresIn = Math.floor(expiresInMs / 1000);

    set({
      isAuthenticated: true,
      user,
      token,
      expiresAt: new Date(expiresAt),
      session: {
        token,
        expiresAt: new Date(expiresAt),
        expiresIn,
        isActive: true,
        lastActivity: new Date(),
      },
      isLoading: false,
    });

    // Guardar en localStorage
    SecureStorage.setToken(token);

    return true;
  } catch (error) {
    console.error('Login error:', error);
    set({
      error: error instanceof Error ? error.message : 'Login failed',
      isLoading: false
    });
    return false;
  }
},

// Modificar el método logout:
logout: async () => {
  try {
    // ✅ LLAMAR AL BACKEND
    await authService.logout();
  } catch (error) {
    console.error('Logout error:', error);
  } finally {
    // Limpiar estado local
    set({
      isAuthenticated: false,
      user: null,
      token: null,
      preferences: null,
      session: null,
      expiresAt: null,
    });
    SecureStorage.clearToken();
  }
},
```

## Paso 4: Probar Login

1. **Iniciar el frontend:**

```bash
cd c:\Git\accessibility-ui
npm run dev
```

2. **Abrir navegador:** http://localhost:3000/login

3. **Abrir DevTools Console** para ver logs

4. **Intentar login** con credenciales válidas

5. **Verificar en consola:**

```
🚀 Gateway Request: { service: 'ms-users', method: 'POST', path: '/api/auth/login' }
✅ Gateway Response: { success: true, data: { user: {...}, token: '...' } }
```

## Paso 5: Verificar Token

Abrir DevTools → Application → Local Storage → Verificar que existe la key con el token.

## Solución de Problemas

### Error: "Gateway request failed"

- Verificar que el gateway esté corriendo: `docker ps`
- Verificar que el puerto 8100 esté disponible
- Revisar logs del gateway: `docker logs accessibility-gateway`

### Error: "CORS"

- Verificar configuración de CORS en el gateway
- Asegurar que `http://localhost:3000` esté en allowed origins

### Error: "401 Unauthorized"

- Verificar credenciales del usuario
- Revisar si el microservicio ms-users está corriendo
- Verificar logs del ms-users

### Token no se guarda

- Verificar que SecureStorage funciona correctamente
- Abrir DevTools → Application → Local Storage
- Verificar permisos del navegador

## Próximos Pasos

Una vez que el login funcione:

1. ✅ Migrar preferencesService
2. ✅ Migrar analysisService
3. ✅ Implementar PreferenceManager
4. ✅ Refactorizar Header/Footer

## Recursos

- [Documentación del Gateway](../accessibility-gw/README.md)
- [API Endpoints](./API-ENDPOINTS.md)
- [Roadmap Completo](./DIAGNOSTICO-Y-ROADMAP.md)
