import '@testing-library/jest-dom';
import { cleanup } from '@testing-library/react';
import { afterAll, afterEach, beforeAll, vi } from 'vitest';

declare global {
  var IntersectionObserver: typeof globalThis.IntersectionObserver;
  var ResizeObserver: typeof globalThis.ResizeObserver;
  var Request: typeof globalThis.Request;
  var Response: typeof globalThis.Response;
  var Headers: typeof globalThis.Headers;
}

// Mock IntersectionObserver
class MockIntersectionObserver implements IntersectionObserver {
  readonly root: Element | null = null;
  readonly rootMargin: string = '';
  readonly thresholds: ReadonlyArray<number> = [];
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  takeRecords = vi.fn(() => []);
}
(
  globalThis as typeof globalThis & { IntersectionObserver: typeof IntersectionObserver }
).IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver;

// Mock ResizeObserver
class MockResizeObserver implements ResizeObserver {
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
}
(globalThis as typeof globalThis & { ResizeObserver: typeof ResizeObserver }).ResizeObserver =
  MockResizeObserver as unknown as typeof ResizeObserver;

// Mock matchMedia
Object.defineProperty(globalThis, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

// Mock localStorage
const localStorageMock: Storage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
};
(globalThis as typeof globalThis & { localStorage: Storage }).localStorage = localStorageMock;

// Mock sessionStorage
const sessionStorageMock: Storage = {
  length: 0,
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  key: vi.fn(),
};
(globalThis as typeof globalThis & { sessionStorage: Storage }).sessionStorage = sessionStorageMock;

// Mock URL.createObjectURL
(
  globalThis as typeof globalThis & { URL: { createObjectURL: unknown; revokeObjectURL: unknown } }
).URL.createObjectURL = vi.fn(() => 'http://localhost:3000/mockFile');
(
  globalThis as typeof globalThis & { URL: { createObjectURL: unknown; revokeObjectURL: unknown } }
).URL.revokeObjectURL = vi.fn();

// Mock console methods in test environment
if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'test') {
  (globalThis as typeof globalThis & { console: unknown }).console = {
    ...console,
    warn: vi.fn(),
    error: vi.fn(),
  };
}

// Clean up after each test
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  localStorageMock.clear();
  sessionStorageMock.clear();
});

// Global test setup
beforeAll(() => {
  // Any global setup
});

afterAll(() => {
  // Any global cleanup
});
