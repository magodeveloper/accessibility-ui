import type { AxiosRequestConfig } from 'axios';

import { apiClient } from './client';

// ===============================
// TIPOS DEL GATEWAY
// ===============================
export interface GatewayRequest {
  service: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  path: string;
  query?: Record<string, string>;
  headers?: Record<string, string>;
  body?: string | object;
  useCache?: boolean;
  cacheExpirationMinutes?: number;
}

export interface GatewayResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  statusCode: number;
  executionTime?: number;
  fromCache?: boolean;
}

// Tipos específicos para análisis de accesibilidad
export interface AccessibilityAnalysisRequest {
  inputType: 'html' | 'url';
  value: string;
  tool: 'axe-core' | 'equal-access' | 'both';
  wcagVersion: '2.0' | '2.1' | '2.2';
  wcagLevel: 'A' | 'AA' | 'AAA';
  userId: number;
}

export interface AccessibilityAnalysisResult {
  violations: number;
  passes: number;
  incomplete?: number;
  inapplicable?: number;
  results?: unknown[];
  summary?: {
    totalTests: number;
    passedTests: number;
    failedTests: number;
    incompleteTests?: number;
  };
  metadata?: {
    analysisDate: string;
    tool: string;
    wcagVersion: string;
    wcagLevel: string;
    duration: number;
  };
}

// ===============================
// SERVICIO DEL GATEWAY
// ===============================
export const gatewayService = {
  /**
   * Procesa una petición a través del gateway
   */
  async processRequest<T = unknown>(
    gatewayRequest: GatewayRequest,
    options?: AxiosRequestConfig,
  ): Promise<GatewayResponse<T>> {
    const startTime = Date.now();
    try {
      // Construir la URL del gateway
      const gatewayUrl = '/api/gateway/process';

      // Log de la petición en desarrollo
      if (import.meta.env.DEV) {
        console.log('🚀 Gateway Request:', {
          service: gatewayRequest.service,
          method: gatewayRequest.method,
          path: gatewayRequest.path,
          query: gatewayRequest.query,
          useCache: gatewayRequest.useCache,
          timestamp: new Date().toISOString(),
        });
      }

      const response = await apiClient.post<GatewayResponse<T>>(gatewayUrl, gatewayRequest, {
        ...options,
        timeout: options?.timeout || 30000, // 30 segundos por defecto
      });

      const executionTime = Date.now() - startTime;

      // Log de la respuesta en desarrollo
      if (import.meta.env.DEV) {
        console.log('✅ Gateway Response:', {
          service: gatewayRequest.service,
          success: response.data.success,
          statusCode: response.data.statusCode,
          executionTime: `${executionTime}ms`,
          fromCache: response.data.fromCache || false,
        });
      }

      return {
        ...response.data,
        executionTime,
      };
    } catch (error: unknown) {
      const executionTime = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';

      // Type guard para AxiosError
      const isAxiosError = (
        err: unknown,
      ): err is {
        response?: { data?: { message?: string }; status?: number };
        message?: string;
      } => {
        return typeof err === 'object' && err !== null && ('response' in err || 'message' in err);
      };

      const axiosError = isAxiosError(error) ? error : null;

      console.error('❌ Gateway Error:', {
        service: gatewayRequest.service,
        error: errorMessage,
        response: axiosError?.response?.data,
        executionTime: `${executionTime}ms`,
      });

      return {
        success: false,
        error: axiosError?.response?.data?.message || axiosError?.message || 'Error en el gateway',
        statusCode: axiosError?.response?.status || 500,
        executionTime,
      };
    }
  },

  /**
   * Procesa análisis de accesibilidad a través del gateway
   */
  async processAccessibilityAnalysis(
    analysisRequest: AccessibilityAnalysisRequest,
    options?: {
      useCache?: boolean;
      cacheExpirationMinutes?: number;
      timeout?: number;
    },
  ): Promise<GatewayResponse<AccessibilityAnalysisResult>> {
    const gatewayRequest: GatewayRequest = {
      service: 'accessibility-analysis',
      method: 'POST',
      path: '/api/analyze',
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': `analysis-${Date.now()}`,
      },
      body: analysisRequest,
      useCache: options?.useCache ?? true,
      cacheExpirationMinutes: options?.cacheExpirationMinutes ?? 30,
    };

    return this.processRequest<AccessibilityAnalysisResult>(gatewayRequest, {
      timeout: options?.timeout || 45000, // 45 segundos para análisis
    });
  },

  /**
   * Procesa análisis rápido sin cache
   */
  async processQuickAnalysis(
    analysisRequest: AccessibilityAnalysisRequest,
  ): Promise<GatewayResponse<AccessibilityAnalysisResult>> {
    return this.processAccessibilityAnalysis(analysisRequest, {
      useCache: false,
      timeout: 30000, // 30 segundos para análisis rápido
    });
  },

  /**
   * Obtiene análisis desde cache si existe
   */
  async getCachedAnalysis(
    analysisRequest: AccessibilityAnalysisRequest,
  ): Promise<GatewayResponse<AccessibilityAnalysisResult>> {
    const gatewayRequest: GatewayRequest = {
      service: 'accessibility-analysis',
      method: 'GET',
      path: '/api/analyze/cache',
      query: {
        inputType: analysisRequest.inputType,
        value: encodeURIComponent(analysisRequest.value),
        tool: analysisRequest.tool,
        wcagVersion: analysisRequest.wcagVersion,
        wcagLevel: analysisRequest.wcagLevel,
        userId: analysisRequest.userId.toString(),
      },
      useCache: true,
      cacheExpirationMinutes: 60,
    };

    return this.processRequest<AccessibilityAnalysisResult>(gatewayRequest);
  },

  /**
   * Procesa múltiples análisis en lote
   */
  async processBatchAnalysis(
    analysisRequests: AccessibilityAnalysisRequest[],
    options?: {
      useCache?: boolean;
      cacheExpirationMinutes?: number;
      timeout?: number;
    },
  ): Promise<GatewayResponse<AccessibilityAnalysisResult[]>> {
    const gatewayRequest: GatewayRequest = {
      service: 'accessibility-analysis',
      method: 'POST',
      path: '/api/analyze/batch',
      headers: {
        'Content-Type': 'application/json',
        'X-Request-ID': `batch-analysis-${Date.now()}`,
        'X-Batch-Size': analysisRequests.length.toString(),
      },
      body: { analyses: analysisRequests },
      useCache: options?.useCache ?? true,
      cacheExpirationMinutes: options?.cacheExpirationMinutes ?? 60,
    };

    return this.processRequest<AccessibilityAnalysisResult[]>(gatewayRequest, {
      timeout: options?.timeout || 120000, // 2 minutos para lotes
    });
  },

  /**
   * Obtiene métricas del servicio de análisis
   */
  async getAnalysisMetrics(userId: number): Promise<
    GatewayResponse<{
      totalAnalyses: number;
      recentAnalyses: number;
      averageScore: number;
      trendsData: unknown[];
    }>
  > {
    const gatewayRequest: GatewayRequest = {
      service: 'accessibility-analysis',
      method: 'GET',
      path: `/api/metrics/${userId}`,
      useCache: true,
      cacheExpirationMinutes: 15,
    };

    return this.processRequest(gatewayRequest);
  },

  /**
   * Valida conectividad con el servicio de análisis
   */
  async healthCheck(): Promise<
    GatewayResponse<{
      status: 'healthy' | 'unhealthy';
      services: Record<string, 'up' | 'down'>;
      responseTime: number;
    }>
  > {
    const gatewayRequest: GatewayRequest = {
      service: 'accessibility-analysis',
      method: 'GET',
      path: '/api/health',
      useCache: false,
    };

    return this.processRequest(gatewayRequest, {
      timeout: 5000, // 5 segundos para health check
    });
  },
};

