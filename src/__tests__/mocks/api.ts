export const mockApiResponse = <T>(data: T, delay = 100): Promise<T> => {
  return new Promise(resolve => {
    setTimeout(() => resolve(data), delay);
  });
};

export const mockApiError = (message = 'API Error', delay = 100): Promise<never> => {
  return new Promise((_, reject) => {
    setTimeout(() => reject(new Error(message)), delay);
  });
};

import { vi } from 'vitest';

// Mock User Data
export const mockUser = {
  id: '1',
  email: 'test@example.com',
  name: 'Test User',
  role: 'user',
  preferences: {
    theme: 'light' as const,
    language: 'en' as const,
    notifications: true,
  },
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-01T00:00:00Z',
};

// Mock Authentication API
export const mockAuthApi = {
  login: vi.fn().mockResolvedValue({
    user: mockUser,
    token: 'mock-jwt-token',
  }),

  logout: vi.fn().mockResolvedValue(undefined),

  register: vi.fn().mockResolvedValue({
    user: mockUser,
    token: 'mock-jwt-token',
  }),

  getProfile: vi.fn().mockResolvedValue(mockUser),

  updateProfile: vi.fn().mockResolvedValue({
    ...mockUser,
    name: 'Updated Name',
  }),
};

// Mock analysis data
export const mockAnalysisResult = {
  id: '1',
  url: 'https://example.com',
  score: 85,
  status: 'completed',
  issues: [
    {
      id: '1',
      level: 'error',
      rule: 'color-contrast',
      message: 'Insufficient color contrast',
      element: 'button',
      xpath: '/html/body/button[1]',
    },
  ],
  recommendations: [
    {
      id: '1',
      priority: 'high',
      message: 'Improve color contrast ratio',
      action: 'Change button background color',
    },
  ],
  createdAt: new Date().toISOString(),
};

// Mock report data
export const mockReport = {
  id: '1',
  title: 'Accessibility Report - Example.com',
  analysisId: '1',
  format: 'pdf',
  status: 'ready',
  downloadUrl: '/api/reports/1/download',
  createdAt: new Date().toISOString(),
};

// Auth API mocks
export const authApiMocks = {
  login: vi.fn(() =>
    mockApiResponse({
      token: 'mock-jwt-token',
      user: mockUser,
    }),
  ),

  logout: vi.fn(() => mockApiResponse({})),

  register: vi.fn(() =>
    mockApiResponse({
      token: 'mock-jwt-token',
      user: mockUser,
    }),
  ),

  refreshToken: vi.fn(() =>
    mockApiResponse({
      token: 'new-mock-jwt-token',
    }),
  ),

  forgotPassword: vi.fn(() =>
    mockApiResponse({
      message: 'Password reset email sent',
    }),
  ),

  resetPassword: vi.fn(() =>
    mockApiResponse({
      message: 'Password reset successful',
    }),
  ),
};

// Analysis API mocks
export const analysisApiMocks = {
  analyzeUrl: vi.fn(() => mockApiResponse(mockAnalysisResult)),

  getAnalysis: vi.fn(() => mockApiResponse(mockAnalysisResult)),

  getAnalysisList: vi.fn(() => mockApiResponse([mockAnalysisResult])),

  deleteAnalysis: vi.fn(() => mockApiResponse({})),
};

// Reports API mocks
export const reportsApiMocks = {
  generateReport: vi.fn(() => mockApiResponse(mockReport)),

  getReport: vi.fn(() => mockApiResponse(mockReport)),

  getReportsList: vi.fn(() => mockApiResponse([mockReport])),

  downloadReport: vi.fn(() => mockApiResponse(new Blob(['mock pdf content']))),

  deleteReport: vi.fn(() => mockApiResponse({})),
};

// Reset all mocks
export const resetAllMocks = () => {
  Object.values(authApiMocks).forEach(mock => mock.mockClear());
  Object.values(analysisApiMocks).forEach(mock => mock.mockClear());
  Object.values(reportsApiMocks).forEach(mock => mock.mockClear());
};
