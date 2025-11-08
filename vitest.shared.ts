/// <reference types="vitest" />
import { fileURLToPath } from 'node:url';

import type { UserConfig } from 'vite';

/**
 * Configuración compartida para todos los archivos de test de Vitest
 */
export const sharedViteConfig: UserConfig = {
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('src', import.meta.url)),
      '@api': fileURLToPath(new URL('src/api', import.meta.url)),
      '@components': fileURLToPath(new URL('src/components', import.meta.url)),
      '@features': fileURLToPath(new URL('src/features', import.meta.url)),
      '@hooks': fileURLToPath(new URL('src/hooks', import.meta.url)),
      '@i18n': fileURLToPath(new URL('src/i18n', import.meta.url)),
      '@routes': fileURLToPath(new URL('src/routes', import.meta.url)),
      '@store': fileURLToPath(new URL('src/store', import.meta.url)),
      '@types': fileURLToPath(new URL('src/types', import.meta.url)),
      '@utils': fileURLToPath(new URL('src/utils', import.meta.url)),
      '@views': fileURLToPath(new URL('src/views', import.meta.url)),
    },
  },
};

/**
 * Configuración base compartida para Vitest
 */
export const sharedTestConfig = {
  globals: true,
  environment: 'happy-dom' as const,
  setupFiles: ['./src/__tests__/setup.ts'],
};

/**
 * Exclusiones comunes para coverage
 */
export const sharedCoverageExclude = [
  'node_modules/',
  'src/__tests__/',
  'e2e/**',
  'src/**/*.e2e.{test,spec}.{js,ts,jsx,tsx}',
  'src/**/*.stories.{js,ts,jsx,tsx}',
  'src/**/*.d.ts',
  'src/main.tsx',
  'src/vite-env.d.ts',
  'dist/',
  'coverage/',
  '**/*.config.{js,ts}',
  '**/types/**',
];