// ===============================
// UTILIDADES PARA EL GATEWAY
// ===============================
export const gatewayUtils = {
  /**
   * Crea una petición GET al gateway
   */
  createGetRequest(
    service: string,
    path: string,
    query?: Record<string, string>,
    useCache = true,
  ): GatewayRequest {
    return {
      service,
      method: 'GET',
      path,
      query,
      useCache,
      cacheExpirationMinutes: useCache ? 30 : 0,
    };
  },

  /**
   * Crea una petición POST al gateway
   */
  createPostRequest(service: string, path: string, body: object, useCache = false): GatewayRequest {
    return {
      service,
      method: 'POST',
      path,
      headers: {
        'Content-Type': 'application/json',
      },
      body,
      useCache,
      cacheExpirationMinutes: useCache ? 15 : 0,
    };
  },

  /**
   * Valida si una respuesta del gateway es exitosa
   */
  isSuccessful<T>(response: GatewayResponse<T>): response is GatewayResponse<T> & { data: T } {
    return response.success && response.data !== undefined;
  },

  /**
   * Extrae datos de una respuesta exitosa del gateway
   */
  extractData<T>(response: GatewayResponse<T>): T | null {
    return this.isSuccessful(response) ? response.data : null;
  },

  /**
   * Maneja errores del gateway con logging mejorado
   */
  handleError(response: GatewayResponse<unknown>, context = 'Gateway operation'): never {
    const errorMessage = response.error || 'Error desconocido en el gateway';
    const errorDetails = {
      context,
      statusCode: response.statusCode,
      executionTime: response.executionTime,
      timestamp: new Date().toISOString(),
    };

    console.error('🚨 Gateway Error:', errorMessage, errorDetails);
    throw new Error(`${context}: ${errorMessage}`);
  },
};

export default gatewayService;
