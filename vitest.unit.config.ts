/// <reference types="vitest" />
import react from '@vitejs/plugin-react-swc';
import { defineConfig, mergeConfig } from 'vitest/config';

import { sharedCoverageExclude, sharedTestConfig, sharedViteConfig } from './vitest.shared';

export default defineConfig(
  mergeConfig(sharedViteConfig, {
    plugins: [react()],

    test: {
      ...sharedTestConfig,
      name: 'unit',

      // Solo archivos que no contengan "integration" en el nombre, excluyendo E2E
      include: [
        'src/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}',
        '!src/**/*.integration.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}',
        '!src/__tests__/e2e/**',
        '!src/__tests__/load/**',
      ],

      // Coverage configuration
      coverage: {
        provider: 'v8',
        reporter: ['text', 'json', 'html', 'lcov'],
        reportsDirectory: './coverage/unit',
        include: ['src/**/*.{js,ts,jsx,tsx}'],
        exclude: [...sharedCoverageExclude, 'src/**/*.integration.{test,spec}.{js,ts,jsx,tsx}'],
        thresholds: {
          statements: 85,
          branches: 80,
          functions: 85,
          lines: 85,
        },
      },

      // Performance
      testTimeout: 10000,
      hookTimeout: 10000,

      // UI
      ui: false,
      open: false,
    },
  }),
);
