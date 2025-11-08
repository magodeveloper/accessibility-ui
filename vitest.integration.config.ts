/// <reference types="vitest" />
import react from '@vitejs/plugin-react-swc';
import { defineConfig, mergeConfig } from 'vitest/config';

import { sharedCoverageExclude, sharedTestConfig, sharedViteConfig } from './vitest.shared';

export default defineConfig(
  mergeConfig(sharedViteConfig, {
    plugins: [react()],

    test: {
      ...sharedTestConfig,
      name: 'integration',

      // Solo archivos que contengan "integration" en el nombre
      include: ['src/**/*.integration.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],

      // Coverage configuration
      coverage: {
        provider: 'v8',
        reporter: ['text', 'json', 'html', 'lcov'],
        reportsDirectory: './coverage/integration',
        exclude: [
          ...sharedCoverageExclude,
          'src/**/*.{test,spec}.{js,ts,jsx,tsx}',
          '!src/**/*.integration.{test,spec}.{js,ts,jsx,tsx}',
        ],
      },

      // Performance - integration tests pueden tomar más tiempo
      testTimeout: 30000,
      hookTimeout: 30000,

      // UI
      ui: false,
      open: false,
    },
  }),
);
