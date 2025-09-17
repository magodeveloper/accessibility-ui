/// <reference types="vitest" />
import { fileURLToPath } from 'node:url';

import react from '@vitejs/plugin-react-swc';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],

  test: {
    name: 'integration',
    globals: true,
    environment: 'happy-dom',
    setupFiles: ['./src/__tests__/setup.ts'],

    // Solo archivos que contengan "integration" en el nombre
    include: ['src/**/*.integration.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],

    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      reportsDirectory: './coverage/integration',
      exclude: [
        'node_modules/',
        'src/__tests__/',
        'src/**/*.{test,spec}.{js,ts,jsx,tsx}',
        '!src/**/*.integration.{test,spec}.{js,ts,jsx,tsx}',
        'src/**/*.stories.{js,ts,jsx,tsx}',
        'src/**/*.d.ts',
        'src/main.tsx',
        'src/vite-env.d.ts',
        'dist/',
        'coverage/',
        '**/*.config.{js,ts}',
        '**/types/**',
      ],
    },

    // Performance - integration tests pueden tomar más tiempo
    testTimeout: 30000,
    hookTimeout: 30000,

    // UI
    ui: false,
    open: false,
  },

  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
});
